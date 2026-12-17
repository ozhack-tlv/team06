"use server";
// Student -> teacher messages, and teacher -> student replies. Identity comes from the session.
import { audit, getUser, notify, teacherUserId } from "@/lib/auth";
import { sql } from "@/lib/db";
import { revalidatePath } from "next/cache";

const clip = (s: unknown, max: number) => String(s ?? "").trim().slice(0, max);
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);

export async function sendTeacherMessage(input: { teacher: string; kind: "msg" | "lesson"; body: string; date: string }): Promise<{ error?: string }> {
  const u = await getUser();
  if (!u || u.role !== "student" || !u.cls) return { error: "יש להתחבר כתלמיד/ה." };
  const teacher = clip(input.teacher, 80), body = clip(input.body, 1000), date = clip(input.date, 10);
  const kind = input.kind === "lesson" ? "lesson" : "msg";
  if (!teacher || !body) return { error: "ההודעה ריקה." };
  if (!isDate(date)) return { error: "תאריך לא תקין." };
  await sql`insert into teacher_messages (student_id, cls, student_name, teacher, kind, body, sent_on) values (${u.id}, ${u.cls}, ${u.name}, ${teacher}, ${kind}, ${body}, ${date})`;
  const tid = await teacherUserId(teacher);
  if (tid) await notify(tid, { kind: "message", title: `הודעה חדשה מ${u.name}`, body: body.slice(0, 80), link: "/teacher/messages" });
  return {};
}

export async function replyToStudent(studentId: number, body: string): Promise<{ error?: string }> {
  const u = await getUser();
  if (!u || u.role !== "teacher") return { error: "אין הרשאה." };
  const text = clip(body, 1000);
  if (!text) return { error: "ההודעה ריקה." };
  const s = await sql`select cls, name from users where id = ${studentId} and role = 'student'`;
  if (!s[0]) return { error: "תלמיד לא נמצא." };
  await sql`insert into teacher_messages (student_id, cls, student_name, teacher, kind, from_teacher, body, sent_on) values (${studentId}, ${s[0].cls}, ${s[0].name}, ${u.name}, 'msg', true, ${text}, current_date)`;
  await sql`update teacher_messages set read_at = now() where student_id = ${studentId} and teacher = ${u.name} and not from_teacher and read_at is null`;
  await notify(studentId, { kind: "message", title: `הודעה חדשה מ${u.name}`, body: text.slice(0, 80), link: "/student/ozpro", important: true });
  await audit(u.id, "message.reply", String(studentId));
  revalidatePath("/teacher/messages");
  return {};
}

export async function markThreadRead(studentId: number) {
  const u = await getUser();
  if (!u || u.role !== "teacher") return;
  await sql`update teacher_messages set read_at = now() where student_id = ${studentId} and teacher = ${u.name} and not from_teacher and read_at is null`;
  revalidatePath("/", "layout");
}
