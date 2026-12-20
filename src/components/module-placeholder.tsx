export function ModulePlaceholder({
  title,
  phase,
}: {
  title: string;
  phase: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6">
      <h1 className="text-xl font-bold text-slate-900">{title}</h1>
      <p className="mt-2 text-sm text-slate-500">
        Modul ini akan dibangun pada <span className="font-semibold">{phase}</span>{" "}
        (lihat task.md).
      </p>
    </div>
  );
}
