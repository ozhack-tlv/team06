"use client";
import { useState, useTransition } from "react";
import { GraduationCap, School, ShieldCheck, Sparkles } from "lucide-react";
import { Onboarding } from "@/components/ozpro/Onboarding";
import { Logo } from "@/components/hafsaka/Logo";
import type { Profile } from "@/lib/ozpro/logic";
import { loginAdmin, loginStudent, loginTeacher } from "./actions";

const ROLES = [
  { k: "student", label: "תלמיד/ה", icon: GraduationCap },
  { k: "teacher", label: "מורה", icon: School },
  { k: "admin", label: "הנהלה", icon: ShieldCheck },
] as const;

export function LoginForm({ teachers }: { teachers: string[] }) {
  const [role, setRole] = useState<"student" | "teacher" | "admin">("student");
  const [teacher, setTeacher] = useState("");
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();

  const run = (f: () => Promise<{ error?: string } | void>) => start(async () => { setErr(""); const r = await f(); if (r?.error) setErr(r.error); });

  return (
    <div className="bg-paper min-h-screen">
      <div className="mx-auto grid min-h-screen max-w-6xl gap-10 px-5 py-10 lg:grid-cols-[1fr_1.15fr] lg:items-start">
        {/* Brand side */}
        <section className="rise relative self-start overflow-hidden rounded-[32px] bg-grid-dark lg:sticky lg:top-8 p-8 text-white sm:p-12">
          <div className="float pointer-events-none absolute -start-10 -top-10 size-56 rounded-full bg-lilac/40 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -end-10 size-60 rounded-full bg-lime/25 blur-3xl" />
          <svg className="pointer-events-none absolute end-6 top-6 opacity-30" width="120" height="120" viewBox="0 0 120 120" fill="none">
            <circle cx="60" cy="60" r="56" stroke="#D9EF78" strokeWidth="2" strokeDasharray="4 8" />
            <rect x="34" y="34" width="52" height="52" rx="14" stroke="#A99AFF" strokeWidth="2" transform="rotate(14 60 60)" />
          </svg>
          <div className="relative">
            <Logo size={140} />
            <h1 className="mt-10 text-4xl font-black leading-tight sm:text-5xl">
              כל מה שקורה<br />בבית הספר, <span className="text-lime">במקום אחד.</span>
            </h1>
            <p className="mt-5 max-w-sm text-lg text-white/70">מערכת שעות, מבחנים, שיעורים פרטניים, צ׳אט עם מורים, אבידות ומציאות ועוד. הכול בלוח אישי אחד.</p>
            <div className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-white/10 px-4 py-2.5 text-sm text-white/80">
              <Sparkles className="size-4 text-lime" /> מערכת השעות והמבחנים כאן הם הנתונים האמיתיים של בית הספר
            </div>
          </div>
        </section>

        {/* Form side */}
        <section className="rise rise-2">
          <h2 className="mb-1 text-3xl font-black">כניסה למערכת</h2>
          <p className="mb-5 text-mist">בחרו תפקיד כדי להמשיך.</p>
          <div className="mb-5 grid grid-cols-3 gap-2 rounded-2xl bg-cream-2 p-1.5" role="tablist">
            {ROLES.map(({ k, label, icon: Icon }) => (
              <button key={k} role="tab" aria-selected={role === k} onClick={() => { setRole(k); setErr(""); }}
                className={"flex items-center justify-center gap-2 rounded-xl py-2.5 font-bold transition " + (role === k ? "bg-navy text-white shadow-md" : "text-navy/70 hover:bg-white")}>
                <Icon className="size-4" /> {label}
              </button>
            ))}
          </div>

          {role === "student" && (
            <div className="oz in-login" data-theme="light" style={{ background: "transparent", minHeight: 0 }}>
              <Onboarding onDone={(p: Profile) => run(() => loginStudent(p))} />
            </div>
          )}
          {role === "teacher" && (
            <div className="card space-y-4 p-6">
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">מי אתם? (שמות המורים מהמערכת האמיתית)</span>
                <select className="field" value={teacher} onChange={(e) => setTeacher(e.target.value)}>
                  <option value="">בחרו שם...</option>
                  {teachers.map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>
              <button className="btn-primary w-full" disabled={pending} onClick={() => run(() => loginTeacher(teacher))}>{pending ? "נכנס..." : "כניסה לאזור המורים"}</button>
            </div>
          )}
          {role === "admin" && (
            <div className="card space-y-4 p-6">
              <p className="text-mist">אזור ההנהלה: סטטיסטיקות, ניהול משתמשים, פניות והודעות כלליות.</p>
              <button className="btn-primary w-full" disabled={pending} onClick={() => run(loginAdmin)}>{pending ? "נכנס..." : "כניסה לאזור ההנהלה"}</button>
            </div>
          )}
          {err && <div role="alert" className="mt-4 rounded-2xl bg-coral-soft px-4 py-3 font-semibold text-[#b13c2c]">{err}</div>}
          <p className="mt-5 text-sm text-mist">גרסת הדגמה: הכניסה ללא סיסמה. בהפעלה אמיתית תחובר מערכת הזדהות של בית הספר.</p>
        </section>
      </div>
    </div>
  );
}
