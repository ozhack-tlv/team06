import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { PageTitle } from "@/components/hafsaka/ui";
import { NotificationList, type Note } from "./NotificationList";

export const metadata = { title: "התראות · הפסקה" };

export default async function NotificationsPage() {
  const u = await requireUser("student");
  const rows = await sql`select id, kind, title, body, link, important, saved, read_at is not null as read, to_char(created_at at time zone 'Asia/Jerusalem', 'DD.MM · HH24:MI') as at from notifications where user_id = ${u.id} order by created_at desc limit 100`;
  const notes: Note[] = rows.map((r) => ({ id: Number(r.id), kind: r.kind, title: r.title, body: r.body, link: r.link, important: r.important, saved: r.saved, read: r.read, at: r.at }));
  return (<><PageTitle title="מרכז התראות" sub="הודעות ממורים, שיעורים פרטניים, אישורים ועוד, במקום אחד" /><NotificationList initial={notes} /></>);
}
