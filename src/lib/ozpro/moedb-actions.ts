"use server";
// Moed B server actions. Who is asking comes from the session, never from the browser.
import { audit, getUser, notify } from "@/lib/auth";
import { sql } from "@/lib/db";
import type { MoedBStatus } from "./moedb";

const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);
const clip = (s: unknown, max: number) => String(s ?? "").trim().slice(0, max);

export async function createMoedBRequest(input: { examTitle: string; examDate: string; moedbDate: string; reason: string }): Promise<{ error?: string }> {
  const u = await getUser();
  if (!u || u.role !== "student" || !u.cls || !u.grade) return { error: "יש להתחבר כתלמיד/ה." };
  const r = { examTitle: clip(input.examTitle, 200), examDate: clip(input.examDate, 10), moedbDate: clip(input.moedbDate, 10), reason: clip(input.reason, 80) };
  if (!r.examTitle || !r.reason) return { error: "חסרים פרטים בבקשה." };
  if (!isDate(r.examDate) || !isDate(r.moedbDate)) return { error: "תאריך לא תקין." };
  const dup = await sql`select 1 from moedb_requests where student_id = ${u.id} and exam_title = ${r.examTitle} and exam_date = ${r.examDate} and status <> 'rejected' limit 1`;
  if (dup.length) return { error: "כבר שלחת בקשה למבחן הזה." };
  await sql`
    insert into moedb_requests (student_id, grade, cls, student_name, exam_title, exam_date, moedb_date, reason)
    values (${u.id}, ${u.grade}, ${u.cls}, ${u.name}, ${r.examTitle}, ${r.examDate}, ${r.moedbDate}, ${r.reason})`;
  await notify(u.id, { kind: "moedb", title: "בקשת מועד ב׳ נשלחה", body: r.examTitle + " · ממתינה לאישור רכזת השכבה", link: "/student/ozpro" });
  await audit(u.id, "moedb.create", r.examTitle);
  return {};
}

// Only staff may approve or reject.
export async function setMoedBStatus(id: number, status: MoedBStatus, note = ""): Promise<void> {
  const u = await getUser();
  if (!u || u.role === "student" || !["approved", "rejected", "pending"].includes(status)) return;
  const r = await sql`update moedb_requests set status = ${status}, coordinator_note = ${clip(note, 300)} where id = ${id} returning student_id, exam_title`;
  if (r[0]?.student_id) {
    await notify(Number(r[0].student_id), { kind: "moedb", title: status === "approved" ? "בקשת מועד ב׳ אושרה" : "בקשת מועד ב׳ נדחתה", body: r[0].exam_title, link: "/student/ozpro", important: true });
  }
  await audit(u.id, "moedb." + status, String(id));
}
