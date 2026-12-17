"use server";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { audit, createSession, destroySession, HOME, notify } from "@/lib/auth";
import { DATA } from "@/lib/ozpro/data";
import { gradeOf, type Profile } from "@/lib/ozpro/logic";

const clip = (s: unknown, n: number) => String(s ?? "").trim().slice(0, n);

export async function loginStudent(p: Profile): Promise<{ error?: string }> {
  const name = clip(p.name, 80), cls = clip(p.cls, 10);
  if (!name || name === "תלמיד/ה") return { error: "נא להזין שם מלא." };
  if (!DATA[cls]) return { error: "כיתה לא קיימת." };
  const level = ["weak", "mid", "strong"].includes(p.level) ? p.level : "mid";
  const sel = JSON.stringify(p.sel ?? {});
  const grade = gradeOf(cls);
  const found = await sql`select id from users where role = 'student' and cls = ${cls} and lower(name) = lower(${name})`;
  let id: number;
  if (found[0]) {
    id = Number(found[0].id);
    await sql`update users set level = ${level}, sel = ${sel}::jsonb, last_seen_at = now() where id = ${id}`;
  } else {
    const r = await sql`
      insert into users (role, name, cls, grade, level, sel) values ('student', ${name}, ${cls}, ${grade}, ${level}, ${sel}::jsonb)
      returning id`;
    id = Number(r[0].id);
    await notify(id, { kind: "system", title: "ברוכים הבאים להפסקה", body: "כאן מרוכז כל מה שקורה בבית הספר. מומלץ להתחיל מהלוח שלי.", link: "/student/ozpro" });
  }
  await createSession(id);
  await audit(id, "login", "student");
  redirect(HOME.student);
}

export async function loginTeacher(name: string): Promise<{ error?: string }> {
  const n = clip(name, 80);
  if (!n) return { error: "בחרו מורה." };
  const r = await sql`
    insert into users (role, name) values ('teacher', ${n})
    on conflict (role, lower(name)) where role <> 'student' do update set last_seen_at = now()
    returning id`;
  const id = Number(r[0].id);
  await createSession(id);
  await audit(id, "login", "teacher");
  redirect(HOME.teacher);
}

export async function loginAdmin(): Promise<void> {
  const r = await sql`select id from users where role = 'admin' order by id limit 1`;
  const id = Number(r[0].id);
  await createSession(id);
  await audit(id, "login", "admin");
  redirect(HOME.admin);
}

export async function logout() {
  await destroySession();
  redirect("/login");
}
