"use client";
import { useState, useTransition } from "react";
import { Send } from "lucide-react";
import { createTicket } from "@/app/tickets-actions";
import { Empty } from "@/components/hafsaka/ui";

export type TicketRow = { id: number; kind: string; place: string; title: string; body: string; status: string; note: string; at: string };
export const KIND: Record<string, string> = { fault: "תקלה", secretary: "פנייה למזכירות", other: "אחר" };
export const TSTATUS: Record<string, { label: string; cls: string }> = {
  open: { label: "נפתחה", cls: "badge-coral" }, in_progress: { label: "בטיפול", cls: "badge-lilac" }, done: { label: "טופלה", cls: "badge-lime" },
};

export function TicketsClient({ tickets }: { tickets: TicketRow[] }) {
  const [kind, setKind] = useState("fault"); const [place, setPlace] = useState(""); const [title, setTitle] = useState(""); const [body, setBody] = useState("");
  const [err, setErr] = useState(""); const [pending, start] = useTransition();
  const send = () => start(async () => {
    const r = await createTicket({ kind, place, title, body });
    if (r.error) setErr(r.error); else { setErr(""); setTitle(""); setBody(""); setPlace(""); }
  });
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,26rem)_1fr]">
      <section className="card rise space-y-3 p-6 lg:self-start">
        <h2 className="text-xl font-black">פנייה חדשה</h2>
        <label className="block"><span className="mb-1 block text-sm font-semibold">סוג</span>
          <select className="field" value={kind} onChange={(e) => setKind(e.target.value)}>{Object.entries(KIND).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="block"><span className="mb-1 block text-sm font-semibold">מיקום (אופציונלי)</span><input className="field" maxLength={60} value={place} onChange={(e) => setPlace(e.target.value)} placeholder="למשל: כיתה 204, שירותים קומה 2" /></label>
        <label className="block"><span className="mb-1 block text-sm font-semibold">כותרת</span><input className="field" maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="למשל: המזגן בכיתה לא עובד" /></label>
        <label className="block"><span className="mb-1 block text-sm font-semibold">פירוט</span><textarea className="field" rows={3} maxLength={800} value={body} onChange={(e) => setBody(e.target.value)} /></label>
        <button className="btn-primary" disabled={pending} onClick={send}><Send className="size-4 -scale-x-100" />{pending ? "שולח..." : "שליחת פנייה"}</button>
        {err && <div role="alert" className="pop rounded-2xl bg-coral-soft px-4 py-3 text-sm font-bold text-[#b13c2c]">{err}</div>}
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-black">הפניות שלי</h2>
        {tickets.length === 0 ? <Empty title="עדיין לא שלחת פניות" hint="תקלה בכיתה? משהו שבור? כתבו לנו." /> : tickets.map((t) => (
          <article key={t.id} className="card card-hover rise p-4">
            <div className="flex flex-wrap items-center gap-2"><b>{t.title}</b><span className={"badge " + TSTATUS[t.status].cls}>{TSTATUS[t.status].label}</span><span className="badge badge-mist">{KIND[t.kind]}</span></div>
            <p className="mt-1 text-sm text-mist">{t.place && t.place + " · "}{new Date(t.at).toLocaleDateString("he-IL")}</p>
            {t.body && <p className="mt-2 text-sm">{t.body}</p>}
            {t.note && <p className="mt-2 rounded-2xl bg-lime-soft px-3 py-2 text-sm"><b>תגובת ההנהלה: </b>{t.note}</p>}
          </article>
        ))}
      </section>
    </div>
  );
}
