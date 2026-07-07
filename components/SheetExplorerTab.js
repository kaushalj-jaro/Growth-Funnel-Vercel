'use client';

import KpiCard from './KpiCard';
import DataTable from './DataTable';
import { computeFunnelTotals, fmt, pct, toNumber } from '@/lib/format';

function detectColumns(rows) {
  if (!rows || rows.length === 0) return [];
  const keys = Object.keys(rows[0]);
  return keys.map((key) => {
    const sample = rows.slice(0, 25).map((r) => r[key]).filter((v) => v !== '' && v !== null && v !== undefined);
    const numeric = sample.length > 0 && sample.every((v) => Number.isFinite(toNumber(v)) && /^-?\d/.test(String(v).trim()));
    return { key, label: key, numeric };
  });
}

const FUNNEL_KEYS = ['Delivered', 'Workable', 'Prospect', 'Fresh', 'Junk', 'Total Adm'];

export default function SheetExplorerTab({ title, description, rows }) {
  const columns = detectColumns(rows);
  const hasFunnelShape = columns.some((c) => FUNNEL_KEYS.includes(c.key));
  const totals = hasFunnelShape ? computeFunnelTotals(rows) : null;

  return (
    <div className="space-y-6">
      <div>
        <div className="text-lg font-semibold text-ink-800">{title}</div>
        {description && <div className="text-sm text-ink-400 mt-0.5">{description}</div>}
      </div>

      {totals && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <KpiCard label="Delivered" value={fmt(totals.delivered)} />
          <KpiCard label="Workable" value={fmt(totals.workable)} tone="slate" />
          <KpiCard label="Prospect" value={fmt(totals.prospect)} tone="slate" />
          <KpiCard label="Fresh" value={fmt(totals.fresh)} tone="slate" />
          <KpiCard label="Junk" value={fmt(totals.junk)} tone="red" sub={pct(totals.junkPct, 1)} />
          <KpiCard label="Admissions" value={fmt(totals.totalAdm)} tone="green" sub={`CVR ${pct(totals.cvr)}`} />
        </div>
      )}

      {rows && rows.length > 0 ? (
        <DataTable rows={rows} columns={columns} title={`${title} — Detail`} filename={title.replace(/\s+/g, '_')} />
      ) : (
        <div className="card px-5 py-10 text-center text-ink-400 text-sm">
          No rows found for this tab in the selected month's workbook.
        </div>
      )}
    </div>
  );
}
