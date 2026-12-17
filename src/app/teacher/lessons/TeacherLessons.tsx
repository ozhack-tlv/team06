"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, X, CalendarClock } from "lucide-react";
import { getFreeHours, respondLesson } from "@/lib/hafsaka/actions";
import { addD, DN, dmy, dow, gl, gradeOf, HE, HT, numOf } from "@/lib/ozpro/logic";
import { Empty, StatusBadge } from "@/components/hafsaka/ui";

export type TLesson = { id: number; student: string; cls: string; subject: string; topic: string; minutes: number; date: string; hour: number; status: string; note: string };

export function TeacherLessons({ items, today }: { items: TLesson[]; today: string }) {
  const router = useRouter();
  const [open, setOpen] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [date, setDate] = useState(addD(today, 2));
  const [hours, setHours] = useState<number[]>([]);
  const [hour, setHour] = useState<number | null>(null);
  const [err, setErr] = useState("");
  const [, start] = useTransition();

  const send = (id: number, d: "approved" | "rejected" | "proposed") => start(async () => {
    const r = await respondLesson(id, d, note, d === "proposed" ? date : undefined, d === "proposed" ? hour ?? undefined : undefined);
    if (r.error) setErr(r.error); else { setErr(""); setOpen(null); setNote(""); router.refresh(); }
  });
  const pickDate = (d: string) => { setDate(d); setHour(null); setHours([]); };
  const pending = items.filter((i) => i.status === "pending"), rest = items.filter((i) => i.status !== "pending");
  const upcoming = items.filter((i) => i.status === "approved" && i.date >= today);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
      <div className="space-y-6">
        <section className="card rise p-6">
          <h2 className="mb-4 text-xl font-black">ממתינות לתשובה ({pending.length})</h2>
          {!pending.length ? <Empty title="אין בקשות חדשות" /> : pending.map((l) => (
            <div key={l.id} className="mb-3 rounded-2xl border border-line p-4">
              <div className="flex justify-between gap-2"><div><b>{l.student}</b> <span className="badge badge-mist">{gl(gradeOf(l.cls))}{numOf(l.cls)}</span><div className="font-semibold">{l.subject}{l.topic ? ` · ${l.topic}` : ""}</div><div className="text-sm text-mist">{DN[dow(l.date)]} {dmy(l.date)} · {HT[l.hour]}–{HE[l.hour]} · {l.minutes} דק׳</div></div><StatusBadge s={l.status} /></div>
              {open === l.id ? (
                <div className="mt-3 space-y-2">
                  <textarea className="field" rows={2} placeholder="הודעה לתלמיד (לא חובה)" value={note} onChange={(e) => setNote(e.target.value)} />
                  <div className="flex flex-wrap items-center gap-2"><input type="date" className="field !w-auto" min={addD(today, 1)} value={date} onChange={(e) => pickDate(e.target.value)} />
                    <HourPicker date={date} hour={hour} setHour={setHour} hours={hours} setHours={setHours} /></div>
                  <div className="flex flex-wrap gap-2"><button className="btn-primary !py-1.5 text-sm" onClick={() => send(l.id, "approved")}><Check className="size-4" />אישור</button><button className="btn-ghost !py-1.5 text-sm" onClick={() => send(l.id, "rejected")}><X className="size-4" />דחייה</button><button className="btn-primary btn-lilac !py-1.5 text-sm" disabled={hour === null} onClick={() => send(l.id, "proposed")}><CalendarClock className="size-4" />הצעת מועד חלופי</button></div>
                  {err && <div role="alert" className="rounded-xl bg-coral-soft px-3 py-2 text-sm font-bold text-[#b13c2c]">{err}</div>}
                </div>
              ) : <button className="btn-ghost mt-3 !py-1.5 text-sm" onClick={() => { setOpen(l.id); setErr(""); }}>מענה לבקשה</button>}
            </div>
          ))}
        </section>
        <section className="card rise rise-1 p-6">
          <h2 className="mb-4 text-xl font-black">היסטוריה</h2>
          {!rest.length ? <Empty title="עדיין אין היסטוריה" /> : rest.map((l) => <div key={l.id} className="flex items-center justify-between gap-2 border-t border-line py-2.5 first:border-0"><div><b>{l.student}</b> · {l.subject}<div className="text-sm text-mist">{dmy(l.date)} · {HT[l.hour]}</div></div><StatusBadge s={l.status} /></div>)}
        </section>
      </div>
      <section className="card rise rise-2 h-fit p-6">
        <h2 className="mb-4 text-xl font-black">לוח השיעורים הקרובים</h2>
        {!upcoming.length ? <Empty title="אין שיעורים מאושרים" /> : upcoming.map((l) => <div key={l.id} className="mb-2 flex items-center gap-3 rounded-2xl bg-lime-soft p-3"><span className="grid size-11 place-items-center rounded-xl bg-lime text-xs font-black">{dmy(l.date)}</span><div><b>{l.student}</b><div className="text-sm">{l.subject} · {HT[l.hour]}</div></div></div>)}
      </section>
    </div>
  );
}

// Free hours of the signed-in teacher (the server uses the session to know who that is).
function HourPicker({ date, hour, setHour, hours, setHours }: { date: string; hour: number | null; setHour: (h: number) => void; hours: number[]; setHours: (h: number[]) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button type="button" className="btn-ghost !py-1 text-xs" onClick={async () => setHours(await getFreeHours("", date))}>הצגת שעות פנויות</button>
      {hours.map((h) => <button key={h} type="button" onClick={() => setHour(h)} className={"rounded-xl border-2 px-2 py-1 text-xs font-bold " + (hour === h ? "border-navy bg-navy text-white" : "border-line bg-white")}>{HT[h]}</button>)}
    </div>
  );
}
