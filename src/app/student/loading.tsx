export default function Loading() {
  return (
    <div className="mx-auto max-w-5xl space-y-4 p-6">
      <div className="skeleton h-32" />
      <div className="grid gap-4 sm:grid-cols-3"><div className="skeleton h-28" /><div className="skeleton h-28" /><div className="skeleton h-28" /></div>
    </div>
  );
}
