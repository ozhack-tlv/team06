// OzPro logic: dates, the student's personal timetable and events.
// Pure functions: everything they need comes in through `ctx` (profile + today's date).
import { DATA, SHEET, type Change, type Lesson } from "./data";

/* ---------- constants ---------- */
export const DN = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];
export const MN = ["ינו׳", "פבר׳", "מרץ", "אפר׳", "מאי", "יוני", "יולי", "אוג׳", "ספט׳", "אוק׳", "נוב׳", "דצמ׳"];
export const HT = ["07:30", "08:15", "09:10", "10:20", "11:05", "12:10", "12:50", "13:50", "14:30", "15:20", "16:00"];
export const HE = ["07:45", "09:10", "09:50", "11:05", "11:50", "12:50", "13:30", "14:30", "15:10", "16:00", "16:40"];
export const GR = ["ז", "ח", "ט", "י", "יא", "יב"];
export const DEFAULT_TODAY = "2026-12-17";
const HOLI = /חופשה|חופשת/;
export const BRING: [string, string][] = [
  ["חינוך גופני", "בגדי ספורט ובקבוק מים"], ["אומנות", "ציוד אומנות"], ["מדעים", "מחברת, ולמעבדה חלוק"],
  ["כימיה", "חלוק מעבדה"], ["מתמטיקה", "מחשבון"], ["אנגלית", "ספר עבודה"], ['תנ"ך', 'תנ"ך'],
  ["מדעי המחשב", "מחשב נייד"], ["כדורגל", "נעלי ספורט"], ["כדורשת", "נעלי ספורט"], ["מחול", "בגדי תנועה"],
];

/* ---------- types ---------- */
export type Level = "weak" | "mid" | "strong";
export type Sel = { on: boolean; g?: string; u: string };
export type Profile = { name: string; cls: string; grade: string; level: Level; sel: Record<string, Sel> };
export type Ctx = { P: Profile; today: string };
export type Ev = { d: string; t: string; k: string; h?: string; r?: string };
export type Period = { n: number; ls: Lesson[]; chs: Change[]; cancelled: boolean; opt: number };

/* ---------- dates (strings "YYYY-MM-DD") ---------- */
export const d2 = (s: string) => { const [a, b, c] = s.split("-").map(Number); return new Date(a, b - 1, c, 12); };
export const iso = (d: Date) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
export const addD = (s: string, n: number) => { const d = d2(s); d.setDate(d.getDate() + n); return iso(d); };
export const dow = (s: string) => d2(s).getDay();
export const wkStart = (s: string) => addD(s, -dow(s));
export const dmy = (s: string) => d2(s).getDate() + "." + (d2(s).getMonth() + 1);
export const diff = (a: string, b: string) => Math.round((d2(b).getTime() - d2(a).getTime()) / 864e5);

/* ---------- names ---------- */
export const nt = (t?: string) => (t || "").replace(/\s*[$X]\s*$/, "").trim(); // teacher name without markers
export const gradeOf = (n: string) => (/^(יא|יב|י|ט|ח|ז)/.exec(n) || [])[1];
export const numOf = (n: string) => +((/(\d+)$/.exec(n) || [])[1]);
export const gl = (g: string) => ({ ז: "ז׳", ח: "ח׳", ט: "ט׳", י: "י׳", יא: "י״א", יב: "י״ב" } as Record<string, string>)[g];
export const nrm = (x: string) => x.replace(/אמנות/g, "אומנות");
export const baseOf = (s: string) => nrm(s).split(/[ (\-–]/)[0];
export const classLabel = (P: Profile) => `${gl(P.grade)}${numOf(P.cls)}`;
export const classesOf = (grade: string) =>
  Object.keys(DATA).filter((n) => gradeOf(n) === grade).sort((a, b) => numOf(a) - numOf(b));

/* ---------- elective subjects of a class ---------- */
// A subject is "optional" when it shares an hour with another subject.
export function analyze(cls: string) {
  const tt = DATA[cls].tt, opt = new Set<string>(), teach: Record<string, Set<string>> = {};
  for (const d in tt) for (const h in tt[d]) { const c = tt[d][h]; if (c.length > 1) c.forEach((l) => opt.add(l.s)); }
  for (const d in tt) for (const h in tt[d]) tt[d][h].forEach((l) => {
    if (opt.has(l.s)) (teach[l.s] = teach[l.s] || new Set()).add(nt(l.t));
  });
  return {
    opt: [...opt].sort((a, b) => a.localeCompare(b, "he")),
    teach: Object.fromEntries(Object.entries(teach).map(([k, v]) => [k, [...v].sort()])) as Record<string, string[]>,
  };
}

/* ---------- the student's lessons ---------- */
export function chosen(P: Profile, cell?: Lesson[]) {
  if (!cell) return [];
  const out: Lesson[] = [];
  cell.forEach((l) => {
    const S = P.sel[l.s];
    if (!S) { out.push(l); return; } // not an elective: everybody has it
    if (!S.on) return;
    const same = cell.filter((x) => x.s === l.s).length;
    if (same > 1 && S.g && nt(l.t) !== S.g) return; // another group of the same subject
    out.push(l);
  });
  return out;
}

export function mySubjects(P: Profile) {
  const D = DATA[P.cls], set = new Set<string>();
  for (const d in D.tt) for (const h in D.tt[d]) chosen(P, D.tt[d][h]).forEach((l) => set.add(l.s));
  return [...set].filter((x) => !/^חינוך$|גופני|מועדון|עולים|מיוחד|הנהגת/.test(x)).slice(0, 12);
}

export function myTeachers(P: Profile) {
  const D = DATA[P.cls], map: Record<string, Set<string>> = {};
  for (const d in D.tt) for (const h in D.tt[d]) chosen(P, D.tt[d][h]).forEach((l) => {
    const t = nt(l.t); if (!t) return;
    (map[t] = map[t] || new Set()).add(l.s);
  });
  return Object.entries(map)
    .map(([teacher, subs]) => ({ teacher, subjects: [...subs].sort((a, b) => a.localeCompare(b, "he")) }))
    .sort((a, b) => a.teacher.localeCompare(b.teacher, "he"));
}

/* ---------- events ---------- */
const CORE_W = ["מתמטיקה", "אנגלית", "לשון", "ספרות", 'תנ"ך', "תנ״ך", "היסטוריה", "אזרחות", "חינוך", "עברית", "מדעים"];
// In grades 10-12, hide exams of electives the student doesn't take.
function subjOk(P: Profile, t: string) {
  if (!["י", "יא", "יב"].includes(P.grade)) return true;
  const T = nrm(t), opt = Object.keys(P.sel);
  for (const s of opt) {
    const base = baseOf(s);
    if (base.length > 2 && !CORE_W.includes(base) && T.includes(base)) {
      if (!opt.some((x) => P.sel[x].on && baseOf(x) === base)) return false;
    }
  }
  return true;
}

export function events(P: Profile): Ev[] {
  const D = DATA[P.cls], n = numOf(P.cls);
  const ev: Ev[] = (SHEET[P.grade] || [])
    .filter((e) => (e.c === "all" || e.c.includes(n)) && subjOk(P, e.t))
    .map((e) => ({ d: e.d, t: e.t, k: e.k }));
  D.ex.forEach((e) => {
    const m = ev.find((x) => x.d === e.d && x.k === "exam");
    if (m) { m.h = e.h; m.r = e.r; } else ev.push({ d: e.d, t: e.t, k: "exam", h: e.h, r: e.r });
  });
  D.ev.forEach((e) => ev.push({ d: e.d, t: e.t, k: "event", h: e.h, r: e.r }));
  return ev.sort((a, b) => a.d.localeCompare(b.d));
}

export const isHolidayTitle = (t: string) => HOLI.test(t);
export const isHol = (s: string, ev: Ev[]) => ev.some((e) => e.d === s && HOLI.test(e.t) && !/צום|יום לימודים/.test(e.t));
export function nextSchool(s: string, ev: Ev[]) {
  let n = addD(s, 1);
  for (let i = 0; i < 20 && (dow(n) > 4 || isHol(n, ev)); i++) n = addD(n, 1);
  return n;
}
export const examDaysInWeek = (ev: Ev[], ws: string) => {
  let c = 0;
  for (let i = 0; i < 5; i++) if (ev.some((e) => e.d === addD(ws, i) && e.k === "exam")) c++;
  return c;
};

/* ---------- a day's plan, with changes ---------- */
function relevant(c: Change, mine: Lesson[]) {
  if (c.k === "Exam" || c.k === "Event") {
    if (!/קבוצה של/.test(c.t)) return true;
    return mine.some((l) => c.t.includes(nt(l.t)));
  }
  return mine.some((l) => (nt(l.t) && c.t.includes(nt(l.t))) || c.t.includes(l.s));
}
export function dayPlan(P: Profile, date: string): Period[] {
  const d = dow(date); if (d > 4) return [];
  const D = DATA[P.cls], out: Period[] = [];
  for (let h = 0; h <= 10; h++) {
    const cell = (D.tt[d] || {})[h], mine = chosen(P, cell);
    const chs = ((D.ch[date] || {})[h] || { ch: [] }).ch.filter((c) => relevant(c, mine));
    if (!cell && !chs.length) continue;
    const cancelled = chs.some((c) => c.k === "Free") && mine.length > 0;
    out.push({ n: h, ls: mine, chs, cancelled, opt: !mine.length && cell ? cell.length : 0 });
  }
  return out;
}
export const chLabel = (k: string) => ({ Free: "בוטל", Fill: "החלפה", Exam: "מבחן", Event: "אירוע" } as Record<string, string>)[k] || "שינוי";

/* ---------- rooms ---------- */
export const building = (r?: string) => {
  const m = /^([A-C])(\d)\.\d+/.exec(r || "");
  if (m) return `בניין ${m[1]} · קומה ${m[2]}`;
  const b = /^([A-C])\b/.exec(r || "");
  return b ? `בניין ${b[1]}` : "";
};

/* ---------- study material for an exam ---------- */
const DEMO_MAT: Record<string, string> = {
  מתמטיקה: "פרקים אחרונים בספר + דפי תרגול 12–15", אנגלית: "אוצר מילים של היחידה, הבנת הנקרא וכתיבת פסקה",
  מדעים: "חומרים ותכונותיהם + ניסוי המעבדה", עברית: "חלקי דיבר ובניין, הבנת הנקרא", לשון: "חלקי דיבר ובניין, הבנת הנקרא",
  היסטוריה: "הפרקים האחרונים + מפות", 'תנ"ך': "הפרקים שנלמדו + פירושים", ספרות: "היצירות שנלמדו + אפיון דמויות",
  כימיה: "מבנה האטום וקשרים", פיזיקה: "כוחות ותנועה", אזרחות: "עקרונות המשטר + מקרי בוחן",
};
export function matOf(P: Profile, e: Ev) {
  const sub = mySubjects(P).find((x) => nrm(e.t).includes(baseOf(x)));
  for (const k in DEMO_MAT) if (e.t.includes(k) || (sub && sub.includes(k))) return { t: DEMO_MAT[k], src: "דוגמה" };
  return null;
}

/* ---------- seeded random (demo grades / attendance stay the same for the same name) ---------- */
export function hashStr(x: string) {
  let h = 1779033703;
  for (let i = 0; i < x.length; i++) { h = Math.imul(h ^ x.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return h >>> 0;
}
export function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
