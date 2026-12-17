"use client";
import { useState, useTransition } from "react";
import { Check, X } from "lucide-react";
import { setMoedBStatus } from "@/lib/ozpro/moedb-actions";
import { Empty } from "@/components/hafsaka/ui";

export type PendingMoedb = { id: number; student: string; cls: string; exam: string; date: string; reason: string };

// Moed B requests waiting for the grade coordinator (any teacher with this role can approve in the demo).
export function MoedbInbox({ items }: { items: PendingMoedb[] }) {
  const [list, setList] = useState(items);
  const [, start] = useTransition();
  const decide = (id: number, s: "approved" | "rejected") => { setList((l) => l.filter((x) => x.id !== id)); start(() => setMoedBStatus(id, s)); };
  return (
    <section className="card rise rise-4 p-6">
      <h2 className="mb-1 text-xl font-black">בקשות מועד ב׳ לאישור</h2>
      <p className="mb-4 text-sm text-mist">אישור בלחיצה אחת. התלמיד/ה מקבלים התראה.</p>
      {!list.length ? <Empty title="אין בקשות ממתינות" /> : list.map((r) => (
        <div key={r.id} className="flex flex-wrap items-center gap-3 border-t border-line py-3 first:border-0">
          <div className="min-w-0 flex-1"><b>{r.student}</b> <span className="badge badge-mist">{r.cls}</span><div className="text-sm text-mist">{r.exam} · מבוקש {r.date} · {r.reason}</div></div>
          <button className="btn-primary !py-1.5 text-sm" onClick={() => decide(r.id, "approved")}><Check className="size-4" />אישור</button>
          <button className="btn-ghost !py-1.5 text-sm" onClick={() => decide(r.id, "rejected")}><X className="size-4" />דחייה</button>
        </div>
      ))}
    </section>
  );
}
