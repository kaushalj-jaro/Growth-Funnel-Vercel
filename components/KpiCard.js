export default function KpiCard({ label, value, sub, tone = 'brand' }) {
  const toneMap = {
    brand: 'text-brand-600',
    green: 'text-emerald-600',
    amber: 'text-amber-600',
    red:   'text-rose-600',
    slate: 'text-ink-700',
  };
  return (
    <div className="card px-5 py-4 min-w-[150px]">
      <div className="text-[11px] font-medium uppercase tracking-wide text-ink-400 mb-1">{label}</div>
      <div className={`text-2xl font-bold ${toneMap[tone] || toneMap.brand}`}>{value}</div>
      {sub && <div className="text-[11px] text-ink-400 mt-0.5">{sub}</div>}
    </div>
  );
}
