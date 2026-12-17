import "../ozpro.css";
import { DATA } from "@/lib/ozpro/data";
import { nt } from "@/lib/ozpro/logic";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "כניסה · הפסקה" };

// All teacher names that appear in the real timetable.
function teacherNames() {
  const set = new Set<string>();
  for (const c of Object.values(DATA)) for (const d in c.tt) for (const h in c.tt[d]) c.tt[d][h].forEach((l) => { const t = nt(l.t); if (t) set.add(t); });
  return [...set].sort((a, b) => a.localeCompare(b, "he"));
}

export default function LoginPage() {
  return <LoginForm teachers={teacherNames()} />;
}
