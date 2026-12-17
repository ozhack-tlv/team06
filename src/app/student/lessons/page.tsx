import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { israelNow } from "@/lib/hafsaka/format";
import { myTeachers, type Profile } from "@/lib/ozpro/logic";
import { PageTitle } from "@/components/hafsaka/ui";
import { LessonsClient, type LessonRow } from "./LessonsClient";

export const metadata = { title: "שיעורים פרטניים · הפסקה" };

export default async function LessonsPage() {
  const u = await requireUser("student");
  const P: Profile = { name: u.name, cls: u.cls!, grade: u.grade!, level: u.level, sel: u.sel };
  const rows = await sql`select id, teacher, subject, topic, minutes, to_char(lesson_date, 'YYYY-MM-DD') as d, hour, status, teacher_note from lesson_requests where student_id = ${u.id} order by lesson_date desc, hour desc limit 50`;
  const lessons: LessonRow[] = rows.map((r) => ({ id: Number(r.id), teacher: r.teacher, subject: r.subject, topic: r.topic, minutes: r.minutes, date: r.d, hour: r.hour, status: r.status, note: r.teacher_note }));
  return (
    <>
      <PageTitle title="שיעורים פרטניים" sub="בחרו מורה, מקצוע ושעה פנויה. השיעור המאושר יופיע בהתראות ובבית." />
      <LessonsClient teachers={myTeachers(P)} lessons={lessons} today={israelNow().date} />
    </>
  );
}
