"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Bell, BookmarkCheck, Bookmark, CalendarClock, CheckCheck, Megaphone, MessageSquare, NotebookPen, Star } from "lucide-react";
import { markAllRead, markRead, toggleSaved } from "@/lib/hafsaka/actions";
import { Empty } from "@/components/hafsaka/ui";

export type Note = { id: number; kind: string; title: string; body: string; link: string | null; important: boolean; saved: boolean; read: boolean; at: string };
const KIND = { message: ["הודעות", MessageSquare], lesson: ["שיעורים", CalendarClock], moedb: ["מבחנים", NotebookPen], admin: ["הנהלה", Megaphone], system: ["מערכת", Bell] } as const;
const FILTERS = [["all", "הכול"], ["unread", "שלא נקראו"], ["important", "חשובות"], ["saved", "שמורות"]] as const;

export function NotificationList({ initial }: { initial: Note[] }) {
  const [notes, setNotes] = useState(initial);
  const [filter, setFilter] = useState<(typeof FILTERS)[number][0]>("all");
  const [kind, setKind] = useState("all");
  const [, start] = useTransition();
  const patch = (id: number, p: Partial<Note>) => setNotes((ns) => ns.map((n) => (n.id === id ? { ...n, ...p } : n)));

  const shown = notes.filter((n) => (filter === "all" || (filter === "unread" && !n.read) || (filter === "important" && n.important) || (filter === "saved" && n.saved)) && (kind === "all" || n.kind === kind));
  const unread = notes.filter((n) => !n.read).length;

  return (
    <div className="space-y-4">
      <div className="rise flex flex-wrap items-center gap-2">
        {FILTERS.map(([k, l]) => <button key={k} onClick={() => setFilter(k)} className={"rounded-full px-4 py-1.5 text-sm font-bold transition " + (filter === k ? "bg-navy text-white" : "bg-white hover:bg-cream-2")}>{l}{k === "unread" && unread ? ` (${unread})` : ""}</button>)}
        <select aria-label="סוג התראה" className="field !w-auto !rounded-full !py-1.5 text-sm" value={kind} onChange={(e) => setKind(e.target.value)}>
          <option value="all">כל הסוגים</option>
          {Object.entries(KIND).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <button disabled={!unread} className="btn-ghost ms-auto !py-1.5 text-sm" onClick={() => { setNotes((ns) => ns.map((n) => ({ ...n, read: true }))); start(() => markAllRead()); }}><CheckCheck className="size-4" />סימון הכול כנקרא</button>
      </div>

      {!shown.length ? <Empty title="אין התראות להצגה" hint="כשיהיה משהו חדש, הוא יופיע כאן" /> : (
        <ul className="space-y-2">
          {shown.map((n, i) => {
            const [label, Icon] = KIND[n.kind as keyof typeof KIND] ?? KIND.system;
            return (
              <li key={n.id} style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }} className={"rise card flex items-start gap-3 p-4 " + (n.read ? "" : "!border-lilac !bg-lilac-soft/40")}>
                <span className={"grid size-11 shrink-0 place-items-center rounded-2xl " + (n.important ? "bg-coral-soft text-[#b13c2c]" : "bg-cream-2")}><Icon className="size-5" /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><b>{n.title}</b>{n.important && <span className="badge badge-coral"><Star className="size-3" />חשוב</span>}<span className="badge badge-mist">{label}</span></div>
                  {n.body && <p className="text-sm text-mist">{n.body}</p>}
                  <div className="mt-1 flex items-center gap-3 text-xs text-mist"><span>{n.at}</span>
                    {n.link && <Link href={n.link} onClick={() => { patch(n.id, { read: true }); start(() => markRead(n.id)); }} className="font-bold text-[#4a3fb0] hover:underline">מעבר לעמוד</Link>}
                    {!n.read && <button className="font-bold hover:underline" onClick={() => { patch(n.id, { read: true }); start(() => markRead(n.id)); }}>סימון כנקרא</button>}
                  </div>
                </div>
                <button aria-label={n.saved ? "הסרה מהשמורות" : "שמירה"} className="rounded-xl p-2 text-mist transition hover:bg-cream-2 hover:text-navy" onClick={() => { patch(n.id, { saved: !n.saved }); start(() => toggleSaved(n.id)); }}>
                  {n.saved ? <BookmarkCheck className="size-5 text-lilac" /> : <Bookmark className="size-5" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
