import { connection } from "next/server";
import { getUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import type { TeacherMsg } from "@/lib/ozpro/teacher-messages";

// GET /api/teacher-messages → the signed-in student's conversations (and marks teacher replies as read when ?read=1).
export async function GET(request: Request) {
  await connection();
  const u = await getUser();
  if (!u || u.role !== "student") return Response.json({ error: "לא מחובר" }, { status: 401 });
  try {
    if (new URL(request.url).searchParams.get("read")) await sql`update teacher_messages set read_at = now() where student_id = ${u.id} and from_teacher and read_at is null`;
    const rows = await sql`
      select id, teacher, kind, from_teacher, body, to_char(sent_on, 'YYYY-MM-DD') as sent_on
      from teacher_messages where student_id = ${u.id} order by created_at, id limit 500`;
    const messages: TeacherMsg[] = rows.map((r) => ({ id: Number(r.id), teacher: r.teacher, kind: r.kind, fromTeacher: r.from_teacher, body: r.body, date: r.sent_on }));
    return Response.json({ messages });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
