"use client";
import { useState } from "react";
import { addD, classLabel, diff, DN, dmy, dow, events, isHol, type Ctx, type Ev } from "@/lib/ozpro/logic";
import { Hd } from "../ui";

export type MoedBRequest = {
  id: number; cls: string; name: string; examTitle: string; examDate: string; mbDate: string; reason: string;
  status: "pending" | "approved" | "rejected";
};

function moedBWindow(ev: Ev[]) {
  const a = ev.find((e) => /מועד ב/.test(e.t) && !/אחרון/.test(e.t));
  const b = ev.find((e) => /מועד ב/.test(e.t) && /אחרון/.test(e.t));
  return a && b ? { start: a.d, end: b.d } : null;
}
// Exams the student already had this year (each once).
function candidates(ev: Ev[], today: string) {
  const seen = new Set<string>();
  return ev
    .filter((e) => e.k === "exam" && e.d < today && e.d >= "2026-09-01" && !/מיפוי|מועד ב/.test(e.t))
    .filter((e) => { const k = e.d + "|" + e.t; if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((a, b) => b.d.localeCompare(a.d));
}

type Props = Ctx & { requests: MoedBRequest[]; setRequests: (f: (r: MoedBRequest[]) => MoedBRequest[]) => void };

// Moed B registration from home instead of a paper form: student asks, grade coordinator approves,
// approved requests become the list for the exam supervisor.
export function MoedB({ P, today, requests, setRequests }: Props) {
  const ev = events(P), w = moedBWindow(ev), cands = candidates(ev, today);
  const check = (d: string) => {
    if (!w) return "אין עדיין חלון מועד ב׳ מפורסם לשכבה שלך.";
    if (!d) return "בחרו תאריך.";
    if (d < w.start || d > w.end) return `התאריך חייב להיות בין ${dmy(w.start)} ל-${dmy(w.end)} (חלון מועד ב׳).`;
    if (dow(d) > 4) return "התאריך חל בסוף שבוע.";
    if (isHol(d, ev)) return "ביום זה אין לימודים.";
    if (diff(today, d) < 3) return "ההרשמה חייבת להתבצע לפחות 3 ימים לפני מועד הבחינה.";
    return null;
  };
  // Suggest the first day in the window that passes all the checks (the window often starts on a Friday).
  const firstValidDate = () => {
    if (!w) return addD(today, 3);
    for (let d = w.start; d <= w.end; d = addD(d, 1)) if (!check(d)) return d;
    return w.start;
  };
  const [exam, setExam] = useState(0);
  const [reason, setReason] = useState("נבצרות (מחלה/אחר)");
  const [date, setDate] = useState(firstValidDate);
  const [err, setErr] = useState("");

  function submit() {
    const e = check(date); if (e) { setErr(e); return; }
    const x = cands[exam];
    setRequests((r) => [...r, { id: r.length + 1, cls: P.cls, name: P.name, examTitle: x.t, examDate: x.d, mbDate: date, reason, status: "pending" }]);
    setErr("");
  }
  const setStatus = (id: number, status: MoedBRequest["status"]) => setRequests((r) => r.map((x) => (x.id === id ? { ...x, status } : x)));

  const mine = requests.filter((r) => r.cls === P.cls && r.name === P.name);
  const pending = requests.filter((r) => r.status === "pending");
  const approved = requests.filter((r) => r.status === "approved").sort((a, b) => a.mbDate.localeCompare(b.mbDate));
  const statusText = { approved: "אושר", rejected: "נדחה", pending: "ממתין לאישור רכזת השכבה" };
  const statusCls = { approved: "st-ok", rejected: "st-no", pending: "st-pending" };

  return (
    <>
      <div className="card">
        <Hd icon="moedb">הרשמה למועד ב׳</Hd>
        <p className="mu">הרשמה מהבית במקום טופס נייר. לאחר ההגשה הבקשה ממתינה לאישור רכזת השכבה, ולאחר האישור היא נכנסת לרשימה שמוכנה למשגיח.</p>
        {w ? (
          <div className="box info">חלון מועד ב׳ לשכבה שלך: <b>{dmy(w.start)}–{dmy(w.end)}</b>. נרשמים לפחות 3 ימים מראש.</div>
        ) : (
          <div className="box warn">לא נמצא בלוח האירועים חלון מועד ב׳ מוגדר לשכבה שלך.</div>
        )}
        {!cands.length ? (
          <p className="mu">לא נמצאו מבחנים קודמים השנה שניתן להירשם אליהם למועד ב׳.</p>
        ) : (
          <>
            <div className="grid">
              <div style={{ gridColumn: "1/-1" }}><label>מבחן</label>
                <select value={exam} onChange={(e) => setExam(+e.target.value)}>
                  {cands.map((e, i) => <option key={i} value={i}>{dmy(e.d)} · {e.t}</option>)}
                </select>
              </div>
              <div><label>סיבה</label>
                <select value={reason} onChange={(e) => setReason(e.target.value)}><option>נבצרות (מחלה/אחר)</option><option>שיפור ציון</option></select>
              </div>
              <div><label>תאריך מבוקש למועד ב׳</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
            </div>
            <div style={{ marginTop: 12 }}><button className="btn" onClick={submit}>שליחת בקשה</button></div>
            {err && <div className="box warn">{err}</div>}
          </>
        )}
      </div>

      <div className="card">
        <Hd icon="moedb">הבקשות שלי</Hd>
        {!mine.length && <p className="mu">אין עדיין בקשות.</p>}
        {mine.map((r) => (
          <div key={r.id} className="mbrow">
            <div style={{ flex: 1 }}><b>{r.examTitle}</b><div className="mu">תאריך מקורי {dmy(r.examDate)} · מבוקש {dmy(r.mbDate)} · {r.reason}</div></div>
            <span className={"status " + statusCls[r.status]}>{statusText[r.status]}</span>
          </div>
        ))}
      </div>

      <div className="card">
        <Hd icon="moedb">תצוגת רכזת שכבה (הדמיה)</Hd>
        <p className="mu">אישור בלחיצה אחת, במקום חתימה על טופס.</p>
        {!pending.length && <p className="mu">אין בקשות הממתינות לאישור.</p>}
        {pending.map((r) => (
          <div key={r.id} className="mbrow">
            <div style={{ flex: 1 }}><b>{r.examTitle}</b><div className="mu">{classLabel(P)} · {r.name} · מבוקש {dmy(r.mbDate)}</div></div>
            <button className="btn" style={{ padding: "6px 14px" }} onClick={() => setStatus(r.id, "approved")}>אישור</button>
            <button className="btn g" style={{ padding: "6px 14px" }} onClick={() => setStatus(r.id, "rejected")}>דחייה</button>
          </div>
        ))}
      </div>

      <div className="card">
        <Hd icon="moedb">רשימה למשגיח</Hd>
        {!approved.length && <p className="mu">אין עדיין בקשות מאושרות.</p>}
        {approved.map((r, i) => (
          <div key={r.id}>
            {(i === 0 || approved[i - 1].mbDate !== r.mbDate) && <h3>{DN[dow(r.mbDate)]} {dmy(r.mbDate)}</h3>}
            <div className="mbrow"><div style={{ flex: 1 }}><b>{r.name}</b> · {classLabel(P)}<div className="mu">{r.examTitle}</div></div></div>
          </div>
        ))}
      </div>
    </>
  );
}
