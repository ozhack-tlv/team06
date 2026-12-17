"use server";
// Server actions for notifications and private lessons. Every action checks the role on the server.
import { revalidatePath } from "next/cache";
import { audit, getUser, notify, teacherUserId } from "@/lib/auth";
import { sql } from "@/lib/db";
import { DATA } from "@/lib/ozpro/data";
import { dayPlan, dow, nt, type Profile } from "@/lib/ozpro/logic";

const clip = (s: unknown, n: number) => String(s ?? "").trim().slice(0, n);
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);
const refresh = () => revalidatePath("/", "layout"); // updates the unread badges in the navigation

/* ---------- notifications ---------- */
export async function markRead(id: number) {
  const u = await getUser(); if (!u) return;
  await sql`update notifications set read_at = coalesce(read_at, now()) where id = ${id} and user_id = ${u.id}`;
  refresh();
}
export async function markAllRead() {
  const u = await getUser(); if (!u) return;
  await sql`update notifications set read_at = now() where user_id = ${u.id} and read_at is null`;
  refresh();
}
export async function toggleSaved(id: number) {
  const u = await getUser(); if (!u) return;
  await sql`update notifications set saved = not saved where id = ${id} and user_id = ${u.id}`;
  refresh();
}

/* ---------- private lessons ---------- */
// Hours (0-10) on a date when the teacher has no lesson in the real timetable and no active request.
async function teacherFreeHours(teacher: string, date: string) {
  const d = dow(date);
  if (d > 4) return [];
  const busy = new Set<number>();
  for (const c of Object.values(DATA)) for (const h in c.tt[d] ?? {}) if (c.tt[d][h].some((l) => nt(l.t) === teacher)) busy.add(+h);
  const taken = await sql`select hour from lesson_requests where teacher = ${teacher} and lesson_date = ${date} and status in ('pending','approved','proposed')`;
  taken.forEach((r) => busy.add(r.hour));
  return [...Array(11).keys()].filter((h) => !busy.has(h) && h >= 1 && h <= 9);
}

export async function getFreeHours(teacher: string, date: string): Promise<number[]> {
  const u = await getUser();
  if (!u || !isDate(date)) return [];
  const who = u.role === "teacher" ? u.name : clip(teacher, 80); // a teacher asks about their own hours
  let free = await teacherFreeHours(who, date);
  if (u.role === "student" && u.cls) {
    // the student must not have a lesson of their own at that hour
    const P: Profile = { name: u.name, cls: u.cls, grade: u.grade!, level: u.level, sel: u.sel };
    const mine = new Set(dayPlan(P, date).filter((p) => p.ls.length && !p.cancelled).map((p) => p.n));
    const mineLessons = await sql`select hour from lesson_requests where student_id = ${u.id} and lesson_date = ${date} and status in ('pending','approved','proposed')`;
    mineLessons.forEach((r) => mine.add(r.hour));
    free = free.filter((h) => !mine.has(h));
  }
  return free;
}

export async function requestLesson(input: { teacher: string; subject: string; topic: string; minutes: number; date: string; hour: number }): Promise<{ error?: string }> {
  const u = await getUser();
  if (!u || u.role !== "student") return { error: "יש להתחבר כתלמיד/ה." };
  const teacher = clip(input.teacher, 80), subject = clip(input.subject, 80), topic = clip(input.topic, 120), date = clip(input.date, 10);
  const minutes = [30, 45, 90].includes(input.minutes) ? input.minutes : 45;
  if (!teacher || !subject) return { error: "בחרו מורה ומקצוע." };
  if (!isDate(date) || !Number.isInteger(input.hour)) return { error: "בחרו תאריך ושעה." };
  if (!(await getFreeHours(teacher, date)).includes(input.hour)) return { error: "השעה הזאת כבר לא פנויה. בחרו שעה אחרת." };
  try {
    await sql`insert into lesson_requests (student_id, teacher, subject, topic, minutes, lesson_date, hour) values (${u.id}, ${teacher}, ${subject}, ${topic}, ${minutes}, ${date}, ${input.hour})`;
  } catch {
    return { error: "מישהו הזמין את השעה הזאת ממש עכשיו. בחרו שעה אחרת." }; // unique index on (teacher, date, hour)
  }
  const tid = await teacherUserId(teacher);
  if (tid) await notify(tid, { kind: "lesson", title: `בקשה לשיעור פרטני מ${u.name}`, body: `${subject}${topic ? " · " + topic : ""}`, link: "/teacher/lessons", important: true });
  await notify(u.id, { kind: "lesson", title: "בקשת השיעור נשלחה", body: `${teacher} · ${subject}`, link: "/student/lessons" });
  await audit(u.id, "lesson.request", `${teacher} ${date} ${input.hour}`);
  refresh();
  return {};
}

export async function cancelLesson(id: number) {
  const u = await getUser(); if (!u) return;
  await sql`update lesson_requests set status = 'rejected', teacher_note = 'בוטל על ידי התלמיד/ה' where id = ${id} and student_id = ${u.id} and status in ('pending','proposed','approved')`;
  refresh();
}

export async function respondLesson(id: number, decision: "approved" | "rejected" | "proposed", note: string, newDate?: string, newHour?: number): Promise<{ error?: string }> {
  const u = await getUser();
  if (!u || u.role !== "teacher") return { error: "אין הרשאה." };
  const cur = await sql`select student_id, subject from lesson_requests where id = ${id} and teacher = ${u.name}`;
  if (!cur[0]) return { error: "הבקשה לא נמצאה." };
  if (decision === "proposed") {
    if (!newDate || !isDate(newDate) || newHour === undefined) return { error: "בחרו מועד חלופי." };
    if (!(await getFreeHours(u.name, newDate)).includes(newHour)) return { error: "המועד החלופי תפוס." };
    await sql`update lesson_requests set status = 'proposed', lesson_date = ${newDate}, hour = ${newHour}, teacher_note = ${clip(note, 300)} where id = ${id}`;
  } else {
    await sql`update lesson_requests set status = ${decision}, teacher_note = ${clip(note, 300)} where id = ${id}`;
  }
  const title = { approved: "השיעור הפרטני אושר", rejected: "בקשת השיעור נדחתה", proposed: "המורה הציע/ה מועד חלופי" }[decision];
  await notify(Number(cur[0].student_id), { kind: "lesson", title, body: `${u.name} · ${cur[0].subject}${note ? " · " + clip(note, 80) : ""}`, link: "/student/lessons", important: true });
  await audit(u.id, "lesson." + decision, String(id));
  refresh();
  return {};
}

// Student answers a proposed alternative.
export async function answerProposal(id: number, accept: boolean) {
  const u = await getUser(); if (!u) return;
  const r = await sql`update lesson_requests set status = ${accept ? "approved" : "rejected"} where id = ${id} and student_id = ${u.id} and status = 'proposed' returning teacher`;
  const tid = r[0] ? await teacherUserId(r[0].teacher) : null;
  if (tid) await notify(tid, { kind: "lesson", title: accept ? `${u.name} אישר/ה את המועד החלופי` : `${u.name} דחה/תה את המועד החלופי`, link: "/teacher/lessons" });
  refresh();
}
