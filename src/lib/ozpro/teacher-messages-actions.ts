"use server";
// Server action: saves a student's message (or private lesson request) to a teacher.
import { sql } from "@/lib/db";

const clip = (s: unknown, max: number) => String(s ?? "").trim().slice(0, max);

export async function sendTeacherMessage(input: {
  cls: string; studentName: string; teacher: string; kind: "msg" | "lesson"; body: string; date: string;
}): Promise<{ error?: string }> {
  const cls = clip(input.cls, 10), studentName = clip(input.studentName, 80), teacher = clip(input.teacher, 80);
  const body = clip(input.body, 1000), date = clip(input.date, 10);
  const kind = input.kind === "lesson" ? "lesson" : "msg";
  if (!cls || !studentName || !teacher || !body) return { error: "ההודעה ריקה." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "תאריך לא תקין." };

  await sql`
    insert into teacher_messages (cls, student_name, teacher, kind, body, sent_on)
    values (${cls}, ${studentName}, ${teacher}, ${kind}, ${body}, ${date})`;
  return {};
}
