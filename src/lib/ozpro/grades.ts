// Grades and attendance. There is no real connection to Mashov yet, so these are DEMO numbers:
// seeded by the student's name, so the same student always sees the same grades.
// The number of lessons per subject IS computed from the real timetable.
import { addD, baseOf, dayPlan, diff, dow, events, hashStr, isHol, mySubjects, nrm, rng, type Ev, type Profile } from "./logic";

export type Grade = { subject: string; name: string; date: string; grade: number };

export function demoGrades(P: Profile, today: string): Grade[] {
  const out: Grade[] = [], lv = { weak: -9, mid: 0, strong: 7 }[P.level];
  mySubjects(P).forEach((sub) => {
    const r = rng(hashStr(P.name + sub));
    const base = 58 + r() * 34 + lv, n = 3 + Math.floor(r() * 3), drift = (r() - 0.55) * 14;
    for (let i = 0; i < n; i++) {
      const dt = addD("2026-09-20", Math.round(i * (80 / n) + r() * 8));
      if (dt > today) break;
      out.push({
        subject: sub, name: i === n - 1 ? "מבחן סוף נושא" : "מבחן " + (i + 1), date: dt,
        grade: Math.max(35, Math.min(100, Math.round(base + drift * (i / n) + (r() - 0.5) * 10))),
      });
    }
  });
  return out;
}

export type SubjectSummary = { sub: string; gs: Grade[]; avg: number; trend: number; nx?: Ev; days: number | null; pr: number };

// Per subject: average, trend, next exam, and a priority (low grade + falling + exam soon = practice first).
export function summarize(P: Profile, today: string, grades: Grade[]): SubjectSummary[] {
  const by: Record<string, Grade[]> = {};
  grades.forEach((g) => (by[g.subject] = by[g.subject] || []).push(g));
  const evs = events(P).filter((e) => e.k === "exam" && e.d >= today);
  return Object.entries(by).map(([sub, gs]) => {
    gs.sort((a, b) => a.date.localeCompare(b.date));
    const avg = Math.round(gs.reduce((a, g) => a + g.grade, 0) / gs.length);
    const trend = gs.length > 1 ? gs[gs.length - 1].grade - gs[0].grade : 0;
    const nx = evs.find((e) => nrm(e.t).includes(baseOf(sub)));
    const days = nx ? diff(today, nx.d) : null;
    const pr = 100 - avg + (trend < 0 ? Math.min(12, -trend) : 0) + (days !== null && days <= 14 ? 12 : 0);
    return { sub, gs, avg, trend, nx, days, pr };
  }).sort((a, b) => b.pr - a.pr);
}

export const gradeClass = (g: number) => (g >= 85 ? "g-hi" : g >= 70 ? "g-mid" : "g-lo");

export const ATT_POLICY = { warn: 10, bad: 20 };
export type Attendance = { sub: string; total: number; absences: number; lates: number; pct: number };

export function demoAttendance(P: Profile, today: string): Attendance[] {
  const tally: Record<string, number> = {}, ev = events(P);
  for (let d = "2026-09-01"; d < today; d = addD(d, 1)) {
    if (dow(d) > 4 || isHol(d, ev)) continue;
    dayPlan(P, d).forEach((p) => { if (!p.cancelled) p.ls.forEach((l) => (tally[l.s] = (tally[l.s] || 0) + 1)); });
  }
  return Object.keys(tally).filter((s) => !/^חינוך$|מועדון|עולים|מיוחד|הנהגת/.test(s)).map((sub) => {
    const total = tally[sub], r = rng(hashStr(P.name + P.cls + sub + "att"));
    const missPct = Math.max(0, r() * 0.34 - 0.04);
    const absences = Math.round(total * missPct), lates = Math.round(r() * 4);
    return { sub, total, absences, lates, pct: total ? Math.round((absences / total) * 100) : 0 };
  }).sort((a, b) => b.pct - a.pct);
}

export function attStatus(pct: number) {
  if (pct >= ATT_POLICY.bad) return { cls: "st-no", label: "חורג מהסף" };
  if (pct >= ATT_POLICY.warn) return { cls: "st-pending", label: "מתקרב לסף" };
  return { cls: "st-ok", label: "תקין" };
}
