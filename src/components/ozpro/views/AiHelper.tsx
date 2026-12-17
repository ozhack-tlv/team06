"use client";
import { useEffect, useRef, useState } from "react";
import { aiReply } from "@/lib/ozpro/ai";
import { mySubjects, type Ctx } from "@/lib/ozpro/logic";
import { Hd } from "../ui";

export type AiMsg = { role: "user" | "ai"; text: string };
type Props = Ctx & { msgs: AiMsg[]; setMsgs: (f: (m: AiMsg[]) => AiMsg[]) => void };

export function AiHelper({ P, today, msgs, setMsgs }: Props) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const chips = ["מה החומר למבחן הקרוב שלי?", ...mySubjects(P).slice(0, 3).map((s) => `תסביר לי ${s}`)];
  const all: AiMsg[] = [
    { role: "ai", text: `היי ${P.name}! אני עוזר הלימודים של OzPro. אפשר לשאול אותי על חומר למבחנים הקרובים שלך, לבקש הסבר קצר או תרגול במקצוע. זה דמו: התשובות כאן מוכנות מראש ולא מגיעות ממודל AI חי.` },
    ...msgs,
  ];

  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [msgs.length, busy]);

  function send(q: string) {
    if (!q.trim() || busy) return;
    setMsgs((m) => [...m, { role: "user", text: q }]);
    setText(""); setBusy(true);
    setTimeout(() => { setMsgs((m) => [...m, { role: "ai", text: aiReply(P, today, q) }]); setBusy(false); }, 550);
  }

  return (
    <>
      <div className="card">
        <Hd icon="ai">עוזר לימודי (AI) · דמו</Hd>
        <p className="mu">עוזר ללמידה ולתרגול לפי המקצועות והמבחנים שלך. לא כותב עבודות להגשה, ולא מחליף את המורה.</p>
        <div className="chips" style={{ marginBottom: 10 }}>
          {chips.map((c) => <span key={c} className="chip" onClick={() => send(c)}>{c}</span>)}
        </div>
        <div className="chatbox" ref={box}>
          {all.map((m, i) => <div key={i} className={"msg " + (m.role === "user" ? "me" : "ai")}><div className="bub">{m.text}</div></div>)}
          {busy && <div className="msg ai"><div className="bub mu">כותב...</div></div>}
        </div>
        <div className="inprow">
          <input type="text" value={text} disabled={busy} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send(text)} placeholder="כתבו שאלה, למשל: תן לי תרגול במתמטיקה" />
          <button className="btn" disabled={busy} onClick={() => send(text)}>שליחה</button>
        </div>
      </div>
      <div className="box info">גרסת דמו: התשובות מבוססות על כללים קבועים לפי המקצוע, לא על מודל שפה חי. לחיבור אמיתי יש לבחור ספק AI, ולעבור בדיקת בטיחות ותוכן מתאימה לגיל התלמידים לפני הפעלה.</div>
    </>
  );
}
