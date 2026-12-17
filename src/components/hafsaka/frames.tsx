import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import { sql } from "@/lib/db";
import { requireUser, type Role } from "@/lib/auth";
import { classLabelOf } from "@/lib/hafsaka/format";
import { AppShell, type NavItem } from "./AppShell";

function Loading() {
  return (
    <div className="bg-paper min-h-screen p-6">
      <div className="mx-auto max-w-5xl space-y-4 pt-10">
        <div className="skeleton h-40" /><div className="grid gap-4 sm:grid-cols-3"><div className="skeleton h-32" /><div className="skeleton h-32" /><div className="skeleton h-32" /></div>
      </div>
    </div>
  );
}

async function Frame({ role, children }: { role: Role; children: ReactNode }) {
  await connection();
  const user = await requireUser(role);
  let items: NavItem[];
  if (role === "student") {
    const n = await sql`select count(*)::int as n from notifications where user_id = ${user.id} and read_at is null`;
    items = [
      { href: "/student", label: "בית", icon: "home", exact: true },
      { href: "/student/ozpro", label: "הלוח שלי", icon: "board" },
      { href: "/student/lessons", label: "שיעורים פרטניים", icon: "lessons" },
      { href: "/student/tickets", label: "פניות ותקלות", icon: "wrench" },
      { href: "/student/notifications", label: "התראות", icon: "bell", badge: n[0].n || undefined },
    ];
  } else if (role === "teacher") {
    const p = await sql`select count(*)::int as n from lesson_requests where teacher = ${user.name} and status = 'pending'`;
    const m = await sql`select count(*)::int as n from teacher_messages where teacher = ${user.name} and from_teacher = false and read_at is null`;
    items = [
      { href: "/teacher", label: "בית", icon: "home", exact: true },
      { href: "/teacher/lessons", label: "שיעורים פרטניים", icon: "lessons", badge: p[0].n || undefined },
      { href: "/teacher/messages", label: "הודעות", icon: "chat", badge: m[0].n || undefined },
    ];
  } else {
    const t = await sql`select count(*)::int as n from tickets where status = 'open'`;
    items = [
      { href: "/admin", label: "סקירה", icon: "home", exact: true },
      { href: "/admin/users", label: "משתמשים", icon: "users" },
      { href: "/admin/tickets", label: "פניות ותקלות", icon: "wrench", badge: t[0].n || undefined },
      { href: "/admin/broadcast", label: "הודעה כללית", icon: "megaphone" },
    ];
  }
  const sub = role === "student" ? `כיתה ${classLabelOf(user.cls)}` : role === "teacher" ? "מורה" : "הנהלה";
  const roleLabel = { student: "אזור תלמידים", teacher: "אזור מורים", admin: "אזור הנהלה" }[role];
  return <AppShell items={items} user={{ name: user.name, sub }} roleLabel={roleLabel}>{children}</AppShell>;
}

export function RoleFrame({ role, children }: { role: Role; children: ReactNode }) {
  return <Suspense fallback={<Loading />}><Frame role={role}>{children}</Frame></Suspense>;
}
