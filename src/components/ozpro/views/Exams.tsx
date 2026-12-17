"use client";
import { Fragment, useState } from "react";
import { addD, d2, diff, DN, dmy, dow, events, examDaysInWeek, isHolidayTitle, matOf, MN, wkStart, type Ctx } from "@/lib/ozpro/logic";
import { Hd, Tag } from "../ui";

const FILTERS: [string, string][] = [["all", "הכל"], ["exam", "מבחנים"], ["sub", "הגשות ומטלות"], ["event", "אירועים"]];

// All exams, submissions and events, grouped by week. Each week shows how many of its days have an exam (max 3).
export function Exams({ P, today }: Ctx) {
  const [filt, setFilt] = useState("all");
  const ev = events(P);
  const show = ev.filter((e) => !isHolidayTitle(e.t) && (filt === "all" || e.k === filt));
  // A week header is shown before the first item of each week.
  const startsWeek = show.map((e, i) => i === 0 || wkStart(show[i - 1].d) !== wkStart(e.d));

  return (
    <div className="card">
      <Hd icon="exams">מבחנים, הגשות ואירועים</Hd>
      <div className="chips">
        {FILTERS.map(([k, n]) => <span key={k} className={"chip" + (filt === k ? " on" : "")} onClick={() => setFilt(k)}>{n}</span>)}
      </div>
      <div className="box info">מקור: גיליון לוח האירועים של השכבה ואתר המערכת.</div>
      {!show.length && <p className="mu">אין פריטים.</p>}
      {show.map((e, i) => {
        const w = wkStart(e.d), newWeek = startsWeek[i];
        const n = newWeek ? examDaysInWeek(ev, w) : 0;
        const past = e.d < today, k = diff(today, e.d);
        const mat = e.k === "exam" && !past ? matOf(P, e) : null;
        return (
          <Fragment key={i}>
            {newWeek && (
              <div className="wk">
                <b>שבוע {dmy(w)}–{dmy(addD(w, 4))}</b>
                <div className={"dots" + (n >= 3 ? " full" : "")}>{[0, 1, 2].map((j) => <i key={j} className={j < n ? "f" : ""} />)}</div>
                <span>{n} מתוך 3 ימי מבחן</span>
              </div>
            )}
            <div className={"row" + (past ? " past" : "")}>
              <div className="dt"><b>{d2(e.d).getDate()}</b><span>{DN[dow(e.d)]} · {MN[d2(e.d).getMonth()]}</span></div>
              <div style={{ flex: 1 }}>
                <Tag e={e} /> <b>{e.t}</b>
                {(e.h || e.r) && <div className="mu">{[e.h, e.r].filter(Boolean).join(" · ")}</div>}
                {e.k === "exam" && !past && (
                  <div className="mu">{mat ? `חומר (${mat.src}): ${mat.t}` : "חומר: המורה טרם עדכן"}</div>
                )}
              </div>
              <div className="lf">{past ? "עבר" : k === 0 ? <b>היום</b> : <><b>{k}</b> ימים</>}</div>
            </div>
          </Fragment>
        );
      })}
    </div>
  );
}
