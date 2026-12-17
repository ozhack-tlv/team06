"use client";
// One-way chat (student -> teacher) and private lesson requests, saved in the database (table teacher_messages).
// Teachers are found automatically from the student's timetable. Teachers can't log in yet, so no replies.
import { useEffect, useRef, useState } from "react";
import { DN, dmy, myTeachers, type Ctx } from "@/lib/ozpro/logic";
import type { TeacherMsg } from "@/lib/ozpro/teacher-messages";
import { sendTeacherMessage } from "@/lib/ozpro/teacher-messages-actions";
import { Hd, ICON } from "../ui";

export function TeacherChat({ P, today }: Ctx) {
  const teachers = myTeachers(P);
  const [sel, setSel] = useState(teachers[0]?.teacher);
  const [text, setText] = useState("");
  const [form, setForm] = useState(false);
  const [day, setDay] = useState(DN[0]);
  const [topic, setTopic] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [messages, setMessages] = useState<TeacherMsg[] | null>(null);
  const [version, setVersion] = useState(0); // change it to load the messages again
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let stale = false;
    fetch(`/api/teacher-messages?cls=${encodeURIComponent(P.cls)}&student=${encodeURIComponent(P.name)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || res.statusText);
        if (!stale) { setMessages(data.messages); setErr(""); }
      })
      .catch((e) => { if (!stale) setErr("לא הצלחנו לטעון את ההודעות: " + (e instanceof Error ? e.message : String(e))); });
    return () => { stale = true; };
  }, [P.cls, P.name, version]);

  const cur = teachers.find((t) => t.teacher === sel) || teachers[0];
  const msgs = (messages || []).filter((m) => m.teacher === cur?.teacher);
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [msgs.length]);

  if (!cur) {
    return <div className="card"><Hd icon="tchat">צ׳אט עם מורים</Hd><p className="mu">לא נמצאו מורים במערכת השעות שלך. בחרו קודם את המקצועות שלכם בפרופיל.</p></div>;
  }

  async function save(kind: "msg" | "lesson", body: string) {
    setBusy(true);
    const res = await sendTeacherMessage({ cls: P.cls, studentName: P.name, teacher: cur.teacher, kind, body, date: today });
    setBusy(false);
    if (res.error) { setErr(res.error); return false; }
    setVersion((v) => v + 1);
    return true;
  }
  async function send() {
    if (!text.trim() || busy) return;
    if (await save("msg", text.trim())) setText("");
  }
  async function sendLesson() {
    const body = `יום מועדף: ${day} · נושא: ${topic.trim() || cur.subjects[0] || "כללי"}${note.trim() ? `\n${note.trim()}` : ""}`;
    if (await save("lesson", body)) { setForm(false); setNote(""); }
  }

  return (
    <>
      <div className="card">
        <Hd icon="tchat">צ׳אט עם מורים</Hd>
        <p className="mu">כתבו למורה שלכם, או בקשו שיעור פרטני. המורים מופיעים אוטומטית לפי המקצועות שאתם לומדים.</p>
        <div className="chips" style={{ gap: 10 }}>
          {teachers.map((t) => {
            const n = (messages || []).filter((m) => m.teacher === t.teacher).length;
            return (
              <div key={t.teacher} className={"tpeer" + (t.teacher === cur.teacher ? " on" : "")} onClick={() => { setSel(t.teacher); setForm(false); }}>
                <b>{t.teacher}</b><span>{t.subjects.join(", ")}{n ? ` · ${n} הודעות` : ""}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="card">
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 10 }}>
          <span className="hic">{ICON.tchat}</span>
          <span style={{ fontWeight: 700, fontSize: 16 }}>{cur.teacher}</span>
          <span className="mu">{cur.subjects.join(", ")}</span>
        </div>
        <div className="chatbox" ref={box}>
          {!messages && !err && <p className="mu">טוען...</p>}
          {messages && !msgs.length && <p className="mu">עדיין לא שלחתם הודעה למורה הזה.</p>}
          {msgs.map((m) => (
            <div key={m.id} className="msg me">
              <div className={"bub" + (m.kind === "lesson" ? " lesson" : "")}>
                {m.kind === "lesson" && <><b>בקשת שיעור פרטני</b><br /></>}
                {m.body}
                <div className="mu" style={{ marginTop: 4, fontSize: 10.5 }}>{dmy(m.date)} · נשלח · ממתין לתשובת המורה</div>
              </div>
            </div>
          ))}
        </div>
        {err && <div className="box warn">{err}</div>}
        <div className="inprow">
          <input type="text" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder={`כתבו הודעה ל${cur.teacher}...`} />
          <button className="btn" onClick={send} disabled={busy}>{busy ? "שולח..." : "שליחה"}</button>
        </div>
        <div style={{ marginTop: 10 }}><button className="btn g" onClick={() => { setForm(!form); setTopic(cur.subjects[0] || ""); }}>{form ? "ביטול" : "בקשת שיעור פרטני"}</button></div>
        {form && (
          <div className="fp-box">
            <div className="grid">
              <div><label>יום מועדף</label><select value={day} onChange={(e) => setDay(e.target.value)}>{DN.slice(0, 5).map((d) => <option key={d}>{d}</option>)}</select></div>
              <div><label>נושא</label><input type="text" value={topic} onChange={(e) => setTopic(e.target.value)} /></div>
            </div>
            <div style={{ marginTop: 10 }}><label>פרטים נוספים</label><textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="למשל: קשה לי עם שברים, אשמח למפגש קצר" /></div>
            <div style={{ marginTop: 10 }}><button className="btn o" onClick={sendLesson} disabled={busy}>שליחת בקשה</button></div>
          </div>
        )}
        <div className="box info">ההודעות נשמרות ונשלחות למורה, אך עד שהמורה תתחבר/יתחבר לאתר לא תתקבל כאן תשובה. זהו שלב ראשון בחיבור המורים למערכת.</div>
      </div>
    </>
  );
}
