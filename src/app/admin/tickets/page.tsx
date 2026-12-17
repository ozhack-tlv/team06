import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { PageTitle } from "@/components/hafsaka/ui";
import { AdminTickets, type AdminTicket } from "./AdminTickets";

export const metadata = { title: "פניות ותקלות · הנהלה" };

export default async function Page() {
  await requireUser("admin");
  // Only the first name and class are shown to staff, not the full student record.
  const rows = await sql`
    select t.id, t.kind, t.place, t.title, t.body, t.status, t.admin_note, t.created_at, u.name, u.cls
    from tickets t join users u on u.id = t.student_id
    order by (t.status = 'done'), t.created_at desc limit 100`;
  const tickets: AdminTicket[] = rows.map((r) => ({ id: Number(r.id), kind: r.kind, place: r.place, title: r.title, body: r.body, status: r.status, note: r.admin_note, at: new Date(r.created_at).toISOString(), who: `${r.name}${r.cls ? " · " + r.cls : ""}` }));
  return (<><PageTitle title="פניות ותקלות" sub="סימון סטטוס וכתיבת תגובה. התלמיד מקבל התראה." /><AdminTickets tickets={tickets} /></>);
}
