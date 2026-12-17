"use client";
// OzPro: the student's personal school dashboard. This component holds the state shared by all tabs.
import { useMemo, useState, useSyncExternalStore } from "react";
import { classLabel, DEFAULT_TODAY, type Profile } from "@/lib/ozpro/logic";
import { demoGrades, summarize, type Grade } from "@/lib/ozpro/grades";
import { Onboarding } from "./Onboarding";
import { ICON } from "./ui";
import { Today } from "./views/Today";
import { Exams } from "./views/Exams";
import { Timetable } from "./views/Timetable";
import { Plan } from "./views/Plan";
import { Grades } from "./views/Grades";
import { MoedB, type MoedBRequest } from "./views/MoedB";
import { TeacherChat, type TeacherMsg } from "./views/TeacherChat";
import { LostFound, LF_SEED, type LfItem } from "./views/LostFound";
import { AiHelper, type AiMsg } from "./views/AiHelper";
import { More } from "./views/More";

const TABS: [string, string][] = [
  ["today", "היום"], ["exams", "מבחנים והגשות"], ["grades", "ציונים ומשוב"], ["tt", "מערכת"], ["plan", "מה לתרגל"],
  ["moedb", "מועד ב׳"], ["tchat", "צ׳אט עם מורים"], ["lf", "אבדות ומציאות"], ["ai", "עוזר לימודי AI"], ["more", "עוד"],
];

const LIGHT = "(prefers-color-scheme: light)";
function subscribeScheme(onChange: () => void) {
  const mq = matchMedia(LIGHT);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

export function OzApp() {
  // Theme: follows the computer's light/dark setting until the student presses the ☀/☾ button.
  const prefersLight = useSyncExternalStore(subscribeScheme, () => matchMedia(LIGHT).matches, () => false);
  const [themeChoice, setTheme] = useState<"dark" | "light" | null>(null);
  const theme = themeChoice ?? (prefersLight ? "light" : "dark");
  const [P, setP] = useState<Profile | null>(null);
  const [tab, setTab] = useState("today");
  const [today, setToday] = useState(DEFAULT_TODAY);
  // Per-session data (kept while switching tabs, reset when the profile changes)
  const [grades, setGrades] = useState<Grade[] | null>(null);
  const [moedB, setMoedB] = useState<MoedBRequest[]>([]);
  const [chats, setChats] = useState<Record<string, TeacherMsg[]>>({});
  const [aiMsgs, setAiMsgs] = useState<AiMsg[]>([]);
  const [lf, setLf] = useState<LfItem[]>(LF_SEED);

  const summary = useMemo(() => (P && grades ? summarize(P, today, grades) : null), [P, grades, today]);

  function start(p: Profile) {
    setP(p); setTab("today"); setGrades(null); setChats({}); setAiMsgs([]);
  }

  return (
    <div className="oz" data-theme={theme}>
      <div className="wrap">
        <header>
          {/* eslint-disable-next-line @next/next/no-img-element -- small static logo */}
          <img src="/ozpro-logo.png" alt="OzPro" />
          <div className="brand">Oz<b>Pro</b><small>תיכון עמוס עוז · הלוח האישי שלי</small></div>
          <div className="sp" />
          {P && <button className="ib" onClick={() => setP(null)}>החלפת פרופיל</button>}
          <button className="ib" title="מצב כהה / בהיר" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>☀ / ☾</button>
        </header>

        {!P ? (
          <Onboarding onDone={start} />
        ) : (
          <section>
            <div className="card" style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", padding: "12px 16px" }}>
              <div>
                <b style={{ fontSize: 18 }}>שלום {P.name}</b>
                <div className="mu">{profileLine(P)}</div>
              </div>
              <div className="sp" />
              <div>
                <label style={{ margin: 0 }}>תאריך</label>
                <input type="date" value={today} onChange={(e) => setToday(e.target.value || today)} style={{ padding: "5px 9px" }} />
              </div>
            </div>
            <nav className="navcards">
              {TABS.map(([k, n]) => (
                <button key={k} className={"navcard" + (tab === k ? " on" : "")} onClick={() => setTab(k)}>
                  <span className="ic">{ICON[k]}</span><span>{n}</span>
                </button>
              ))}
            </nav>
            {tab === "today" && <Today P={P} today={today} />}
            {tab === "exams" && <Exams P={P} today={today} />}
            {tab === "tt" && <Timetable P={P} today={today} />}
            {tab === "plan" && <Plan P={P} today={today} summary={summary} />}
            {tab === "grades" && (
              <Grades P={P} today={today} grades={grades} summary={summary}
                onConnect={() => setGrades(demoGrades(P, today))} onDisconnect={() => setGrades(null)} />
            )}
            {tab === "moedb" && <MoedB P={P} today={today} requests={moedB} setRequests={setMoedB} />}
            {tab === "tchat" && (
              <TeacherChat P={P} today={today} chats={chats}
                addMsg={(t, m) => setChats((c) => ({ ...c, [t]: [...(c[t] || []), m] }))} />
            )}
            {tab === "lf" && <LostFound P={P} today={today} items={lf} setItems={setLf} />}
            {tab === "ai" && <AiHelper P={P} today={today} msgs={aiMsgs} setMsgs={setAiMsgs} />}
            {tab === "more" && <More />}
          </section>
        )}
      </div>
    </div>
  );
}

function profileLine(P: Profile) {
  const mine = Object.keys(P.sel).filter((s) => P.sel[s].on)
    .map((s) => s + (P.sel[s].u && P.sel[s].u !== "—" ? ` ${P.sel[s].u} יח׳` : "")).join(" · ");
  return classLabel(P) + (mine ? " · " + mine : "");
}
