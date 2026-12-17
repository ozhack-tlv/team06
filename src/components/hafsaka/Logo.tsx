// The OzPro logo (public/ozpro-logo.png).
export function Logo({ small = false, size }: { light?: boolean; small?: boolean; iconOnly?: boolean; size?: number }) {
  const s = size ?? (small ? 48 : 104);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/ozpro-logo.png" alt="OzPro" width={s} height={s} className="rounded-[22%] shadow-lg" style={{ width: s, height: s, objectFit: "cover" }} />
  );
}
