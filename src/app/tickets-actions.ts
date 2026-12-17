"use server";
import { revalidatePath } from "next/cache";
import { audit, getUser, notify } from "@/lib/auth";
import { sql } from "@/lib/db";

const KINDS = ["fault", "secretary", "other"];
const STATUSES = ["open", "in_progress", "done"];
const STATUS_TEXT: Record<string, string> = { open: "נפתחה", in_progress: "בטיפול", done: "טופלה" };

export async function createTicket(input: { kind: string; place: string; title: string; body: string }): Promise<{ error?: string }> {
  const u = await getUser();
  if (!u || u.role !== "student") return { error: "אין הרשאה." };
  const title = input.title.trim().slice(0, 100), body = input.body.trim().slice(0, 800), place = input.place.trim().slice(0, 60);
  if (!KINDS.includes(input.kind)) return { error: "סוג פנייה לא תקין." };
  if (!title) return { error: "נא לכתוב כותרת קצרה." };
  // Limit spam: at most 10 open tickets per student.
  const open = await sql`select count(*)::int as n from tickets where student_id = ${u.id} and status <> 'done'`;
  if (open[0].n >= 10) return { error: "יש לך כבר 10 פניות פתוחות. כדאי לחכות לטיפול." };
  await sql`insert into tickets (student_id, kind, place, title, body) values (${u.id}, ${input.kind}, ${place}, ${title}, ${body})`;
  await audit(u.id, "ticket.create", title);
  revalidatePath("/", "layout");
  return {};
}

export async function updateTicket(id: number, status: string, note: string): Promise<{ error?: string }> {
  const a = await getUser();
  if (!a || a.role !== "admin") return { error: "אין הרשאה." };
  if (!STATUSES.includes(status)) return { error: "סטטוס לא תקין." };
  const cleanNote = note.trim().slice(0, 500);
  const r = await sql`update tickets set status = ${status}, admin_note = ${cleanNote}, updated_at = now() where id = ${id} returning student_id, title`;
  if (!r[0]) return { error: "הפנייה לא נמצאה." };
  await notify(Number(r[0].student_id), { kind: "ticket", title: `הפנייה "${r[0].title}" ${STATUS_TEXT[status]}`, body: cleanNote, link: "/student/tickets", important: status === "done" });
  await audit(a.id, "ticket.update", `${id} → ${status}`);
  revalidatePath("/", "layout");
  return {};
}
