import type { ReactNode } from "react";
import { Inbox } from "lucide-react";

export function PageTitle({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="rise mb-6 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-3xl font-black sm:text-4xl">{title}</h1>{sub && <p className="mt-1 text-mist">{sub}</p>}</div>
      {action}
    </div>
  );
}
export function Empty({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="grid place-items-center gap-2 rounded-3xl border-2 border-dashed border-line py-10 text-center">
      <span className="grid size-12 place-items-center rounded-2xl bg-cream-2"><Inbox className="size-6 text-mist" /></span>
      <b>{title}</b>{hint && <span className="text-sm text-mist">{hint}</span>}
    </div>
  );
}
export const STATUS: Record<string, { label: string; cls: string }> = {
  pending: { label: "ממתין לאישור", cls: "badge-coral" },
  approved: { label: "אושר", cls: "badge-lime" },
  rejected: { label: "נדחה", cls: "badge-mist" },
  proposed: { label: "הוצע מועד חלופי", cls: "badge-lilac" },
};
export const StatusBadge = ({ s }: { s: string }) => <span className={"badge " + (STATUS[s]?.cls ?? "badge-mist")}>{STATUS[s]?.label ?? s}</span>;
