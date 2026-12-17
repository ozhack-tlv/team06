import "../../ozpro.css";
import { requireUser } from "@/lib/auth";
import { OzApp } from "@/components/ozpro/OzApp";
import { PageTitle } from "@/components/hafsaka/ui";

export const metadata = { title: "הלוח שלי · הפסקה" };

// The personal board (timetable, exams, grades, practice plan, Moed B, teacher chat, lost and found, AI helper).
export default async function OzproPage() {
  const u = await requireUser("student");
  return (
    <>
      <PageTitle title="הלוח שלי" sub="מערכת שעות, מבחנים, ציונים, מועד ב׳, צ׳אט עם מורים ואבדות ומציאות" />
      <OzApp initial={{ name: u.name, cls: u.cls!, grade: u.grade!, level: u.level, sel: u.sel }} />
    </>
  );
}
