"use client";
import { useState, useTransition } from "react";
import { Send } from "lucide-react";
import { broadcast } from "../actions";

export function BroadcastForm() {
  const [title, setTitle] = useState(""); const [body, setBody] = useState(""); const [aud, setAud] = useState("all");
  const [res, setRes] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const send = () => start(async () => {
    const r = await broadcast({ title, body, audience: aud });
    if (r.error) setRes({ ok: false, text: r.error }); else { setRes({ ok: true, text: `ההודעה נשלחה ל-${r.count} משתמשים.` }); setTitle(""); setBody(""); }
  });
  return (
    <section className="card rise max-w-xl space-y-3 p-6">
      <label className="block"><span className="mb-1 block text-sm font-semibold">למי</span><select className="field" value={aud} onChange={(e) => setAud(e.target.value)}><option value="all">כולם</option><option value="students">כל התלמידים</option><option value="teachers">כל המורים</option>{["ז", "ח", "ט", "י", "יא", "יב"].map((g) => <option key={g} value={`grade:${g}`}>תלמידי שכבה {g}׳</option>)}</select></label>
      <label className="block"><span className="mb-1 block text-sm font-semibold">כותרת</span><input className="field" maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="למשל: שינוי במערכת ביום ראשון" /></label>
      <label className="block"><span className="mb-1 block text-sm font-semibold">תוכן</span><textarea className="field" rows={4} maxLength={500} value={body} onChange={(e) => setBody(e.target.value)} /></label>
      <button className="btn-primary" disabled={pending} onClick={send}><Send className="size-4 -scale-x-100" />{pending ? "שולח..." : "שליחה"}</button>
      {res && <div role="status" className={"pop rounded-2xl px-4 py-3 text-sm font-bold " + (res.ok ? "bg-lime-soft" : "bg-coral-soft text-[#b13c2c]")}>{res.text}</div>}
    </section>
  );
}
