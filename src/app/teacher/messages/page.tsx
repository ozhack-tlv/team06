import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { PageTitle } from "@/components/hafsaka/ui";
import { Inbox, type Thread } from "./Inbox";

export const metadata = { title: "הודעות · אזור מורים" };

export default async function Page() {
  const u = await requireUser("teacher");
  const rows = await sql`select m.id, m.student_id, m.student_name, m.cls, m.kind, m.from_teacher, m.body, (m.read_at is null and not m.from_teacher) as unread, to_char(m.created_at at time zone 'Asia/Jerusalem','DD.MM HH24:MI') as at from teacher_messages m where m.teacher = ${u.name} and m.student_id is not null order by m.created_at, m.id limit 1000`;
  const map = new Map<number, Thread>();
  for (const r of rows) {
    const id = Number(r.student_id);
    const t: Thread = map.get(id) ?? { studentId: id, name: r.student_name, cls: r.cls, unread: 0, messages: [] };
    t.messages.push({ id: Number(r.id), fromTeacher: r.from_teacher, kind: r.kind, body: r.body, at: r.at });
    if (r.unread) t.unread++;
    map.set(id, t);
  }
  const threads = [...map.values()].sort((a, b) => b.messages[b.messages.length - 1].id - a.messages[a.messages.length - 1].id);
  return (<><PageTitle title="הודעות מתלמידים" sub="שיחות אישיות, לפי תלמיד" /><Inbox threads={threads} /></>);
}
