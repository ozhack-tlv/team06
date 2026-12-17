"use client";
import { useState } from "react";
import { dmy, matOf, type Ctx } from "@/lib/ozpro/logic";
import { ATT_POLICY, attStatus, demoAttendance, gradeClass, type Grade, type SubjectSummary } from "@/lib/ozpro/grades";
import { Hd, ICON } from "../ui";

type Props = Ctx & { grades: Grade[] | null; summary: SubjectSummary[] | null; onConnect: () => void; onDisconnect: () => void };

export function Grades(props: Props) {
  if (!props.grades || !props.summary) return <Connect onConnect={props.onConnect} />;
  return <MyGrades {...props} grades={props.grades} summary={props.summary} />;
}

// "Connect to Mashov". Demo only: there is no official Mashov API, so nothing is sent anywhere.
function Connect({ onConnect }: { onConnect: () => void }) {
  const [user, setUser] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [forgot, setForgot] = useState(false);

  function login() {
    if (!user.trim()) { setErr("הזינו שם משתמש (בדמו כל שם מתאים)"); return; }
    setErr(""); setBusy(true);
    setTimeout(() => { setBusy(false); onConnect(); }, 700);
  }

  return (
    <div className="card">
      <Hd icon="grades">חיבור למשוב</Hd>
      <p className="mu">אחרי החיבור תראו את הציונים שלכם בכל מבחן, ונציע במה כדאי לתרגל יותר.</p>
      <div className="grid" style={{ marginTop: 10 }}>
        <div><label>סמל מוסד</label><input type="text" placeholder="6 ספרות" /></div>
        <div><label>שם משתמש במשוב</label><input type="text" value={user} onChange={(e) => setUser(e.target.value)} placeholder="בדמו כל שם מתאים" /></div>
        <div><label>סיסמה</label><input type="password" autoComplete="off" placeholder="בדמו אפשר להשאיר ריק" /></div>
      </div>
      <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
        <button className="btn" onClick={login}>{busy ? "מתחבר..." : "התחברות למשוב"}</button>
        <button className="fp-link" onClick={() => setForgot(!forgot)}>שכחתי סיסמה למשוב</button>
      </div>
      {err && <div className="box warn">{err}</div>}
      {forgot && (
        <div className="fp-box">
          <h3 style={{ marginTop: 0 }}>איפוס סיסמה למשוב</h3>
          <p className="mu">איפוס הסיסמה מתבצע אצל משוב עצמו, ולא אצלנו. אנחנו לא מבקשים תעודת זהות או מספר טלפון, ולא יכולים להיכנס למשוב בשמכם.</p>
          <ol className="steps mu">
            <li>היכנסו לעמוד הכניסה הרשמי של משוב בקישור <span className="tag t-ac">web.mashov.info</span>.</li>
            <li>לחצו שם על &quot;שכחתי סיסמה&quot; ועקבו אחר ההוראות שמשוב שולח (בדרך כלל קוד לטלפון או למייל שרשום במשוב).</li>
            <li>אם זה לא עובד, פנו למחנכת או למזכירות: רק הן יכולות לאפס סיסמה ישירות במערכת.</li>
          </ol>
          <a className="btn g" href="https://web.mashov.info" target="_blank" rel="noreferrer" style={{ display: "inline-block", marginTop: 8 }}>פתיחת עמוד הכניסה של משוב</a>
        </div>
      )}
      <div className="box info">זה מצב דמו: לא נשלח שום דבר החוצה, והציונים מדומים. חיבור אמיתי למשוב דורש אישור של בית הספר.</div>
    </div>
  );
}

function MyGrades({ P, today, grades, summary, onDisconnect }: Props & { grades: Grade[]; summary: SubjectSummary[] }) {
  const all = grades.length ? Math.round(grades.reduce((a, g) => a + g.grade, 0) / grades.length) : 0;
  const att = demoAttendance(P, today), risky = att.filter((a) => a.pct >= ATT_POLICY.warn);

  return (
    <>
      <div className="card">
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span className="hic">{ICON.grades}</span>
          <span style={{ fontWeight: 700, fontSize: 16 }}>הציונים שלי</span>
          <span className={"gb " + gradeClass(all)}>{all}</span>
          <span className="mu">ממוצע כללי · {grades.length} מבחנים · נתוני דמו</span>
          <div className="sp" />
          <button className="btn g" onClick={onDisconnect}>התנתקות</button>
        </div>
      </div>

      <div className="card">
        <Hd icon="plan">מה כדאי לתרגל יותר</Hd>
        {summary.slice(0, 3).map((x, i) => (
          <div key={x.sub} className="rec">
            <b>{i + 1}. {x.sub}</b> <span className={"gb " + gradeClass(x.avg)}>{x.avg}</span>
            <div className="mu">
              {[
                `ממוצע ${x.avg}`,
                x.trend <= -3 ? `ירידה של ${-x.trend} נקודות` : x.trend >= 3 ? `עלייה של ${x.trend} נקודות` : "ציונים יציבים",
                x.nx ? (x.days === 0 ? "מבחן היום" : `מבחן בעוד ${x.days} ימים (${dmy(x.nx.d)})`) : "",
              ].filter(Boolean).join(" · ")}
            </div>
          </div>
        ))}
        <div className="box info">הסדר נקבע לפי הציון הנמוך, ירידה בציונים ומבחן קרוב.</div>
      </div>

      {summary.map((x) => {
        const mx = Math.max(...x.gs.map((g) => g.grade), 1), m = x.nx ? matOf(P, x.nx) : null;
        return (
          <div key={x.sub} className="gc">
            <div className="top">
              <b>{x.sub}</b>
              <span className={"gb " + gradeClass(x.avg)}>{x.avg}</span>
              <span className="mu">{x.trend >= 3 ? "▲ עלייה" : x.trend <= -3 ? "▼ ירידה" : "● יציב"}</span>
              <div className="spark">{x.gs.map((g, i) => <i key={i} title={String(g.grade)} style={{ height: Math.round((g.grade / mx) * 100) + "%" }} />)}</div>
              {x.nx && <span className="tag t-exam" style={{ marginInlineStart: "auto" }}>מבחן {dmy(x.nx.d)}</span>}
            </div>
            <div className="gl">{x.gs.map((g, i) => <span key={i}>{g.name} · {dmy(g.date)} · <b>{g.grade}</b></span>)}</div>
            {x.nx && <div className="mu" style={{ marginTop: 6 }}>החומר למבחן הקרוב ({m ? m.src : "—"}): {m ? m.t : "המורה טרם עדכן"}</div>}
          </div>
        );
      })}

      <div className="card">
        <Hd icon="att">מאזן איחורים</Hd>
        <p className="mu">לכל מקצוע: כמה שיעורים התקיימו השנה, כמה החסרת וכמה איחורים יש לך, והאחוז מתוך סך השיעורים. הנתונים כאן הם דוגמה.</p>
        {risky.length ? (
          <div className="box warn">
            שימו לב: {risky.map((a) => `${a.sub} (${a.pct}%)`).join(", ")} {risky.length > 1 ? "מתקרבים או חורגים" : "מתקרב או חורג"} מהסף
            ({ATT_POLICY.warn}% אזהרה, {ATT_POLICY.bad}% פגיעה בציון) שעלול להשפיע על ציון אמצע המחצית.
          </div>
        ) : (
          <div className="box good">אין מקצוע שמתקרב לסף ההיעדרות. כך ממשיכים!</div>
        )}
        {att.map((a) => {
          const st = attStatus(a.pct), col = a.pct >= ATT_POLICY.bad ? "var(--red)" : a.pct >= ATT_POLICY.warn ? "var(--or)" : "var(--ac)";
          return (
            <div key={a.sub} className="row">
              <div style={{ flex: 1 }}>
                <b>{a.sub}</b>
                <div className="mu">{a.total} שיעורים השנה · {a.absences} חיסורים · {a.lates} איחורים</div>
                <div className="bar"><i style={{ width: Math.min(100, a.pct) + "%", background: col }} /></div>
              </div>
              <div className="lf"><b>{a.pct}%</b><div className={"status " + st.cls} style={{ marginTop: 5, display: "inline-block" }}>{st.label}</div></div>
            </div>
          );
        })}
      </div>
    </>
  );
}
