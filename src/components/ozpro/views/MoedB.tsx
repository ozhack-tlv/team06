"use client";
// Moed B registration from home instead of a paper form: student asks, grade coordinator approves,
// approved requests become the list for the exam supervisor.
// Requests are saved in the database (table moedb_requests), so everyone sees the same list.
import { useEffect, useState } from "react";
import { addD, diff, DN, dmy, dow, events, gl, gradeOf, isHol, numOf, type Ctx, type Ev } from "@/lib/ozpro/logic";
import type { MoedBRequest, MoedBStatus } from "@/lib/ozpro/moedb";
import { createMoedBRequest, setMoedBStatus } from "@/lib/ozpro/moedb-actions";
import { Hd } from "../ui";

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
const clsLabel = (cls: string) => `${gl(gradeOf(cls))}${numOf(cls)}`;
const STATUS_TEXT = { approved: "אושר", rejected: "נדחה", pending: "ממתין לאישור רכזת השכבה" };
const STATUS_CLS = { approved: "st-ok", rejected: "st-no", pending: "st-pending" };

export function MoedB({ P, today }: Ctx) {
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
  const [busy, setBusy] = useState(false);
  const [requests, setRequests] = useState<MoedBRequest[] | null>(null);
  const [loadErr, setLoadErr] = useState("");

  // Read this grade's requests from the server (on open, and every 15 seconds so the coordinator sees new ones).
  // Changing `version` makes the effect below load the list again.
  const [version, setVersion] = useState(0);
  const reload = () => setVersion((v) => v + 1);
  useEffect(() => {
    let stale = false;
    fetch(`/api/moedb?grade=${encodeURIComponent(P.grade)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || res.statusText);
        if (!stale) { setRequests(data.requests); setLoadErr(""); }
      })
      .catch((e) => { if (!stale) setLoadErr("לא הצלחנו לטעון את הבקשות: " + (e instanceof Error ? e.message : String(e))); });
    return () => { stale = true; };
  }, [P.grade, version]);
  useEffect(() => {
    const t = setInterval(() => setVersion((v) => v + 1), 15000);
    return () => clearInterval(t);
  }, []);

  async function submit() {
    const e = check(date); if (e) { setErr(e); return; }
    const x = cands[exam];
    setBusy(true);
    const res = await createMoedBRequest({ grade: P.grade, cls: P.cls, studentName: P.name, examTitle: x.t, examDate: x.d, moedbDate: date, reason });
    setBusy(false);
    setErr(res.error || "");
    reload();
  }
  async function setStatus(id: number, status: MoedBStatus) {
    await setMoedBStatus(id, status);
    reload();
  }

  const all = requests || [];
  const mine = all.filter((r) => r.cls === P.cls && r.studentName === P.name);
  const pending = all.filter((r) => r.status === "pending");
  const approved = all.filter((r) => r.status === "approved").sort((a, b) => a.moedbDate.localeCompare(b.moedbDate));
  const loading = <p className="mu">טוען...</p>;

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
            <div style={{ marginTop: 12 }}><button className="btn" onClick={submit} disabled={busy}>{busy ? "שולח..." : "שליחת בקשה"}</button></div>
            {err && <div className="box warn">{err}</div>}
          </>
        )}
        {loadErr && <div className="box warn">{loadErr}</div>}
      </div>

      <div className="card">
        <Hd icon="moedb">הבקשות שלי</Hd>
        {!requests ? loading : !mine.length && <p className="mu">אין עדיין בקשות.</p>}
        {mine.map((r) => (
          <div key={r.id} className="mbrow">
            <div style={{ flex: 1 }}><b>{r.examTitle}</b><div className="mu">תאריך מקורי {dmy(r.examDate)} · מבוקש {dmy(r.moedbDate)} · {r.reason}</div></div>
            <span className={"status " + STATUS_CLS[r.status]}>{STATUS_TEXT[r.status]}</span>
          </div>
        ))}
      </div>

      <div className="card">
        <Hd icon="moedb">תצוגת רכזת שכבה {gl(P.grade)} (הדמיה)</Hd>
        <p className="mu">אישור בלחיצה אחת, במקום חתימה על טופס. כאן מופיעות הבקשות של כל השכבה, מכל המחשבים.</p>
        {!requests ? loading : !pending.length && <p className="mu">אין בקשות הממתינות לאישור.</p>}
        {pending.map((r) => (
          <div key={r.id} className="mbrow">
            <div style={{ flex: 1 }}><b>{r.examTitle}</b><div className="mu">{clsLabel(r.cls)} · {r.studentName} · {r.reason} · מבוקש {dmy(r.moedbDate)}</div></div>
            <button className="btn" style={{ padding: "6px 14px" }} onClick={() => setStatus(r.id, "approved")}>אישור</button>
            <button className="btn g" style={{ padding: "6px 14px" }} onClick={() => setStatus(r.id, "rejected")}>דחייה</button>
          </div>
        ))}
      </div>

      <div className="card">
        <Hd icon="moedb">רשימה למשגיח</Hd>
        {!requests ? loading : !approved.length && <p className="mu">אין עדיין בקשות מאושרות.</p>}
        {approved.map((r, i) => (
          <div key={r.id}>
            {(i === 0 || approved[i - 1].moedbDate !== r.moedbDate) && <h3>{DN[dow(r.moedbDate)]} {dmy(r.moedbDate)}</h3>}
            <div className="mbrow"><div style={{ flex: 1 }}><b>{r.studentName}</b> · {clsLabel(r.cls)}<div className="mu">{r.examTitle}</div></div></div>
          </div>
        ))}
      </div>
    </>
  );
}
