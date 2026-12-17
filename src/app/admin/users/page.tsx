import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { PageTitle } from "@/components/hafsaka/ui";
import { UsersTable, type Row } from "./UsersTable";

export const metadata = { title: "משתמשים · הנהלה" };

export default async function Page() {
  await requireUser("admin");
  const rows = await sql`select id, role, name, cls, to_char(last_seen_at at time zone 'Asia/Jerusalem','DD.MM.YY HH24:MI') as seen from users order by role, name limit 500`;
  const data: Row[] = rows.map((r) => ({ id: Number(r.id), role: r.role, name: r.name, cls: r.cls, seen: r.seen }));
  return (<><PageTitle title="ניהול משתמשים" sub="תלמידים, מורים והנהלה. הסרה מוחקת גם את הנתונים של המשתמש." /><UsersTable rows={data} /></>);
}
