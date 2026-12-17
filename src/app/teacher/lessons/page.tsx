import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { israelNow } from "@/lib/hafsaka/format";
import { PageTitle } from "@/components/hafsaka/ui";
import { TeacherLessons, type TLesson } from "./TeacherLessons";

export const metadata = { title: "שיעורים פרטניים · אזור מורים" };

export default async function Page() {
  const u = await requireUser("teacher");
  const rows = await sql`select l.id, s.name as student, s.cls, l.subject, l.topic, l.minutes, to_char(l.lesson_date,'YYYY-MM-DD') as d, l.hour, l.status, l.teacher_note from lesson_requests l join users s on s.id = l.student_id where l.teacher = ${u.name} order by l.lesson_date, l.hour limit 100`;
  const items: TLesson[] = rows.map((r) => ({ id: Number(r.id), student: r.student, cls: r.cls, subject: r.subject, topic: r.topic, minutes: r.minutes, date: r.d, hour: r.hour, status: r.status, note: r.teacher_note }));
  return (<><PageTitle title="שיעורים פרטניים" sub="אישור, דחייה או הצעת מועד חלופי. התלמיד מקבל התראה מיד." /><TeacherLessons items={items} today={israelNow().date} /></>);
}
