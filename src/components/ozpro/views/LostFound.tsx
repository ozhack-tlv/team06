"use client";
import { useState } from "react";
import { classLabel, dmy, type Ctx } from "@/lib/ozpro/logic";
import { Hd } from "../ui";

export type LfComment = { by: string; date: string; text: string };
export type LfItem = {
  id: number; title: string; desc: string; loc: string; date: string; by: string;
  icon: string; color: string; img: string | null; status: "open" | "claimed"; comments: LfComment[];
};

// 3 example items to start with.
export const LF_SEED: LfItem[] = [
  { id: 3, title: "בקבוק מים שקוף עם מדבקות", desc: "נמצא במגרש הספורט אחרי האימון.", loc: "מגרש הספורט", date: "2026-12-08", by: "עומר, יא2", icon: "bottle", color: "#0891b2", img: null, status: "claimed",
    comments: [{ by: "נויה, יא1", date: "2026-12-09", text: "זה שלי! יש עליו מדבקה של להקה, אפשר לקחת?" }, { by: "עומר, יא2", date: "2026-12-09", text: "כן, בוא/י אליי אחרי השיעור הבא" }] },
  { id: 2, title: "קופסת אוכל ירוקה", desc: "נשכחה בחדר האוכל, יש עליה מדבקת דינוזאור.", loc: "חדר אוכל", date: "2026-12-14", by: "תמר, ז׳3", icon: "box", color: "#16a34a", img: null, status: "open",
    comments: [{ by: "דניאל, ז׳1", date: "2026-12-14", text: "זה לא שלי, אבל ראיתי דומה אצל חברה שלי בכיתה — אשאל אותה" }] },
  { id: 1, title: "צרור מפתחות עם מחזיק כחול", desc: "נמצא ליד הכניסה לבניין A, יום שלישי בבוקר.", loc: "בניין A, קומת קרקע", date: "2026-12-10", by: "לירון, ט׳2", icon: "key", color: "#2563eb", img: null, status: "open", comments: [] },
];

const LF_ICONS: Record<string, React.ReactNode> = {
  key: <svg viewBox="0 0 24 24"><circle cx="8" cy="8" r="4" /><path d="M11 11l9 9M17 17l2-2M20 20l2-2" /></svg>,
  box: <svg viewBox="0 0 24 24"><path d="M3 8l9-5 9 5-9 5-9-5z" /><path d="M3 8v9l9 5 9-5V8" /><path d="M12 13v9" /></svg>,
  bottle: <svg viewBox="0 0 24 24"><path d="M10 3h4v3.5l2 3V21a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9.5l2-3z" /><path d="M9 13h6" /></svg>,
};

function Media({ it, big }: { it: LfItem; big?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element -- user photo as a data URL
  if (it.img) return <img src={it.img} alt={it.title} className={big ? "lfbig" : ""} />;
  return <div className="lfph" style={{ background: it.color }}>{LF_ICONS[it.icon] || LF_ICONS.box}</div>;
}

type Props = Ctx & { items: LfItem[]; setItems: (f: (x: LfItem[]) => LfItem[]) => void };

export function LostFound({ P, today, items, setItems }: Props) {
  const [selId, setSelId] = useState<number | null>(null);
  const [form, setForm] = useState(false);
  const [title, setTitle] = useState("");
  const [loc, setLoc] = useState("");
  const [desc, setDesc] = useState("");
  const [img, setImg] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const [comment, setComment] = useState("");
  const me = P.name + ", " + classLabel(P);

  const update = (id: number, f: (it: LfItem) => LfItem) => setItems((xs) => xs.map((x) => (x.id === id ? f(x) : x)));
  const addComment = (id: number, text: string) => update(id, (it) => ({ ...it, comments: [...it.comments, { by: me, date: today, text }] }));

  function onFile(f?: File) {
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => setImg(String(rd.result));
    rd.readAsDataURL(f);
  }
  function publish() {
    if (!title.trim() || !loc.trim()) { setErr("נא למלא לפחות כותרת ומיקום."); return; }
    setItems((xs) => [{ id: Math.max(0, ...xs.map((x) => x.id)) + 1, title: title.trim(), desc: desc.trim() || "—", loc: loc.trim(), date: today, by: me, icon: "box", color: "#6b7280", img, status: "open", comments: [] }, ...xs]);
    setForm(false); setTitle(""); setLoc(""); setDesc(""); setImg(null); setErr("");
  }

  const it = items.find((x) => x.id === selId);
  if (it) {
    return (
      <div className="card">
        <button className="btn g" style={{ marginBottom: 12 }} onClick={() => setSelId(null)}>→ חזרה לרשימה</button>
        <div style={{ display: "flex", justifyContent: "center" }}><Media it={it} big /></div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginTop: 8 }}>
          <b style={{ fontSize: 17 }}>{it.title}</b>
          <span className={"status " + (it.status === "open" ? "st-pending" : "st-ok")}>{it.status === "open" ? "עדיין מחפשים בעלים" : "נמצא בעלים"}</span>
        </div>
        <p className="mu" style={{ marginTop: 4 }}>{it.desc}</p>
        <p className="mu">נמצא ב: {it.loc} · {dmy(it.date)} · פורסם על ידי {it.by}</p>
        <div style={{ marginTop: 10, display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn o" onClick={() => addComment(it.id, "זה שלי! אשמח ליצור קשר כדי לקבל את זה בחזרה.")}>זה שלי!</button>
          <button className="btn g" onClick={() => update(it.id, (x) => ({ ...x, status: x.status === "open" ? "claimed" : "open" }))}>
            {it.status === "open" ? "סימון כ״נמצא בעלים״" : "פתיחה מחדש"}
          </button>
        </div>
        <h3>תגובות ({it.comments.length})</h3>
        {!it.comments.length && <p className="mu">אין עדיין תגובות.</p>}
        {it.comments.map((c, i) => <div key={i} className="cmt"><b>{c.by}</b> · <span className="mu">{dmy(c.date)}</span><div>{c.text}</div></div>)}
        <div className="inprow" style={{ marginTop: 10 }}>
          <input type="text" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="הוסיפו תגובה..." />
          <button className="btn" onClick={() => { if (comment.trim()) { addComment(it.id, comment.trim()); setComment(""); } }}>שליחה</button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="card">
        <Hd icon="lf">אבדות ומציאות</Hd>
        <p className="mu">מצאתם משהו? העלו תמונה. איבדתם משהו? חפשו כאן ותגיבו.</p>
        <button className="btn" onClick={() => { setForm(!form); setImg(null); }}>{form ? "ביטול" : "פרסום פריט חדש"}</button>
        {form && (
          <div className="fp-box">
            <div className="grid">
              <div style={{ gridColumn: "1/-1" }}><label>תמונה</label><input type="file" accept="image/*" onChange={(e) => onFile(e.target.files?.[0])} /></div>
              <div><label>מה מצאתם?</label><input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="למשל: קלמר אפור" /></div>
              <div><label>איפה מצאתם?</label><input type="text" value={loc} onChange={(e) => setLoc(e.target.value)} placeholder="למשל: ספריה" /></div>
            </div>
            <div style={{ marginTop: 10 }}><label>פרטים נוספים</label><textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="סימנים מזהים, מתי מצאתם וכו׳" /></div>
            {/* eslint-disable-next-line @next/next/no-img-element -- preview of the chosen photo */}
            {img && <img src={img} alt="" style={{ maxHeight: 120, borderRadius: 10, marginTop: 8 }} />}
            {err && <div className="box warn">{err}</div>}
            <div style={{ marginTop: 10 }}><button className="btn o" onClick={publish}>פרסום</button></div>
          </div>
        )}
      </div>
      <div className="card">
        <div className="lfgrid">
          {items.map((x) => (
            <div key={x.id} className="lfcard" onClick={() => setSelId(x.id)}>
              <div className="lfimg"><Media it={x} /></div>
              <div className="lfbody">
                <b>{x.title}</b>
                <div className="lfmeta">{x.loc} · {dmy(x.date)}</div>
                <span className={"status " + (x.status === "open" ? "st-pending" : "st-ok")}>{x.status === "open" ? "מחפשים בעלים" : "נמצא בעלים"}</span>{" "}
                <span className="mu">{x.comments.length} תגובות</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
