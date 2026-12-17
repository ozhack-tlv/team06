import { connection } from "next/server";
import { sql } from "@/lib/db";
import type { TeacherMsg } from "@/lib/ozpro/teacher-messages";

// GET /api/teacher-messages?cls=יא1&student=<name> → all messages this student sent (oldest first).
export async function GET(request: Request) {
  await connection(); // always read fresh data from the database
  const params = new URL(request.url).searchParams;
  const cls = params.get("cls") ?? "", student = params.get("student") ?? "";
  try {
    const rows = await sql`
      select id, teacher, kind, body, to_char(sent_on, 'YYYY-MM-DD') as sent_on
      from teacher_messages
      where cls = ${cls} and student_name = ${student}
      order by created_at, id
      limit 500`;
    const messages: TeacherMsg[] = rows.map((r) => ({
      id: Number(r.id), teacher: r.teacher, kind: r.kind, body: r.body, date: r.sent_on,
    }));
    return Response.json({ messages });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
