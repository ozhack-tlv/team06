import Link from "next/link";
import { ArrowLeft, BellRing, CalendarClock, ClipboardCheck, Clock, DoorOpen, Lightbulb, NotebookPen, Sparkles } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { greeting, gregorianDate, hebrewDate, israelNow, timeAgo } from "@/lib/hafsaka/format";
import { dayPlan, diff, dmy, DN, dow, events, HE, HT, nextSchool, nt, type Profile } from "@/lib/ozpro/logic";
import { Empty } from "@/components/hafsaka/ui";

export const metadata = { title: "בית · הפסקה" };

const mins = (hhmm: string) => +hhmm.slice(0, 2) * 60 + +hhmm.slice(3);

export default async function StudentHome() {
  const u = await requireUser("student");
  const P: Profile = { name: u.name, cls: u.cls!, grade: u.grade!, level: u.level, sel: u.sel };
  const { date, minutes } = israelNow();

  const [notes, lessons, moedb] = await Promise.all([
    sql`select id, title, body, link, important, kind, created_at from notifications where user_id = ${u.id} order by (read_at is null) desc, created_at desc limit 4`,
    sql`select teacher, subject, to_char(lesson_date, 'YYYY-MM-DD') as d, hour, status from lesson_requests where student_id = ${u.id} and status in ('pending','approved','proposed') and lesson_date >= ${date} order by lesson_date, hour limit 5`,
    sql`select count(*)::int as n from moedb_requests where student_id = ${u.id} and status = 'pending'`,
  ]);

  // Today's lessons, the current one and the next one
  const plan = dayPlan(P, date).filter((p) => !p.cancelled && (p.ls.length || p.chs.length));
  const cur = plan.find((p) => mins(HT[p.n]) <= minutes && minutes < mins(HE[p.n]));
  const next = plan.find((p) => mins(HT[p.n]) > minutes);
  const focus = cur ?? next;
  const left = cur ? mins(HE[cur.n]) - minutes : next ? mins(HT[next.n]) - minutes : 0;

  // Upcoming exams (7 days) and recommendations
  const ev = events(P);
  const exams = ev.filter((e) => e.k === "exam" && e.d >= date && diff(date, e.d) <= 7).slice(0, 4);
  const tips: { text: string; href: string }[] = [];
  const first = exams[0];
  if (first) tips.push({ text: `יש לך מבחן בעוד ${diff(date, first.d) || "פחות מיום"}${diff(date, first.d) ? " ימים" : ""}: ${first.t}. כדאי להתחיל לתרגל.`, href: "/student/ozpro" });
  const approved = lessons.find((l) => l.status === "approved");
  if (approved) tips.push({ text: `שיעור פרטני מאושר ב${DN[dow(approved.d)]} ${dmy(approved.d)} עם ${approved.teacher}.`, href: "/student/lessons" });
  if (!lessons.length) tips.push({ text: "מתקשים בנושא? אפשר להזמין שיעור פרטני ממורה.", href: "/student/lessons" });
  const nx = nextSchool(date, ev);

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="rise bg-grid-dark relative overflow-hidden rounded-[32px] p-6 text-white sm:p-9">
        <div className="float pointer-events-none absolute -top-12 start-1/3 size-56 rounded-full bg-lilac/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 end-8 size-64 rounded-full bg-lime/20 blur-3xl" />
        <div className="relative grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold text-white/60">{gregorianDate()} · {hebrewDate()}</p>
            <h1 className="mt-2 text-4xl font-black sm:text-5xl">{greeting()}, <span className="text-lime">{u.name.split(" ")[0]}</span></h1>
            <p className="mt-3 max-w-md text-white/70">
              {plan.length ? `היום יש לך ${plan.length} שיעורים` : dow(date) > 4 ? "סוף שבוע נעים" : "אין שיעורים מוגדרים היום"}
              {exams[0] && diff(date, exams[0].d) <= 1 ? " ומבחן קרוב, בהצלחה!" : "."}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/student/ozpro" className="btn-primary btn-lilac">הלוח שלי <ArrowLeft className="size-4" /></Link>
              <Link href="/student/lessons" className="btn-ghost border-white/20 bg-white/10 text-white hover:bg-white/20">שיעור פרטני</Link>
            </div>
          </div>
          <div className="pop rounded-3xl bg-white p-5 text-navy shadow-2xl">
            {focus ? (
              <>
                <div className="flex items-center justify-between">
                  <span className={"badge " + (cur ? "badge-lime" : "badge-lilac")}>{cur ? "עכשיו" : "השיעור הבא"}</span>
                  <span className="flex items-center gap-1 text-sm font-bold text-mist"><Clock className="size-4" />{HT[focus.n]}–{HE[focus.n]}</span>
                </div>
                <div className="mt-3 text-2xl font-black">{focus.ls[0]?.s ?? "שיעור"}</div>
                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-mist">
                  {focus.ls[0]?.t && <span>{nt(focus.ls[0].t)}</span>}
                  {focus.ls[0]?.r && <span className="flex items-center gap-1"><DoorOpen className="size-4" />{focus.ls[0].r.replace(/ כתת אם$/, "")}</span>}
                </div>
                <div className="mt-4 rounded-2xl bg-lime-soft px-4 py-3 text-sm font-bold">
                  {cur ? `נשארו ${left} דקות עד הצלצול` : `מתחיל בעוד ${left} דקות`}
                </div>
              </>
            ) : (
              <div className="py-6 text-center"><Sparkles className="mx-auto mb-2 size-7 text-lilac" /><b>{plan.length ? "סיימתם להיום" : "אין שיעור כרגע"}</b><p className="text-sm text-mist">יום הלימודים הבא: {DN[dow(nx)]} {dmy(nx)}</p></div>
            )}
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        {/* Timeline */}
        <section className="card rise rise-1 p-6">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-black"><CalendarClock className="size-5 text-lilac" />היום שלי</h2>
          {!plan.length ? <Empty title="אין שיעורים להיום" hint={`הבא: ${DN[dow(nx)]} ${dmy(nx)}`} /> : (
            <ol className="relative space-y-1 before:absolute before:inset-y-3 before:start-[19px] before:w-0.5 before:bg-line">
              {plan.map((p) => {
                const on = p === cur, done = mins(HE[p.n]) <= minutes;
                return (
                  <li key={p.n} className={"relative flex items-start gap-4 rounded-2xl p-2 transition " + (on ? "bg-lilac-soft" : "")}>
                    <span className={"z-10 grid size-10 shrink-0 place-items-center rounded-full border-2 font-black " + (on ? "border-lilac bg-lilac" : done ? "border-lime bg-lime" : "border-line bg-white")}>{p.n}</span>
                    <div className={"min-w-0 flex-1 " + (done ? "opacity-50" : "")}>
                      <div className="font-bold">{p.ls.map((l) => l.s).join(" / ") || "שיעור"} {p.chs.length > 0 && <span className="badge badge-coral">שינוי</span>}</div>
                      <div className="text-sm text-mist">{HT[p.n]}–{HE[p.n]}{p.ls[0]?.t ? ` · ${nt(p.ls[0].t)}` : ""}{p.ls[0]?.r ? ` · ${p.ls[0].r.replace(/ כתת אם$/, "")}` : ""}</div>
                      {p.chs.map((c, i) => <div key={i} className="mt-0.5 text-sm font-semibold text-[#b13c2c]">{c.t}</div>)}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        <div className="space-y-6">
          {/* Recommendations */}
          <section className="rise rise-2 rounded-3xl bg-lime p-5">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-black"><Lightbulb className="size-5" />המלצות בשבילך</h2>
            <ul className="space-y-2">
              {tips.length ? tips.map((t, i) => <li key={i}><Link href={t.href} className="block rounded-2xl bg-white/60 px-4 py-2.5 text-sm font-semibold transition hover:bg-white">{t.text}</Link></li>) : <li className="text-sm">אין המלצות כרגע, יום רגוע.</li>}
            </ul>
          </section>

          {/* Exams */}
          <section className="card rise rise-3 p-5">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-black"><NotebookPen className="size-5 text-coral" />מבחנים בשבוע הקרוב</h2>
            {!exams.length ? <p className="text-sm text-mist">אין מבחנים בשבוע הקרוב.</p> : exams.map((e, i) => (
              <div key={i} className="flex items-center gap-3 border-t border-line py-2.5 first:border-0">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-coral-soft text-center text-xs font-black leading-tight text-[#b13c2c]">{dmy(e.d)}</span>
                <div className="min-w-0 flex-1"><div className="truncate font-bold">{e.t}</div><div className="text-xs text-mist">{DN[dow(e.d)]}{e.h ? " · " + e.h : ""}</div></div>
              </div>
            ))}
          </section>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Notifications */}
        <section className="card rise rise-3 p-5">
          <div className="mb-3 flex items-center justify-between"><h2 className="flex items-center gap-2 text-lg font-black"><BellRing className="size-5 text-lilac" />התראות אחרונות</h2><Link href="/student/notifications" className="text-sm font-bold text-[#4a3fb0]">הכול</Link></div>
          {!notes.length ? <Empty title="אין התראות" /> : notes.map((n) => (
            <Link key={n.id} href={n.link ?? "/student/notifications"} className="flex items-start gap-3 rounded-2xl p-2 transition hover:bg-cream">
              <span className={"mt-1.5 size-2.5 shrink-0 rounded-full " + (n.important ? "bg-coral" : "bg-lilac")} />
              <div className="min-w-0"><div className="truncate font-bold">{n.title}</div><div className="truncate text-sm text-mist">{n.body}</div><div className="text-xs text-mist/80">{timeAgo(n.created_at)}</div></div>
            </Link>
          ))}
        </section>

        {/* Lessons and pending requests */}
        <section className="card rise rise-4 p-5">
          <div className="mb-3 flex items-center justify-between"><h2 className="flex items-center gap-2 text-lg font-black"><ClipboardCheck className="size-5 text-lilac" />שיעורים ובקשות</h2><Link href="/student/lessons" className="text-sm font-bold text-[#4a3fb0]">הכול</Link></div>
          {!lessons.length && !moedb[0].n ? <Empty title="אין בקשות פתוחות" hint="אפשר להזמין שיעור פרטני" /> : (
            <>
              {lessons.map((l, i) => (
                <div key={i} className="flex items-center gap-3 border-t border-line py-2.5 first:border-0">
                  <div className="min-w-0 flex-1"><div className="font-bold">{l.subject} · {l.teacher}</div><div className="text-sm text-mist">{DN[dow(l.d)]} {dmy(l.d)} · שעה {l.hour}</div></div>
                  <span className={"badge " + (l.status === "approved" ? "badge-lime" : "badge-coral")}>{l.status === "approved" ? "אושר" : l.status === "proposed" ? "הוצע מועד" : "ממתין"}</span>
                </div>
              ))}
              {moedb[0].n > 0 && <div className="mt-2 rounded-2xl bg-coral-soft px-4 py-2.5 text-sm font-semibold text-[#b13c2c]">{moedb[0].n} בקשות מועד ב׳ ממתינות לאישור</div>}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
