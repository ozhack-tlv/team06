"use client";
// Lost and found board. Items, photos and comments are saved in the database (tables lf_items, lf_comments),
// so everyone at school sees the same board.
import { useEffect, useState } from "react";
import { classLabel, dmy, type Ctx } from "@/lib/ozpro/logic";
import { MAX_IMAGE_CHARS, type LfItem } from "@/lib/ozpro/lostfound";
import { addLfComment, createLfItem, toggleLfStatus } from "@/lib/ozpro/lostfound-actions";
import { Hd } from "../ui";

const LF_ICONS: Record<string, React.ReactNode> = {
  key: <svg viewBox="0 0 24 24"><circle cx="8" cy="8" r="4" /><path d="M11 11l9 9M17 17l2-2M20 20l2-2" /></svg>,
  box: <svg viewBox="0 0 24 24"><path d="M3 8l9-5 9 5-9 5-9-5z" /><path d="M3 8v9l9 5 9-5V8" /><path d="M12 13v9" /></svg>,
  bottle: <svg viewBox="0 0 24 24"><path d="M10 3h4v3.5l2 3V21a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9.5l2-3z" /><path d="M9 13h6" /></svg>,
};

function Media({ it, big }: { it: LfItem; big?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element -- user photo as a data URL
  if (it.image) return <img src={it.image} alt={it.title} className={big ? "lfbig" : ""} />;
  return <div className="lfph" style={{ background: it.color }}>{LF_ICONS[it.icon] || LF_ICONS.box}</div>;
}

// Phone photos are several MB. Shrink to at most 800px and save as JPEG, so it fits in the database.
function shrinkImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 800 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(img.src);
      resolve(canvas.toDataURL("image/jpeg", 0.75));
    };
    img.onerror = () => reject(new Error("לא הצלחנו לקרוא את התמונה."));
    img.src = URL.createObjectURL(file);
  });
}

export function LostFound({ P, today }: Ctx) {
  const [items, setItems] = useState<LfItem[] | null>(null);
  const [loadErr, setLoadErr] = useState("");
  const [version, setVersion] = useState(0); // change it to load the board again
  const reload = () => setVersion((v) => v + 1);

  const [selId, setSelId] = useState<number | null>(null);
  const [form, setForm] = useState(false);
  const [title, setTitle] = useState("");
  const [loc, setLoc] = useState("");
  const [desc, setDesc] = useState("");
  const [img, setImg] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [comment, setComment] = useState("");
  const me = P.name + ", " + classLabel(P);

  useEffect(() => {
    let stale = false;
    fetch("/api/lostfound")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || res.statusText);
        if (!stale) { setItems(data.items); setLoadErr(""); }
      })
      .catch((e) => { if (!stale) setLoadErr("לא הצלחנו לטעון את הלוח: " + (e instanceof Error ? e.message : String(e))); });
    return () => { stale = true; };
  }, [version]);
  useEffect(() => {
    const t = setInterval(() => setVersion((v) => v + 1), 20000); // see new items and comments from others
    return () => clearInterval(t);
  }, []);

  async function onFile(f?: File) {
    if (!f) return;
    try {
      const small = await shrinkImage(f);
      if (small.length > MAX_IMAGE_CHARS) { setErr("התמונה גדולה מדי, נסו תמונה אחרת."); return; }
      setImg(small); setErr("");
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
  }
  async function publish() {
    if (!title.trim() || !loc.trim()) { setErr("נא למלא לפחות כותרת ומיקום."); return; }
    setBusy(true);
    const res = await createLfItem({ title, description: desc || "—", location: loc, date: today, postedBy: me, image: img });
    setBusy(false);
    if (res.error) { setErr(res.error); return; }
    setForm(false); setTitle(""); setLoc(""); setDesc(""); setImg(null); setErr("");
    reload();
  }
  async function comment_(id: number, text: string) {
    await addLfComment(id, me, text, today);
    reload();
  }
  async function toggle(id: number) {
    await toggleLfStatus(id);
    reload();
  }

  const it = items?.find((x) => x.id === selId);
  if (it) {
    return (
      <div className="card">
        <button className="btn g" style={{ marginBottom: 12 }} onClick={() => setSelId(null)}>→ חזרה לרשימה</button>
        <div style={{ display: "flex", justifyContent: "center" }}><Media it={it} big /></div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginTop: 8 }}>
          <b style={{ fontSize: 17 }}>{it.title}</b>
          <span className={"status " + (it.status === "open" ? "st-pending" : "st-ok")}>{it.status === "open" ? "עדיין מחפשים בעלים" : "נמצא בעלים"}</span>
        </div>
        <p className="mu" style={{ marginTop: 4 }}>{it.description}</p>
        <p className="mu">נמצא ב: {it.location} · {dmy(it.date)} · פורסם על ידי {it.postedBy}</p>
        <div style={{ marginTop: 10, display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn o" onClick={() => comment_(it.id, "זה שלי! אשמח ליצור קשר כדי לקבל את זה בחזרה.")}>זה שלי!</button>
          <button className="btn g" onClick={() => toggle(it.id)}>{it.status === "open" ? "סימון כ״נמצא בעלים״" : "פתיחה מחדש"}</button>
        </div>
        <h3>תגובות ({it.comments.length})</h3>
        {!it.comments.length && <p className="mu">אין עדיין תגובות.</p>}
        {it.comments.map((c) => <div key={c.id} className="cmt"><b>{c.author}</b> · <span className="mu">{dmy(c.date)}</span><div>{c.body}</div></div>)}
        <div className="inprow" style={{ marginTop: 10 }}>
          <input type="text" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="הוסיפו תגובה..." />
          <button className="btn" onClick={() => { if (comment.trim()) { comment_(it.id, comment.trim()); setComment(""); } }}>שליחה</button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="card">
        <Hd icon="lf">אבדות ומציאות</Hd>
        <p className="mu">מצאתם משהו? העלו תמונה. איבדתם משהו? חפשו כאן ותגיבו.</p>
        <button className="btn" onClick={() => { setForm(!form); setImg(null); setErr(""); }}>{form ? "ביטול" : "פרסום פריט חדש"}</button>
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
            <div style={{ marginTop: 10 }}><button className="btn o" onClick={publish} disabled={busy}>{busy ? "מפרסם..." : "פרסום"}</button></div>
          </div>
        )}
      </div>
      <div className="card">
        {loadErr && <div className="box warn">{loadErr}</div>}
        {!items && !loadErr && <p className="mu">טוען...</p>}
        {items && !items.length && <p className="mu">אין עדיין פריטים.</p>}
        <div className="lfgrid">
          {items?.map((x) => (
            <div key={x.id} className="lfcard" onClick={() => setSelId(x.id)}>
              <div className="lfimg"><Media it={x} /></div>
              <div className="lfbody">
                <b>{x.title}</b>
                <div className="lfmeta">{x.location} · {dmy(x.date)}</div>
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
