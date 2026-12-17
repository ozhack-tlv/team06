"use server";
// Server actions for lost and found: they run on the server, so the database is never reached from the browser.
import { audit, getUser } from "@/lib/auth";
import { classLabelOf } from "@/lib/hafsaka/format";
import { sql } from "@/lib/db";
import { MAX_IMAGE_CHARS } from "./lostfound";

const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);
const clip = (s: unknown, max: number) => String(s ?? "").trim().slice(0, max);

export async function createLfItem(input: {
  title: string; description: string; location: string; date: string; image: string | null;
}): Promise<{ error?: string }> {
  const u = await getUser();
  if (!u) return { error: "יש להתחבר." };
  const title = clip(input.title, 100), location = clip(input.location, 100);
  const description = clip(input.description, 500), postedBy = u.role === "student" ? `${u.name}, ${classLabelOf(u.cls)}` : u.name, date = clip(input.date, 10);
  if (!title || !location) return { error: "נא למלא לפחות כותרת ומיקום." };
  if (!postedBy || !isDate(date)) return { error: "חסרים פרטים." };

  let image: string | null = null;
  if (input.image) {
    if (!/^data:image\/(jpeg|png|webp);base64,/.test(input.image)) return { error: "הקובץ חייב להיות תמונה." };
    if (input.image.length > MAX_IMAGE_CHARS) return { error: "התמונה גדולה מדי." };
    image = input.image;
  }

  await sql`
    insert into lf_items (title, description, location, found_on, posted_by, image)
    values (${title}, ${description}, ${location}, ${date}, ${postedBy}, ${image})`;
  await audit(u.id, "lf.create", title);
  return {};
}

export async function addLfComment(itemId: number, body: string, date: string): Promise<void> {
  const u = await getUser();
  if (!u) return;
  const a = u.role === "student" ? `${u.name}, ${classLabelOf(u.cls)}` : u.name, b = clip(body, 500), d = clip(date, 10);
  if (!a || !b || !isDate(d)) return;
  await sql`insert into lf_comments (item_id, author, body, written_on) values (${itemId}, ${a}, ${b}, ${d})`;
}

// "Owner found" <-> "still looking".
export async function toggleLfStatus(itemId: number): Promise<void> {
  if (!(await getUser())) return;
  await sql`
    update lf_items set status = case when status = 'open' then 'claimed' else 'open' end
    where id = ${itemId}`;
}
