"use server";
// Server actions for Moed B: they run on the server, so the database is never reached from the browser.
import { sql } from "@/lib/db";
import type { MoedBStatus } from "./moedb";

const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);
const clip = (s: unknown, max: number) => String(s ?? "").trim().slice(0, max);

export async function createMoedBRequest(input: {
  grade: string; cls: string; studentName: string; examTitle: string; examDate: string; moedbDate: string; reason: string;
}): Promise<{ error?: string }> {
  const r = {
    grade: clip(input.grade, 4), cls: clip(input.cls, 10), studentName: clip(input.studentName, 80),
    examTitle: clip(input.examTitle, 200), examDate: clip(input.examDate, 10), moedbDate: clip(input.moedbDate, 10),
    reason: clip(input.reason, 80),
  };
  if (!r.grade || !r.cls || !r.studentName || !r.examTitle || !r.reason) return { error: "חסרים פרטים בבקשה." };
  if (!isDate(r.examDate) || !isDate(r.moedbDate)) return { error: "תאריך לא תקין." };

  // Don't let the same student ask twice for the same exam.
  const dup = await sql`
    select 1 from moedb_requests
    where cls = ${r.cls} and student_name = ${r.studentName} and exam_title = ${r.examTitle}
      and exam_date = ${r.examDate} and status <> 'rejected'
    limit 1`;
  if (dup.length) return { error: "כבר שלחת בקשה למבחן הזה." };

  await sql`
    insert into moedb_requests (grade, cls, student_name, exam_title, exam_date, moedb_date, reason)
    values (${r.grade}, ${r.cls}, ${r.studentName}, ${r.examTitle}, ${r.examDate}, ${r.moedbDate}, ${r.reason})`;
  return {};
}

// Used by the grade coordinator view (approve / reject).
export async function setMoedBStatus(id: number, status: MoedBStatus): Promise<void> {
  if (!["pending", "approved", "rejected"].includes(status)) return;
  await sql`update moedb_requests set status = ${status} where id = ${id}`;
}
