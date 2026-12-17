// A teacher's own timetable, built from the real school timetable (all classes).
import { DATA } from "@/lib/ozpro/data";
import { nt } from "@/lib/ozpro/logic";

export type TeacherSlot = { hour: number; subject: string; room?: string; classes: string[] };

export function teacherDay(name: string, weekday: number): TeacherSlot[] {
  const by: Record<number, TeacherSlot> = {};
  for (const [cls, c] of Object.entries(DATA)) {
    for (const h in c.tt[weekday] ?? {}) for (const l of c.tt[weekday][h]) {
      if (nt(l.t) !== name) continue;
      const slot = (by[+h] ??= { hour: +h, subject: l.s, room: l.r, classes: [] });
      if (!slot.classes.includes(cls)) slot.classes.push(cls);
    }
  }
  return Object.values(by).sort((a, b) => a.hour - b.hour);
}

export function teacherClasses(name: string) {
  const m: Record<string, Set<string>> = {};
  for (const [cls, c] of Object.entries(DATA)) for (const d in c.tt) for (const h in c.tt[d]) for (const l of c.tt[d][h]) if (nt(l.t) === name) (m[cls] ??= new Set()).add(l.s);
  return Object.entries(m).map(([cls, s]) => ({ cls, subjects: [...s] }));
}
