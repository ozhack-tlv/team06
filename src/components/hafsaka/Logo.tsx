// Brand mark: a rounded tile with a "pause" bar pair and a lime dot, plus the name.
export function Logo({ light = false, small = false, iconOnly = false }: { light?: boolean; small?: boolean; iconOnly?: boolean }) {
  const s = small ? 32 : 44;
  return (
    <span className="inline-flex items-center gap-3">
      <svg width={s} height={s} viewBox="0 0 44 44" role="img" aria-label="הפסקה">
        <rect width="44" height="44" rx="14" fill="#A99AFF" />
        <rect x="14" y="12" width="6" height="20" rx="3" fill="#191A2B" />
        <rect x="24" y="12" width="6" height="20" rx="3" fill="#191A2B" />
        <circle cx="35" cy="9" r="4" fill="#D9EF78" />
      </svg>
      {!iconOnly && <span className={"font-black tracking-tight " + (small ? "text-xl " : "text-2xl ") + (light ? "text-white" : "text-navy")}>הפסקה</span>}
    </span>
  );
}
