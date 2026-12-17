"use client";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarPlus, Check, Loader2, X } from "lucide-react";
import { answerProposal, cancelLesson, getFreeHours, requestLesson } from "@/lib/hafsaka/actions";
import { addD, DN, dmy, dow, HE, HT } from "@/lib/ozpro/logic";
import { Empty, StatusBadge } from "@/components/hafsaka/ui";

export type LessonRow = { id: number; teacher: string; subject: string; topic: string; minutes: number; date: string; hour: number; status: string; note: string };
type T = { teacher: string; subjects: string[] };

export function LessonsClient({ teachers, lessons, today }: { teachers: T[]; lessons: LessonRow[]; today: string }) {
  const router = useRouter();
  const [teacher, setTeacher] = useState(teachers[0]?.teacher ?? "");
  const subjects = teachers.find((t) => t.teacher === teacher)?.subjects ?? [];
  const [subject, setSubject] = useState(subjects[0] ?? "");
  const [topic, setTopic] = useState("");
  const [minutes, setMinutes] = useState(45);
  const [date, setDate] = useState(() => { let d = addD(today, 1); while (dow(d) > 4) d = addD(d, 1); return d; });
  const [hours, setHours] = useState<number[] | null>(null);
  const [hour, setHour] = useState<number | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  // Load the free hours of the chosen teacher on the chosen date.
  useEffect(() => {
    let stale = false;
    getFreeHours(teacher, date).then((h) => { if (!stale) { setHours(h); setHour(null); } });
    return () => { stale = true; };
  }, [teacher, date, lessons.length]);

  function submit() {
    if (hour === null) { setMsg({ ok: false, text: "בחרו שעה פנויה." }); return; }
    start(async () => {
      const r = await requestLesson({ teacher, subject, topic, minutes, date, hour });
      if (r.error) setMsg({ ok: false, text: r.error }); else { setMsg({ ok: true, text: "הבקשה נשלחה למורה. תקבלו התראה כשיהיה מענה." }); setTopic(""); router.refresh(); }
    });
  }
  const act = (f: () => Promise<unknown>) => start(async () => { await f(); router.refresh(); });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <section className="card rise p-6">
        <h2 className="mb-4 flex items-center gap-2 text-xl font-black"><CalendarPlus className="size-5 text-lilac" />בקשה חדשה</h2>
        {!teachers.length ? <Empty title="לא נמצאו מורים" hint="בחרו מקצועות בלוח שלי" /> : (
          <div className="space-y-3">
            <label className="block"><span className="mb-1 block text-sm font-semibold">מורה</span>
              <select className="field" value={teacher} onChange={(e) => { setTeacher(e.target.value); setSubject(teachers.find((t) => t.teacher === e.target.value)?.subjects[0] ?? ""); }}>{teachers.map((t) => <option key={t.teacher}>{t.teacher}</option>)}</select></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block"><span className="mb-1 block text-sm font-semibold">מקצוע</span><select className="field" value={subject} onChange={(e) => setSubject(e.target.value)}>{subjects.map((s) => <option key={s}>{s}</option>)}</select></label>
              <label className="block"><span className="mb-1 block text-sm font-semibold">משך</span><select className="field" value={minutes} onChange={(e) => setMinutes(+e.target.value)}><option value={30}>30 דקות</option><option value={45}>45 דקות</option><option value={90}>90 דקות</option></select></label>
            </div>
            <label className="block"><span className="mb-1 block text-sm font-semibold">נושא</span><input className="field" value={topic} onChange={(e) => setTopic(e.target.value)} maxLength={120} placeholder="למשל: אחוזים ויחס" /></label>
            <label className="block"><span className="mb-1 block text-sm font-semibold">תאריך</span><input type="date" className="field" min={addD(today, 1)} value={date} onChange={(e) => setDate(e.target.value)} /></label>
            <div>
              <span className="mb-1.5 block text-sm font-semibold">שעות פנויות · {DN[dow(date)]} {dmy(date)}</span>
              {hours === null ? <div className="skeleton h-12" /> : !hours.length ? <p className="rounded-2xl bg-coral-soft px-4 py-3 text-sm font-semibold text-[#b13c2c]">אין שעות פנויות ביום הזה. נסו תאריך אחר.</p> : (
                <div className="flex flex-wrap gap-2">{hours.map((h) => <button key={h} onClick={() => setHour(h)} aria-pressed={hour === h} className={"rounded-2xl border-2 px-3 py-1.5 text-sm font-bold transition " + (hour === h ? "border-navy bg-navy text-white" : "border-line bg-white hover:border-lilac")}>{HT[h]}–{HE[h]}</button>)}</div>
              )}
            </div>
            <button className="btn-primary w-full" disabled={pending || !subject} onClick={submit}>{pending ? <Loader2 className="size-4 animate-spin" /> : "שליחת בקשה"}</button>
            {msg && <div role="status" className={"pop rounded-2xl px-4 py-3 text-sm font-bold " + (msg.ok ? "bg-lime-soft" : "bg-coral-soft text-[#b13c2c]")}>{msg.text}</div>}
          </div>
        )}
      </section>

      <section className="card rise rise-2 p-6">
        <h2 className="mb-4 text-xl font-black">הבקשות שלי</h2>
        {!lessons.length ? <Empty title="עוד לא ביקשתם שיעור" hint="הבקשה הראשונה שלכם תופיע כאן" /> : (
          <ul className="space-y-3">
            {lessons.map((l) => (
              <li key={l.id} className="rounded-2xl border border-line p-4">
                <div className="flex items-start justify-between gap-2"><div><div className="font-black">{l.subject}{l.topic ? ` · ${l.topic}` : ""}</div><div className="text-sm text-mist">{l.teacher} · {DN[dow(l.date)]} {dmy(l.date)} · {HT[l.hour]} · {l.minutes} דק׳</div></div><StatusBadge s={l.status} /></div>
                {l.note && <p className="mt-2 rounded-xl bg-cream px-3 py-2 text-sm"><b>הודעת המורה:</b> {l.note}</p>}
                {l.status === "proposed" && <div className="mt-3 flex gap-2"><button className="btn-primary !py-1.5 text-sm" onClick={() => act(() => answerProposal(l.id, true))}><Check className="size-4" />מאשר/ת את המועד</button><button className="btn-ghost !py-1.5 text-sm" onClick={() => act(() => answerProposal(l.id, false))}>לא מתאים</button></div>}
                {(l.status === "pending" || l.status === "approved") && l.date >= today && <button className="mt-3 flex items-center gap-1 text-sm font-bold text-[#b13c2c] hover:underline" onClick={() => act(() => cancelLesson(l.id))}><X className="size-4" />ביטול הבקשה</button>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
