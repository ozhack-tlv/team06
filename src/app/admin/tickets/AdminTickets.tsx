"use client";
import { useState, useTransition } from "react";
import { updateTicket } from "@/app/tickets-actions";
import { Empty } from "@/components/hafsaka/ui";
import { KIND, TSTATUS, type TicketRow } from "@/app/student/tickets/TicketsClient";

export type AdminTicket = TicketRow & { who: string };

function Card({ t }: { t: AdminTicket }) {
  const [note, setNote] = useState(t.note); const [status, setStatus] = useState(t.status);
  const [err, setErr] = useState(""); const [pending, start] = useTransition();
  const save = () => start(async () => { const r = await updateTicket(t.id, status, note); setErr(r.error ?? ""); });
  return (
    <article className="card rise space-y-2 p-4">
      <div className="flex flex-wrap items-center gap-2"><b>{t.title}</b><span className={"badge " + TSTATUS[t.status].cls}>{TSTATUS[t.status].label}</span><span className="badge badge-mist">{KIND[t.kind]}</span></div>
      <p className="text-sm text-mist">{t.who} · {t.place && t.place + " · "}{new Date(t.at).toLocaleDateString("he-IL")}</p>
      {t.body && <p className="text-sm">{t.body}</p>}
      <div className="flex flex-wrap gap-2">
        <select className="field !w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>{Object.entries(TSTATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
        <input className="field min-w-48 flex-1" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} placeholder="תגובה לתלמיד (אופציונלי)" />
        <button className="btn-primary" disabled={pending} onClick={save}>{pending ? "שומר..." : "שמירה"}</button>
      </div>
      {err && <div role="alert" className="text-sm font-bold text-[#b13c2c]">{err}</div>}
    </article>
  );
}

export function AdminTickets({ tickets }: { tickets: AdminTicket[] }) {
  if (!tickets.length) return <Empty title="אין פניות" hint="כשתלמידים ידווחו על תקלות הן יופיעו כאן." />;
  return <div className="max-w-3xl space-y-3">{tickets.map((t) => <Card key={t.id} t={t} />)}</div>;
}
