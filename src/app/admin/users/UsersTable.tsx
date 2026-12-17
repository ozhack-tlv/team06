"use client";
import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { removeUser } from "../actions";
import { gl, gradeOf, numOf } from "@/lib/ozpro/logic";

export type Row = { id: number; role: string; name: string; cls: string | null; seen: string };
const ROLE = { student: ["תלמיד/ה", "badge-lilac"], teacher: ["מורה", "badge-lime"], admin: ["הנהלה", "badge-navy"] } as const;

export function UsersTable({ rows }: { rows: Row[] }) {
  const [list, setList] = useState(rows);
  const [role, setRole] = useState("all");
  const [q, setQ] = useState("");
  const [, start] = useTransition();
  const shown = list.filter((r) => (role === "all" || r.role === role) && r.name.includes(q.trim()));
  const del = (r: Row) => { if (!confirm(`להסיר את ${r.name}?`)) return; setList((l) => l.filter((x) => x.id !== r.id)); start(() => removeUser(r.id)); };
  return (
    <div className="card rise overflow-hidden">
      <div className="flex flex-wrap gap-2 border-b border-line p-4">
        <input className="field !w-56 !py-2" placeholder="חיפוש לפי שם" value={q} onChange={(e) => setQ(e.target.value)} />
        {[["all", "הכול"], ["student", "תלמידים"], ["teacher", "מורים"], ["admin", "הנהלה"]].map(([k, l]) => <button key={k} onClick={() => setRole(k)} className={"rounded-full px-4 py-1.5 text-sm font-bold " + (role === k ? "bg-navy text-white" : "bg-cream-2")}>{l}</button>)}
      </div>
      <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-cream text-start text-mist"><tr><th className="p-3 text-start">שם</th><th className="p-3 text-start">תפקיד</th><th className="p-3 text-start">כיתה</th><th className="p-3 text-start">כניסה אחרונה</th><th /></tr></thead>
        <tbody>{shown.map((r) => (
          <tr key={r.id} className="border-t border-line"><td className="p-3 font-bold">{r.name}</td><td className="p-3"><span className={"badge " + ROLE[r.role as keyof typeof ROLE][1]}>{ROLE[r.role as keyof typeof ROLE][0]}</span></td><td className="p-3">{r.cls ? `${gl(gradeOf(r.cls))}${numOf(r.cls)}` : "—"}</td><td className="p-3 text-mist">{r.seen}</td>
            <td className="p-3 text-end">{r.role !== "admin" && <button aria-label={`הסרת ${r.name}`} className="rounded-xl p-2 text-[#b13c2c] transition hover:bg-coral-soft" onClick={() => del(r)}><Trash2 className="size-4" /></button>}</td></tr>))}
        </tbody></table>{!shown.length && <p className="p-8 text-center text-mist">לא נמצאו משתמשים</p>}</div>
    </div>
  );
}
