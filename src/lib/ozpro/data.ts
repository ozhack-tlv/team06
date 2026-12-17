// OzPro data: the real timetable of all 36 classes and the events sheet of each grade.
// Scraped from the school's timetable site and the "events" Google Sheet (17.12.2026).
import timetableJson from "@/data/timetable.json";
import eventsJson from "@/data/events.json";

export type Lesson = { s: string; r?: string; t?: string };
export type Change = { k: string; t: string };
export type ClassEvent = { d: string; t: string; h?: string; r?: string };
export type ClassData = {
  id: number;
  tt: Record<string, Record<string, Lesson[]>>; // day (0=Sunday) -> hour -> lessons
  ch: Record<string, Record<string, { ch: Change[] }>>; // date -> hour -> changes
  ex: ClassEvent[];
  ev: ClassEvent[];
};
export type SheetEvent = { d: string; t: string; k: string; c: "all" | number[] };

export const DATA = timetableJson as unknown as Record<string, ClassData>;
export const SHEET = eventsJson as unknown as Record<string, SheetEvent[]>;
