import Link from "next/link";
import { CalendarClock, GraduationCap, Inbox, MessageSquare } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { greeting, gregorianDate, israelNow } from "@/lib/hafsaka/format";
import { teacherClasses, teacherDay } from "@/lib/hafsaka/teacher";
import { DN, dmy, dow, HE, HT, numOf, gl, gradeOf } from "@/lib/ozpro/logic";
import { Empty } from "@/components/hafsaka/ui";
import { MoedbInbox, type PendingMoedb } from "./MoedbInbox";

export const metadata = { title: "בית · אזור מורים" };

export default async function TeacherHome() {
  const u = await requireUser("teacher");
  const { date, minutes } = israelNow();
  const today = teacherDay(u.name, dow(date));
  const classes = teacherClasses(u.name);
  const [reqs, msgs, mb] = await Promise.all([
    sql`select l.id, l.subject, to_char(l.lesson_date,'YYYY-MM-DD') as d, l.hour, s.name from lesson_requests l join users s on s.id = l.student_id where l.teacher = ${u.name} and l.status = 'pending' order by l.lesson_date, l.hour limit 5`,
    sql`select count(*)::int as n from teacher_messages where teacher = ${u.name} and not from_teacher and read_at is null`,
    sql`select id, student_name, cls, exam_title, to_char(moedb_date,'YYYY-MM-DD') as d, reason from moedb_requests where status = 'pending' order by created_at limit 8`,
  ]);
  const mins = (t: string) => +t.slice(0, 2) * 60 + +t.slice(3);
  const pendingMb: PendingMoedb[] = mb.map((r) => ({ id: Number(r.id), student: r.student_name, cls: `${gl(gradeOf(r.cls))}${numOf(r.cls)}`, exam: r.exam_title, date: dmy(r.d), reason: r.reason }));

  return (
    <div className="space-y-6">
      <section className="rise bg-grid-dark relative overflow-hidden rounded-[32px] p-7 text-white sm:p-9">
        <div className="pointer-events-none absolute -top-10 start-1/4 size-52 rounded-full bg-lime/25 blur-3xl" />
        <p className="text-sm font-semibold text-white/60">{gregorianDate()}</p>
        <h1 className="mt-1 text-4xl font-black">{greeting()}, <span className="text-lime">{u.name}</span></h1>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[["שיעורים היום", today.length, CalendarClock, "/teacher"], ["בקשות לשיעור פרטני", reqs.length, GraduationCap, "/teacher/lessons"], ["הודעות חדשות", msgs[0].n, MessageSquare, "/teacher/messages"]].map(([l, n, Icon, href]) => {
            const I = Icon as typeof Inbox;
            return <Link key={l as string} href={href as string} className="rounded-2xl bg-white/10 p-4 transition hover:bg-white/20"><I className="size-5 text-lilac" /><div className="mt-2 text-3xl font-black">{n as number}</div><div className="text-sm text-white/70">{l as string}</div></Link>;
          })}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <section className="card rise rise-1 p-6">
          <h2 className="mb-4 text-xl font-black">מערכת היום</h2>
          {!today.length ? <Empty title="אין שיעורים היום" hint={dow(date) > 4 ? "סוף שבוע" : undefined} /> : today.map((s) => {
            const on = mins(HT[s.hour]) <= minutes && minutes < mins(HE[s.hour]);
            return (
              <div key={s.hour} className={"mb-2 flex items-center gap-4 rounded-2xl border p-3 " + (on ? "border-lilac bg-lilac-soft" : "border-line")}>
                <span className="grid size-11 place-items-center rounded-xl bg-navy font-black text-white">{s.hour}</span>
                <div className="min-w-0 flex-1"><div className="font-black">{s.subject} {on && <span className="badge badge-lime">עכשיו</span>}</div><div className="text-sm text-mist">{s.classes.map((c) => `${gl(gradeOf(c))}${numOf(c)}`).join(", ")}{s.room ? ` · ${s.room.replace(/ כתת אם$/, "")}` : ""}</div></div>
                <span className="text-sm font-bold text-mist">{HT[s.hour]}–{HE[s.hour]}</span>
              </div>
            );
          })}
        </section>

        <div className="space-y-6">
          <section className="card rise rise-2 p-5">
            <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-black">בקשות לשיעור פרטני</h2><Link href="/teacher/lessons" className="text-sm font-bold text-[#4a3fb0]">ניהול</Link></div>
            {!reqs.length ? <p className="text-sm text-mist">אין בקשות ממתינות.</p> : reqs.map((r) => <div key={r.id} className="border-t border-line py-2 first:border-0"><b>{r.name}</b> · {r.subject}<div className="text-sm text-mist">{DN[dow(r.d)]} {dmy(r.d)} · {HT[r.hour]}</div></div>)}
          </section>
          <section className="card rise rise-3 p-5">
            <h2 className="mb-3 text-lg font-black">הכיתות שלי</h2>
            <div className="flex flex-wrap gap-2">{classes.map((c) => <span key={c.cls} title={c.subjects.join(", ")} className="badge badge-lilac !text-sm">{gl(gradeOf(c.cls))}{numOf(c.cls)}</span>)}</div>
          </section>
        </div>
      </div>

      <MoedbInbox items={pendingMb} />
    </div>
  );
}
