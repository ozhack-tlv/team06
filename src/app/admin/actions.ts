"use server";
import { revalidatePath } from "next/cache";
import { audit, getUser, notify } from "@/lib/auth";
import { sql } from "@/lib/db";

async function admin() { const u = await getUser(); return u?.role === "admin" ? u : null; }

export async function removeUser(id: number) {
  const a = await admin(); if (!a) return;
  const r = await sql`delete from users where id = ${id} and role <> 'admin' returning name`;
  if (r[0]) await audit(a.id, "user.remove", r[0].name);
  revalidatePath("/admin", "layout");
}

// A general announcement: becomes an important notification for the chosen audience.
export async function broadcast(input: { title: string; body: string; audience: "all" | "students" | "teachers" | string }): Promise<{ error?: string; count?: number }> {
  const a = await admin(); if (!a) return { error: "אין הרשאה." };
  const title = input.title.trim().slice(0, 100), body = input.body.trim().slice(0, 500);
  if (!title) return { error: "נא להזין כותרת." };
  const aud = String(input.audience);
  const users = aud === "students" ? await sql`select id from users where role='student'` : aud === "teachers" ? await sql`select id from users where role='teacher'`
    : aud.startsWith("grade:") ? await sql`select id from users where role='student' and grade = ${aud.slice(6)}` : await sql`select id from users where role in ('student','teacher')`;
  for (const u of users) await notify(Number(u.id), { kind: "admin", title, body, link: "/student/notifications", important: true });
  await audit(a.id, "broadcast", `${title} → ${users.length}`);
  return { count: users.length };
}
