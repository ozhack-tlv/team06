import { BRING, dayPlan, diff, DN, dmy, dow, events, isHolidayTitle, nextSchool, type Ctx } from "@/lib/ozpro/logic";
import { Hd, LessonRow, Tag } from "../ui";

// Today's lessons + evening briefing for the next school day + upcoming exams.
export function Today({ P, today }: Ctx) {
  const ev = events(P), pl = dayPlan(P, today), nx = nextSchool(today, ev), np = dayPlan(P, nx);
  const upcoming = ev.filter((e) => e.d >= today && (e.k === "exam" || e.k === "sub")).slice(0, 5);
  const changed = pl.filter((x) => x.chs.length).length;
  const bring = new Set(["טאבלט טעון"]);
  np.forEach((x) => x.ls.forEach((l) => BRING.forEach(([k, v]) => { if (l.s.includes(k)) bring.add(v); })));
  const nch = np.filter((x) => x.chs.length);
  const nSubjects = [...new Set(np.flatMap((x) => x.ls.map((l) => l.s)))].slice(0, 6).join(", ");

  return (
    <div className="two">
      <div>
        <div className="card">
          <Hd icon="today">היום · {DN[dow(today)]} {dmy(today)}</Hd>
          {ev.filter((e) => e.d === today).map((e, i) => (
            <div key={i} className="box info"><Tag e={e} /> {e.t}{e.h ? " · " + e.h : ""}{e.r ? " · " + e.r : ""}</div>
          ))}
          {!pl.length && <p className="mu">{dow(today) > 4 ? "סוף שבוע" : "אין שיעורים מוגדרים ליום זה."}</p>}
          {changed > 0 && <div className="box chg">יש שינויים ב־{changed} שיעורים שלך היום.</div>}
          {pl.map((p) => <LessonRow key={p.n} p={p} />)}
        </div>
      </div>
      <div>
        <div className="card">
          <Hd icon="today">תדריך הערב · {DN[dow(nx)]} {dmy(nx)}</Hd>
          {diff(today, nx) > 1 && <p className="mu">מחר אין לימודים. יום הלימודים הבא:</p>}
          <p className="mu">{np.length} שיעורים · {nSubjects || "—"}</p>
          {ev.filter((e) => e.d === nx && !isHolidayTitle(e.t)).map((e, i) => (
            <div key={i} className="box info"><Tag e={e} /> {e.t}</div>
          ))}
          {nch.length > 0 && (
            <>
              <h3>שינויים</h3>
              {nch.flatMap((x) => x.chs.map((c, i) => <div key={x.n + "-" + i} className="cn">שיעור {x.n}: {c.t}</div>))}
            </>
          )}
          <h3>מה להביא</h3>
          <ul className="list">{[...bring].map((b) => <li key={b}>{b}</li>)}</ul>
          <p className="mu" style={{ marginTop: 6 }}>רשימת הציוד מבוססת על שם המקצוע (דוגמה).</p>
        </div>
        <div className="card">
          <Hd icon="exams">בקרוב</Hd>
          {!upcoming.length && <p className="mu">אין מבחנים או הגשות קרובים.</p>}
          {upcoming.map((e, i) => {
            const k = diff(today, e.d);
            return (
              <div key={i} className="row">
                <Tag e={e} />
                <div style={{ flex: 1 }}><b>{e.t}</b><div className="mu">{DN[dow(e.d)]} {dmy(e.d)}</div></div>
                <div className="lf"><b>{k || "היום"}</b>{k ? " ימים" : ""}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
