import "server-only";
// Server-side session. DEMO login: there are no passwords yet (a real deployment must connect the school's
// sign-in, e.g. Neon Auth). The role of every request is still checked here, on the server.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import type { Level, Sel } from "@/lib/ozpro/logic";

export type Role = "student" | "teacher" | "admin";
export type User = {
  id: number; role: Role; name: string; cls: string | null; grade: string | null; level: Level; sel: Record<string, Sel>;
};
const COOKIE = "hp_session";
export const HOME: Record<Role, string> = { student: "/student", teacher: "/teacher", admin: "/admin" };

export async function createSession(userId: number) {
  const token = crypto.randomUUID() + crypto.randomUUID();
  await sql`insert into sessions (token, user_id) values (${token}, ${userId})`;
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30, secure: process.env.NODE_ENV === "production" });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await sql`delete from sessions where token = ${token}`;
  jar.delete(COOKIE);
}

export async function getUser(): Promise<User | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const rows = await sql`
    select u.id, u.role, u.name, u.cls, u.grade, u.level, u.sel
    from sessions s join users u on u.id = s.user_id where s.token = ${token}`;
  const r = rows[0];
  return r ? { id: Number(r.id), role: r.role, name: r.name, cls: r.cls, grade: r.grade, level: r.level, sel: r.sel ?? {} } : null;
}

/** For pages: the signed-in user with the right role, or redirect. */
export async function requireUser(role: Role): Promise<User> {
  const user = await getUser();
  if (!user) redirect("/login");
  if (user.role !== role) redirect(HOME[user.role]);
  return user;
}

export async function audit(userId: number | null, action: string, detail = "") {
  await sql`insert into audit_log (user_id, action, detail) values (${userId}, ${action}, ${detail.slice(0, 300)})`;
}

export async function notify(userId: number, n: { kind: string; title: string; body?: string; link?: string; important?: boolean }) {
  await sql`
    insert into notifications (user_id, kind, title, body, link, important)
    values (${userId}, ${n.kind}, ${n.title}, ${n.body ?? ""}, ${n.link ?? null}, ${n.important ?? false})`;
}

/** Find the student account of a teacher/student name (for notifications). */
export async function teacherUserId(name: string): Promise<number | null> {
  const r = await sql`select id from users where role = 'teacher' and lower(name) = lower(${name}) limit 1`;
  return r[0] ? Number(r[0].id) : null;
}
