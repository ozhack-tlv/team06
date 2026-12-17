"use client";
import { useState } from "react";
import { DN, dmy, myTeachers, type Ctx } from "@/lib/ozpro/logic";
import { Hd, ICON } from "../ui";

export type TeacherMsg = { type: "msg" | "lesson"; text: string; time: string };
type Props = Ctx & { chats: Record<string, TeacherMsg[]>; addMsg: (teacher: string, m: TeacherMsg) => void };

// One-way chat (student -> teacher) and private lesson requests.
// Teachers are found automatically from the student's timetable. Teachers can't log in yet, so no replies.
export function TeacherChat({ P, today, chats, addMsg }: Props) {
  const teachers = myTeachers(P);
  const [sel, setSel] = useState(teachers[0]?.teacher);
  const [text, setText] = useState("");
  const [form, setForm] = useState(false);
  const [day, setDay] = useState(DN[0]);
  const [topic, setTopic] = useState("");
  const [note, setNote] = useState("");

  if (!teachers.length) {
    return <div className="card"><Hd icon="tchat">צ׳אט עם מורים</Hd><p className="mu">לא נמצאו מורים במערכת השעות שלך. בחרו קודם את המקצועות שלכם בפרופיל.</p></div>;
  }
  const cur = teachers.find((t) => t.teacher === sel) || teachers[0];
  const msgs = chats[cur.teacher] || [];

  function send() {
    if (!text.trim()) return;
    addMsg(cur.teacher, { type: "msg", text: text.trim(), time: dmy(today) });
    setText("");
  }
  function sendLesson() {
    const t = `יום מועדף: ${day} · נושא: ${topic.trim() || cur.subjects[0] || "כללי"}${note.trim() ? `\n${note.trim()}` : ""}`;
    addMsg(cur.teacher, { type: "lesson", text: t, time: dmy(today) });
    setForm(false); setNote("");
  }

  return (
    <>
      <div className="card">
        <Hd icon="tchat">צ׳אט עם מורים</Hd>
        <p className="mu">כתבו למורה שלכם, או בקשו שיעור פרטני. המורים מופיעים אוטומטית לפי המקצועות שאתם לומדים.</p>
        <div className="chips" style={{ gap: 10 }}>
          {teachers.map((t) => (
            <div key={t.teacher} className={"tpeer" + (t.teacher === cur.teacher ? " on" : "")} onClick={() => { setSel(t.teacher); setForm(false); }}>
              <b>{t.teacher}</b><span>{t.subjects.join(", ")}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="card">
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 10 }}>
          <span className="hic">{ICON.tchat}</span>
          <span style={{ fontWeight: 700, fontSize: 16 }}>{cur.teacher}</span>
          <span className="mu">{cur.subjects.join(", ")}</span>
        </div>
        <div className="chatbox">
          {!msgs.length && <p className="mu">עדיין לא שלחתם הודעה למורה הזה.</p>}
          {msgs.map((m, i) => (
            <div key={i} className="msg me">
              <div className={"bub" + (m.type === "lesson" ? " lesson" : "")}>
                {m.type === "lesson" && <><b>בקשת שיעור פרטני</b><br /></>}
                {m.text}
                <div className="mu" style={{ marginTop: 4, fontSize: 10.5 }}>{m.time} · נשלח · ממתין לתשובת המורה</div>
              </div>
            </div>
          ))}
        </div>
        <div className="inprow">
          <input type="text" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder={`כתבו הודעה ל${cur.teacher}...`} />
          <button className="btn" onClick={send}>שליחה</button>
        </div>
        <div style={{ marginTop: 10 }}><button className="btn g" onClick={() => { setForm(!form); setTopic(cur.subjects[0] || ""); }}>{form ? "ביטול" : "בקשת שיעור פרטני"}</button></div>
        {form && (
          <div className="fp-box">
            <div className="grid">
              <div><label>יום מועדף</label><select value={day} onChange={(e) => setDay(e.target.value)}>{DN.slice(0, 5).map((d) => <option key={d}>{d}</option>)}</select></div>
              <div><label>נושא</label><input type="text" value={topic} onChange={(e) => setTopic(e.target.value)} /></div>
            </div>
            <div style={{ marginTop: 10 }}><label>פרטים נוספים</label><textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="למשל: קשה לי עם שברים, אשמח למפגש קצר" /></div>
            <div style={{ marginTop: 10 }}><button className="btn o" onClick={sendLesson}>שליחת בקשה</button></div>
          </div>
        )}
        <div className="box info">ההודעות נשלחות למורה, אך עד שהמורה תתחבר/יתחבר לאתר לא תתקבל כאן תשובה. זהו שלב ראשון בחיבור המורים למערכת.</div>
      </div>
    </>
  );
}
