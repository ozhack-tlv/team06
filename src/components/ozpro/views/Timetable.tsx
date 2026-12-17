"use client";
import { Fragment, useState } from "react";
import { addD, chLabel, dayPlan, DN, dmy, HT, nt, wkStart, type Ctx } from "@/lib/ozpro/logic";
import { Hd, ICON, RoomChip } from "../ui";

// Weekly timetable for the student's own subjects and groups. Orange cells = a change.
export function Timetable({ P, today }: Ctx) {
  const [week, setWeek] = useState(0);
  const [room, setRoom] = useState("");
  const ws = addD(wkStart(today), week * 7);
  const days = [0, 1, 2, 3, 4];
  const plans = days.map((d) => dayPlan(P, addD(ws, d)));
  const hours = [...new Set(plans.flat().map((x) => x.n))].sort((a, b) => a - b);

  return (
    <>
      <div className="card">
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <span className="hic">{ICON.tt}</span>
          <span style={{ fontWeight: 700, fontSize: 16 }}>שבוע {dmy(ws)}–{dmy(addD(ws, 4))}</span>
          <div className="sp" />
          <button className="btn g" onClick={() => setWeek(week - 1)}>שבוע קודם</button>
          <button className="btn g" onClick={() => setWeek(0)}>השבוע</button>
          <button className="btn g" onClick={() => setWeek(week + 1)}>שבוע הבא</button>
        </div>
        <p className="mu" style={{ margin: "6px 0 10px" }}>מותאם למקצועות ולקבוצות שבחרת. תאים כתומים = שינוי.</p>
        <div className="ttw">
          <table className="tt">
            <tbody>
              <tr><th />{days.map((d) => <th key={d}>{DN[d]} {dmy(addD(ws, d))}</th>)}</tr>
              {hours.map((n) => (
                <tr key={n}>
                  <td className="h">{n}<br />{HT[n]}</td>
                  {days.map((d) => {
                    const x = plans[d].find((y) => y.n === n);
                    if (!x) return <td key={d} />;
                    return (
                      <td key={d} className={(x.chs.length ? "c " : "") + (addD(ws, d) === today ? "t" : "")}>
                        {x.opt > 0 && <span className="mu">שעת בחירה</span>}
                        {x.ls.map((l, i) => (
                          <Fragment key={i}>
                            {i > 0 && <hr style={{ border: 0, borderTop: "1px dashed var(--line)", margin: "3px 0" }} />}
                            <b>{l.s}</b><span className="mu">{nt(l.t)}</span><br /><RoomChip r={l.r} />
                          </Fragment>
                        ))}
                        {x.chs.map((c, i) => <div key={"c" + i} className="cn">{chLabel(c.k)}: {c.t}</div>)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="card">
        <Hd icon="tt">חיפוש חדר</Hd>
        <div style={{ maxWidth: 300 }}><input type="text" value={room} onChange={(e) => setRoom(e.target.value)} placeholder="למשל: A1.15" /></div>
        <div className="mu" style={{ marginTop: 8 }}><RoomResult q={room} /></div>
      </div>
    </>
  );
}

function RoomResult({ q }: { q: string }) {
  const v = q.trim().toUpperCase();
  if (!v) return <>הקלידו מספר חדר: נראה בניין וקומה.</>;
  const m = /^([A-C])(\d)\.?\d*/.exec(v);
  if (m) return <>בניין <b>{m[1]}</b>, קומה <b>{m[2]}</b></>;
  if (/^[A-C]/.test(v)) return <>בניין <b>{v[0]}</b></>;
  return <>לא נמצא</>;
}
