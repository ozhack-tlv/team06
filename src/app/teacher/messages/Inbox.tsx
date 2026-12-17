"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { markThreadRead, replyToStudent } from "@/lib/ozpro/teacher-messages-actions";
import { gl, gradeOf, numOf } from "@/lib/ozpro/logic";
import { Empty } from "@/components/hafsaka/ui";

export type Thread = { studentId: number; name: string; cls: string; unread: number; messages: { id: number; fromTeacher: boolean; kind: string; body: string; at: string }[] };

export function Inbox({ threads }: { threads: Thread[] }) {
  const router = useRouter();
  const [sel, setSel] = useState<number | null>(threads[0]?.studentId ?? null);
  const [q, setQ] = useState("");
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const cur = threads.find((t) => t.studentId === sel);
  const list = threads.filter((t) => t.name.includes(q.trim()) || t.messages.some((m) => q.trim() && m.body.includes(q.trim())));
  const open = (t: Thread) => { setSel(t.studentId); if (t.unread) start(async () => { await markThreadRead(t.studentId); router.refresh(); }); };
  const send = () => { if (!cur || !text.trim()) return; start(async () => { const r = await replyToStudent(cur.studentId, text); if (r.error) setErr(r.error); else { setText(""); setErr(""); router.refresh(); } }); };

  if (!threads.length) return <Empty title="אין עדיין הודעות" hint="כשתלמיד יכתוב לך, השיחה תופיע כאן" />;
  return (
    <div className="card rise grid min-h-[480px] overflow-hidden md:grid-cols-[280px_1fr]">
      <aside className="border-line bg-cream/60 p-3 md:border-e">
        <input className="field mb-3 !py-2 text-sm" placeholder="חיפוש שיחות..." value={q} onChange={(e) => setQ(e.target.value)} />
        <ul className="space-y-1">{list.map((t) => (
          <li key={t.studentId}><button onClick={() => open(t)} className={"flex w-full items-center gap-3 rounded-2xl p-2.5 text-start transition " + (t.studentId === sel ? "bg-lilac-soft" : "hover:bg-white")}>
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-lilac font-black">{t.name[0]}</span>
            <span className="min-w-0 flex-1"><b className="block truncate">{t.name}</b><span className="block truncate text-xs text-mist">{gl(gradeOf(t.cls))}{numOf(t.cls)} · {t.messages[t.messages.length - 1].body}</span></span>
            {t.unread > 0 && <span className="grid min-w-5 place-items-center rounded-full bg-coral px-1.5 text-[11px] font-black">{t.unread}</span>}
          </button></li>))}
        </ul>
      </aside>
      <section className="flex flex-col p-4">
        {cur && <>
          <div className="mb-3 border-b border-line pb-3 font-black">{cur.name} <span className="badge badge-mist">{gl(gradeOf(cur.cls))}{numOf(cur.cls)}</span></div>
          <div className="flex-1 space-y-2 overflow-y-auto">{cur.messages.map((m) => (
            <div key={m.id} className={"flex " + (m.fromTeacher ? "justify-start" : "justify-end")}>
              <div className={"max-w-[80%] rounded-3xl px-4 py-2.5 " + (m.fromTeacher ? "rounded-es-md bg-navy text-white" : "rounded-ee-md bg-lilac-soft")}>
                {m.kind === "lesson" && <b className="block text-xs">בקשת שיעור פרטני</b>}<span className="whitespace-pre-wrap">{m.body}</span><div className="mt-1 text-[11px] opacity-60">{m.at}</div>
              </div></div>))}
          </div>
          {err && <div role="alert" className="mt-2 rounded-xl bg-coral-soft px-3 py-2 text-sm font-bold text-[#b13c2c]">{err}</div>}
          <div className="mt-3 flex gap-2"><input className="field" value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="כתבו תשובה..." /><button className="btn-primary" disabled={pending} onClick={send} aria-label="שליחה"><Send className="size-4 -scale-x-100" /></button></div>
        </>}
      </section>
    </div>
  );
}
