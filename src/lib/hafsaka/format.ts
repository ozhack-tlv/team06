// Small formatting helpers shared by the server pages.
import { gl, gradeOf, numOf } from "@/lib/ozpro/logic";

export const classLabelOf = (cls: string | null) => (cls ? `${gl(gradeOf(cls))}${numOf(cls)}` : "");

/** "בוקר טוב" etc. by Israel time. */
export function greeting(now = new Date()) {
  const h = +new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Jerusalem" }).format(now) % 24;
  return h < 5 ? "לילה טוב" : h < 12 ? "בוקר טוב" : h < 18 ? "צהריים טובים" : "ערב טוב";
}
export const hebrewDate = (now = new Date()) =>
  new Intl.DateTimeFormat("he-IL-u-ca-hebrew", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jerusalem" }).format(now);
export const gregorianDate = (now = new Date()) =>
  new Intl.DateTimeFormat("he-IL", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Jerusalem" }).format(now);

/** Today's date and the current minute of the day, in Israel time. */
export function israelNow(now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(now).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, minutes: (+p.hour % 24) * 60 + +p.minute };
}
export const timeAgo = (iso: string, now = Date.now()) => {
  const m = Math.round((now - new Date(iso).getTime()) / 60000);
  return m < 1 ? "עכשיו" : m < 60 ? `לפני ${m} דק׳` : m < 1440 ? `לפני ${Math.round(m / 60)} שעות` : `לפני ${Math.round(m / 1440)} ימים`;
};
