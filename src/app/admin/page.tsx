import { CalendarClock, GraduationCap, Inbox, NotebookPen, School, Users } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { greeting, timeAgo } from "@/lib/hafsaka/format";
import { Empty, PageTitle } from "@/components/hafsaka/ui";

export const metadata = { title: "סקירה · הנהלה" };

export default async function AdminHome() {
  const u = await requireUser("admin");
  const [c, byGrade, log] = await Promise.all([
    sql`select
      (select count(*)::int from users where role='student') as students,
      (select count(*)::int from users where role='teacher') as teachers,
      (select count(*)::int from lesson_requests where status='pending') as lessons_pending,
      (select count(*)::int from lesson_requests where status='approved') as lessons_ok,
      (select count(*)::int from moedb_requests where status='pending') as mb_pending,
      (select count(*)::int from lf_items where status='open') as lf_open,
      (select count(*)::int from teacher_messages) as msgs`,
    sql`select grade, count(*)::int as n from users where role='student' group by grade order by n desc`,
    sql`select a.action, a.detail, a.created_at, coalesce(u.name,'מערכת') as who from audit_log a left join users u on u.id = a.user_id order by a.id desc limit 8`,
  ]);
  const k = c[0], max = Math.max(1, ...byGrade.map((g) => g.n));
  const stats = [
    ["תלמידים פעילים", k.students, GraduationCap, "bg-lilac-soft"], ["מורים פעילים", k.teachers, School, "bg-lime-soft"],
    ["שיעורים פרטניים ממתינים", k.lessons_pending, CalendarClock, "bg-coral-soft"], ["שיעורים מאושרים", k.lessons_ok, CalendarClock, "bg-lime-soft"],
    ["בקשות מועד ב׳ ממתינות", k.mb_pending, NotebookPen, "bg-coral-soft"], ["אבידות פתוחות", k.lf_open, Inbox, "bg-lilac-soft"],
  ] as const;
  return (
    <>
      <PageTitle title={`${greeting()}, ${u.name}`} sub="תמונת מצב של המערכת" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map(([l, n, Icon, bg], i) => <div key={l} style={{ animationDelay: `${i * 50}ms` }} className="rise card card-hover p-5"><span className={"grid size-11 place-items-center rounded-2xl " + bg}><Icon className="size-5" /></span><div className="mt-3 text-4xl font-black">{n}</div><div className="text-sm text-mist">{l}</div></div>)}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card rise rise-2 p-6"><h2 className="mb-4 flex items-center gap-2 text-xl font-black"><Users className="size-5 text-lilac" />תלמידים לפי שכבה</h2>
          {!byGrade.length ? <Empty title="עדיין אין תלמידים רשומים" /> : byGrade.map((g) => <div key={g.grade} className="mb-3"><div className="mb-1 flex justify-between text-sm font-bold"><span>שכבה {g.grade}׳</span><span>{g.n}</span></div><div className="h-3 overflow-hidden rounded-full bg-cream-2"><div className="h-full rounded-full bg-lilac transition-all" style={{ width: `${(g.n / max) * 100}%` }} /></div></div>)}
        </section>
        <section className="card rise rise-3 p-6"><h2 className="mb-4 text-xl font-black">פעולות אחרונות (יומן)</h2>
          {!log.length ? <Empty title="אין פעולות" /> : log.map((l, i) => <div key={i} className="flex items-center justify-between gap-2 border-t border-line py-2 text-sm first:border-0"><span><b>{l.who}</b> · <span className="text-mist">{l.action}</span></span><span className="text-xs text-mist">{timeAgo(l.created_at)}</span></div>)}
        </section>
      </div>
    </>
  );
}
