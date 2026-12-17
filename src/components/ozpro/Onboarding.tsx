"use client";
// First screen: name, grade, class and electives. The profile is remembered (in this browser)
// under the student's full name, so next time typing the name loads everything.
import { useState } from "react";
import { analyze, classesOf, GR, gl, numOf, type Level, type Profile, type Sel } from "@/lib/ozpro/logic";
import { ICON } from "./ui";

const PKEY = "ozpro_profiles_v1";
const normName = (n: string) => n.trim().replace(/\s+/g, " ").toLowerCase();
function loadProfiles(): Record<string, Profile> {
  try { return JSON.parse(localStorage.getItem(PKEY) || "{}"); } catch { return {}; }
}
export function saveProfile(p: Profile) {
  const k = normName(p.name); if (!k) return;
  try { const all = loadProfiles(); all[k] = p; localStorage.setItem(PKEY, JSON.stringify(all)); } catch { /* storage blocked */ }
}

// Default electives: in grades 7-9 most are pre-selected (except majors and special programs).
function defaultSel(cls: string, grade: string): Record<string, Sel> {
  const an = analyze(cls), pre = ["ז", "ח", "ט"].includes(grade), sel: Record<string, Sel> = {};
  an.opt.forEach((s) => {
    sel[s] = { on: pre && !/^מגמת|מצו|רובוט|דוברי|הנהגת|מועדון|מיוחד/.test(s), g: (an.teach[s] || [])[0], u: "—" };
  });
  return sel;
}

export function Onboarding({ onDone }: { onDone: (p: Profile) => void }) {
  const [name, setName] = useState("");
  const [grade, setGrade] = useState("ז");
  const [cls, setCls] = useState(classesOf("ז")[0]);
  const [level, setLevel] = useState<Level>("mid");
  const [sel, setSel] = useState<Record<string, Sel>>(() => defaultSel(classesOf("ז")[0], "ז"));
  const [restored, setRestored] = useState<string | null>(null);

  const an = analyze(cls);
  const high = ["י", "יא", "יב"].includes(grade);

  function pickClass(c: string, g = grade) { setCls(c); setSel(defaultSel(c, g)); }
  function pickGrade(g: string) { setGrade(g); pickClass(classesOf(g)[0], g); }

  function onName(v: string) {
    setName(v);
    const p = loadProfiles()[normName(v)];
    if (!p) { setRestored(null); return; }
    setGrade(p.grade); setCls(p.cls); setLevel(p.level || "mid");
    setSel({ ...defaultSel(p.cls, p.grade), ...p.sel });
    setRestored(p.name);
  }
  function forget() { setRestored(null); pickGrade("ז"); setLevel("mid"); }
  const setOne = (s: string, patch: Partial<Sel>) => setSel((old) => ({ ...old, [s]: { ...old[s], ...patch } }));

  function go() {
    const p: Profile = { name: name.trim() || "תלמיד/ה", cls, grade, level, sel };
    saveProfile(p);
    onDone(p);
  }

  return (
    <section>
      <div className="hero">
        {/* eslint-disable-next-line @next/next/no-img-element -- small static logo */}
        <img src="/ozpro-logo.png" alt="OzPro" />
        <div>
          <h1>ברוכים הבאים ל-OzPro</h1>
          <p>בונים לכם לוח אישי אחד: מבחנים, מערכת שעות, ציונים ועוד — לפי הנתונים האמיתיים של תיכון עמוס עוז. מילוי חד-פעמי, ובפעם הבאה שתקלידו את השם שלכם נטען הכול אוטומטית.</p>
        </div>
      </div>
      <div className="card">
        <div className="sechd"><span className="hic">{ICON.today}</span>פרטים אישיים</div>
        {restored && (
          <div className="restore">
            <span>זיהינו את {restored}! טענו את השכבה, הכיתה, המקצועות והיחידות ששמרתם בפעם הקודמת.</span>
            <button className="fp-link" onClick={forget}>לא אני, למלא מחדש</button>
          </div>
        )}
        <div className="grid">
          <div><label>שם מלא</label><input type="text" value={name} onChange={(e) => onName(e.target.value)} placeholder="למשל: נועם דוידוביץ" /></div>
          <div><label>שכבה</label>
            <select value={grade} onChange={(e) => pickGrade(e.target.value)}>
              {GR.map((g) => <option key={g} value={g}>{gl(g)}</option>)}
            </select>
          </div>
          <div><label>כיתה</label>
            <select value={cls} onChange={(e) => pickClass(e.target.value)}>
              {classesOf(grade).map((c) => <option key={c} value={c}>כיתה {numOf(c)}</option>)}
            </select>
          </div>
          <div><label>איך הלימודים?</label>
            <select value={level} onChange={(e) => setLevel(e.target.value as Level)}>
              <option value="weak">צריך/ה חיזוק</option><option value="mid">בסדר</option><option value="strong">חזק/ה</option>
            </select>
          </div>
        </div>

        <div className="sechd" style={{ marginTop: 20 }}><span className="hic">{ICON.tt}</span>מה אתם לומדים? (מגמות, מקצועות בחירה וקבוצות)</div>
        <div id="subs">
          {!an.opt.length && <p className="mu">בכיתה זו אין מקצועות בחירה. כל השיעורים משותפים.</p>}
          {an.opt.map((s) => {
            const S = sel[s] || { on: false, u: "—" }, T = an.teach[s] || [];
            return (
              <div className="item" key={s}>
                <span className={"chip" + (S.on ? " on" : "")} onClick={() => setOne(s, { on: !S.on })}>{s}</span>
                {S.on && T.length > 1 && (
                  <select value={S.g} onChange={(e) => setOne(s, { g: e.target.value })}>
                    {T.map((t) => <option key={t} value={t}>קבוצה: {t}</option>)}
                  </select>
                )}
                {S.on && high && /^(מתמטיקה|אנגלית)$/.test(s) && (
                  <select value={S.u} onChange={(e) => setOne(s, { u: e.target.value })} style={{ maxWidth: 140 }}>
                    {["—", "3", "4", "5"].map((x) => <option key={x} value={x}>{x === "—" ? "יחידות: לא צוין" : x + " יח׳"}</option>)}
                  </select>
                )}
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <button className="btn" onClick={go}>בנו לי את הלוח ←</button>
          {!restored && normName(name) && <span className="mu">הפרטים יישמרו תחת השם הזה, לכניסה מהירה בפעם הבאה.</span>}
        </div>
      </div>
    </section>
  );
}
