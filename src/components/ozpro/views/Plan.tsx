import { addD, baseOf, diff, DN, dmy, dow, events, nrm, type Ctx } from "@/lib/ozpro/logic";
import type { SubjectSummary } from "@/lib/ozpro/grades";
import { Hd, Tag } from "../ui";

// When to start studying for each exam: weaker students start earlier.
// If grades are connected, a subject with an average below 70 starts 2 days earlier.
export function Plan({ P, today, summary }: Ctx & { summary: SubjectSummary[] | null }) {
  const days = { weak: 7, mid: 5, strong: 3 }[P.level];
  const lv = { weak: "צריך חיזוק", mid: "בסדר", strong: "חזק/ה" }[P.level];
  const findSub = (t: string) => summary?.find((y) => nrm(t).includes(baseOf(y.sub)));
  const items = events(P)
    .filter((e) => (e.k === "exam" || e.k === "sub") && e.d >= today && diff(today, e.d) <= 28 && !/מיפוי/.test(e.t))
    .map((e) => {
      let dd = days;
      const x = findSub(e.t);
      if (x && x.avg < 70) dd += 2;
      const st = addD(e.d, -(e.k === "exam" ? dd : Math.ceil(dd / 2)));
      return { ...e, st, now: st <= addD(today, 6), x };
    });
  const now = items.filter((i) => i.now), later = items.filter((i) => !i.now);
  const sessions = P.level === "weak" ? "3 מפגשי תרגול של 30 דק׳" : P.level === "mid" ? "2 מפגשים של 30 דק׳" : "מפגש אחד וחזרה קצרה";

  return (
    <div className="card">
      <Hd icon="plan">מה לתרגל השבוע</Hd>
      <p className="mu">הרמה שבחרת: {lv}. מתחילים להתכונן {days} ימים לפני מבחן, ולא יום לפני.</p>
      {!now.length && <div className="box good">אין מה להתחיל השבוע. זה זמן טוב לחזור על חומר ישן.</div>}
      {now.map((e, i) => {
        const tot = Math.max(1, diff(e.st, e.d));
        const pct = Math.max(0, Math.min(100, Math.round((diff(e.st, today) / tot) * 100)));
        return (
          <div key={i} className="row" style={{ alignItems: "flex-start" }}>
            <div style={{ flex: 1 }}>
              <Tag e={e} /> <b>{e.t}</b>
              <div className="mu">
                {diff(today, e.st) > 0 ? `מתחילים ב${DN[dow(e.st)]} ${dmy(e.st)}` : "אפשר להתחיל עכשיו"} · {DN[dow(e.d)]} {dmy(e.d)}
              </div>
              {e.x && <div className="mu">ממוצע במקצוע: <b>{e.x.avg}</b>{e.x.trend <= -3 ? " · בירידה, כדאי להקדים" : ""}</div>}
              <div className="mu">השבוע: {sessions}</div>
              <div className="bar"><i style={{ width: pct + "%" }} /></div>
            </div>
            <div className="lf"><b>{diff(today, e.d)}</b> ימים</div>
          </div>
        );
      })}
      {later.length > 0 && (
        <>
          <h3>בהמשך</h3>
          {later.map((e, i) => (
            <div key={i} className="row">
              <Tag e={e} />
              <div style={{ flex: 1 }}><b>{e.t}</b><div className="mu">מתחילים ב־{dmy(e.st)}</div></div>
              <div className="lf">{dmy(e.d)}</div>
            </div>
          ))}
        </>
      )}
      <div className="box info">סיכומים וחומרי תרגול יצורפו כאן על ידי המורים בגרסה המלאה.</div>
    </div>
  );
}
