import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { PageTitle } from "@/components/hafsaka/ui";
import { TicketsClient, type TicketRow } from "./TicketsClient";

export const metadata = { title: "פניות ותקלות · הפסקה" };

export default async function Page() {
  const u = await requireUser("student");
  const rows = await sql`select id, kind, place, title, body, status, admin_note, created_at from tickets where student_id = ${u.id} order by created_at desc limit 50`;
  const tickets: TicketRow[] = rows.map((r) => ({ id: Number(r.id), kind: r.kind, place: r.place, title: r.title, body: r.body, status: r.status, note: r.admin_note, at: new Date(r.created_at).toISOString() }));
  return (<><PageTitle title="פניות ותקלות" sub="דיווח על תקלה בבית הספר או פנייה למזכירות. תקבלו התראה כשהפנייה תטופל." /><TicketsClient tickets={tickets} /></>);
}
