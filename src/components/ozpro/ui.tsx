// Small shared building blocks for the OzPro screens.
import type { ReactNode } from "react";
import { building, chLabel, HE, HT, nt, type Ev, type Period } from "@/lib/ozpro/logic";

const svg = (children: ReactNode) => <svg viewBox="0 0 24 24">{children}</svg>;
export const ICON: Record<string, ReactNode> = {
  today: svg(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.3 2" /></>),
  exams: svg(<><rect x="5" y="3" width="14" height="18" rx="2.2" /><path d="M8.3 8h7.4M8.3 12h7.4M8.3 16h4" /></>),
  tt: svg(<><rect x="3" y="5" width="18" height="15" rx="2.2" /><path d="M3 10h18M8 3v4M16 3v4" /></>),
  plan: svg(<><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4.3" /><circle cx="12" cy="12" r="1" /></>),
  grades: svg(<><path d="M4 20h16" /><rect x="6" y="12" width="3" height="7" rx="1" /><rect x="10.5" y="7" width="3" height="12" rx="1" /><rect x="15" y="15" width="3" height="4" rx="1" /></>),
  moedb: svg(<><rect x="3" y="5" width="18" height="15" rx="2.2" /><path d="M3 10h18M12 13.2v5M9.5 15.7h5" /></>),
  ai: svg(<path d="M4.5 4.5h15v11.5H9l-4.5 4z" />),
  more: svg(<><circle cx="5" cy="12" r="1.7" /><circle cx="12" cy="12" r="1.7" /><circle cx="19" cy="12" r="1.7" /></>),
  att: svg(<><path d="M12 3.5 21 19.5H3z" /><path d="M12 10v4.2" /><circle cx="12" cy="17" r=".3" fill="currentColor" stroke="none" /></>),
  tchat: svg(<><path d="M3 5h13v8H9l-3.5 3V13H3z" /><path d="M21 9.5v7H17V20l-3.3-3.5" /></>),
  lf: svg(<><rect x="3" y="7" width="13" height="11" rx="2.2" /><path d="M3 11.3h13" /><circle cx="17.3" cy="17.3" r="3.1" /><path d="M19.6 19.6 22 22" /></>),
};

/** Card title with an icon. */
export function Hd({ icon, children }: { icon: string; children: ReactNode }) {
  return <h2><span className="hic">{ICON[icon]}</span>{children}</h2>;
}

export function RoomChip({ r }: { r?: string }) {
  if (!r) return null;
  const b = building(r);
  return <span className="room">{r.replace(/ כתת אם$/, "")}{b ? " · " + b : ""}</span>;
}

/** Colored tag for an event. Exams whose title already says "מבחן" don't need the tag. */
export function Tag({ e }: { e: Ev }) {
  if (e.k === "exam" && /^מבחן/.test(e.t)) return null;
  if (e.k === "exam") return <span className="tag t-exam">מבחן</span>;
  if (e.k === "sub") return <span className="tag t-sub">הגשה</span>;
  if (e.k === "event") return <span className="tag t-event">אירוע</span>;
  return null;
}

export function LessonRow({ p }: { p: Period }) {
  const cls = p.cancelled ? "ls x c" : p.chs.length ? "ls c" : "ls";
  return (
    <div className={cls}>
      <div className="n">{p.n}</div>
      <div style={{ flex: 1 }}>
        {p.ls.length ? (
          p.ls.map((l, i) => (
            <div key={i}><b>{l.s}</b> <span className="mu">{nt(l.t)}</span> <RoomChip r={l.r} /></div>
          ))
        ) : p.opt ? (
          <div className="mu">שעת בחירה: לא סימנת מקצוע לשעה זו ({p.opt} אפשרויות)</div>
        ) : (
          <div className="mu">שיעור</div>
        )}
        {p.chs.map((c, i) => <div key={i} className="cn">{chLabel(c.k)}: {c.t}</div>)}
      </div>
      <div className="tm">{HT[p.n]}–{HE[p.n]}</div>
    </div>
  );
}
