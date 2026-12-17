"use client";
// Navigation frame: right-hand sidebar (collapsible) on desktop, bottom bar on phones.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Bell, CalendarClock, ChevronsRight, ChevronsLeft, Home, Inbox, LayoutGrid, LogOut, Megaphone, MessageSquare, Users, Wrench } from "lucide-react";
import { logout } from "@/app/login/actions";
import { Logo } from "./Logo";

const ICONS = { home: Home, board: LayoutGrid, bell: Bell, lessons: CalendarClock, inbox: Inbox, users: Users, megaphone: Megaphone, chat: MessageSquare, wrench: Wrench } as const;
export type NavItem = { href: string; label: string; icon: keyof typeof ICONS; badge?: number; exact?: boolean };

export function AppShell({ items, user, roleLabel, children }: { items: NavItem[]; user: { name: string; sub: string }; roleLabel: string; children: ReactNode }) {
  const path = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const active = (i: NavItem) => (i.exact ? path === i.href : path === i.href || path.startsWith(i.href + "/"));

  return (
    <div className="bg-paper min-h-screen">
      {/* Desktop sidebar */}
      <aside className={"bg-grid-dark fixed inset-y-3 end-auto start-3 z-30 hidden flex-col rounded-[28px] p-3 text-white shadow-2xl transition-[width] duration-300 md:flex " + (collapsed ? "w-[76px]" : "w-[250px]")}>
        <div className={"flex items-center py-3 " + (collapsed ? "justify-center" : "px-2")}>{collapsed ? <Logo small light /> : <Logo light />}</div>
        {!collapsed && <span className="mx-2 mb-2 w-fit rounded-full bg-lilac/20 px-3 py-1 text-xs font-bold text-lilac">{roleLabel}</span>}
        <nav className="mt-1 flex flex-1 flex-col gap-1">
          {items.map((i) => {
            const Icon = ICONS[i.icon], on = active(i);
            return (
              <Link key={i.href} href={i.href} title={i.label} aria-current={on ? "page" : undefined}
                className={"group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 font-semibold transition " + (on ? "bg-lilac text-navy" : "text-white/75 hover:bg-white/10 hover:text-white") + (collapsed ? " justify-center" : "")}>
                <Icon className="size-5 shrink-0" />
                {!collapsed && <span>{i.label}</span>}
                {!!i.badge && <span className={"grid min-w-5 place-items-center rounded-full bg-coral px-1.5 text-[11px] font-black text-navy " + (collapsed ? "absolute -end-1 -top-1" : "ms-auto")}>{i.badge}</span>}
              </Link>
            );
          })}
        </nav>
        <div className="mt-2 rounded-2xl bg-white/8 p-3">
          {!collapsed && (
            <div className="mb-2 flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-lime font-black text-navy">{user.name[0]}</span>
              <div className="min-w-0"><div className="truncate font-bold">{user.name}</div><div className="truncate text-xs text-white/60">{user.sub}</div></div>
            </div>
          )}
          <form action={logout}><button className={"flex w-full items-center gap-2 rounded-xl px-2 py-2 text-sm text-white/70 transition hover:bg-white/10 hover:text-white " + (collapsed ? "justify-center" : "")} title="התנתקות"><LogOut className="size-4" />{!collapsed && "התנתקות"}</button></form>
          <button onClick={() => setCollapsed(!collapsed)} className="mt-1 flex w-full items-center justify-center rounded-xl py-1.5 text-white/50 transition hover:bg-white/10 hover:text-white" aria-label={collapsed ? "הרחבת התפריט" : "כיווץ התפריט"}>
            {collapsed ? <ChevronsLeft className="size-4" /> : <ChevronsRight className="size-4" />}
          </button>
        </div>
      </aside>

      <main className={"px-4 pb-28 pt-5 transition-[padding] duration-300 md:pb-10 md:pt-8 " + (collapsed ? "md:ps-[108px]" : "md:ps-[282px]") + " md:pe-8"}>
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>

      {/* Phone bottom bar */}
      <nav className="fixed inset-x-3 bottom-3 z-30 flex justify-around rounded-3xl bg-navy p-1.5 shadow-2xl md:hidden" aria-label="ניווט ראשי">
        {items.slice(0, 5).map((i) => {
          const Icon = ICONS[i.icon], on = active(i);
          return (
            <Link key={i.href} href={i.href} aria-current={on ? "page" : undefined}
              className={"relative flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-2xl py-2 text-[11px] font-bold transition " + (on ? "bg-lilac text-navy" : "text-white/70")}>
              <Icon className="size-5" /><span className="max-w-full truncate px-1">{i.label}</span>
              {!!i.badge && <span className="absolute end-3 top-1 grid min-w-4 place-items-center rounded-full bg-coral px-1 text-[10px] font-black text-navy">{i.badge}</span>}
            </Link>
          );
        })}
        <form action={logout} className="flex flex-1"><button className="flex w-full flex-col items-center gap-0.5 rounded-2xl py-2 text-[11px] font-bold text-white/70"><LogOut className="size-5" />יציאה</button></form>
      </nav>
    </div>
  );
}

