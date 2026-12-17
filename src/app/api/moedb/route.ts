import { connection } from "next/server";
import { getUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import type { MoedBRequest } from "@/lib/ozpro/moedb";

// GET /api/moedb → the signed-in student's own requests (staff: of a grade via ?grade=).
export async function GET(request: Request) {
  await connection();
  const u = await getUser();
  if (!u) return Response.json({ error: "לא מחובר" }, { status: 401 });
  const grade = u.role === "student" ? u.grade : new URL(request.url).searchParams.get("grade");
  try {
    const rows = await sql`
      select id, grade, cls, student_name, exam_title, to_char(exam_date, 'YYYY-MM-DD') as exam_date,
             to_char(moedb_date, 'YYYY-MM-DD') as moedb_date, reason, status
      from moedb_requests
      where grade = ${grade ?? ""} and (${u.role !== "student"} or student_id = ${u.id})
      order by created_at desc limit 200`;
    const requests: MoedBRequest[] = rows.map((r) => ({ id: Number(r.id), grade: r.grade, cls: r.cls, studentName: r.student_name, examTitle: r.exam_title, examDate: r.exam_date, moedbDate: r.moedb_date, reason: r.reason, status: r.status }));
    return Response.json({ requests });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
