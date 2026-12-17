import { connection } from "next/server";
import { getUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import type { LfComment, LfItem } from "@/lib/ozpro/lostfound";

// GET /api/lostfound → all items (newest first) with their comments.
export async function GET() {
  await connection(); // always read fresh data from the database
  if (!(await getUser())) return Response.json({ error: "לא מחובר" }, { status: 401 });
  try {
    const items = await sql`
      select id, title, description, location, to_char(found_on, 'YYYY-MM-DD') as found_on,
             posted_by, icon, color, image, status
      from lf_items
      order by created_at desc, id desc
      limit 100`;
    const comments = await sql`
      select id, item_id, author, body, to_char(written_on, 'YYYY-MM-DD') as written_on
      from lf_comments
      order by created_at, id`;

    const byItem: Record<number, LfComment[]> = {};
    for (const c of comments) {
      (byItem[Number(c.item_id)] ??= []).push({ id: Number(c.id), author: c.author, body: c.body, date: c.written_on });
    }
    const result: LfItem[] = items.map((i) => ({
      id: Number(i.id),
      title: i.title,
      description: i.description,
      location: i.location,
      date: i.found_on,
      postedBy: i.posted_by,
      icon: i.icon,
      color: i.color,
      image: i.image,
      status: i.status,
      comments: byItem[Number(i.id)] ?? [],
    }));
    return Response.json({ items: result });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
