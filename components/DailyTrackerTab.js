'use client';

import { useMemo, useState } from 'react';
import ChartCard from './ChartCard';
import DataTable from './DataTable';
import KpiCard from './KpiCard';
import { computeFunnelTotals, fmt, pct, toNumber } from '@/lib/format';
import { TOOLTIP_THEME } from '@/lib/chartSetup';

const SOURCE_TABS = [
  { tab: 'Overall_Dashboard', label: 'Overall' },
  { tab: 'Track_PR', label: 'PR' },
  { tab: 'Track_WhatsApp', label: 'WhatsApp' },
  { tab: 'Track_AIMeeting', label: 'AI Meeting' },
  { tab: 'Track_Website', label: 'Website' },
  { tab: 'Track_LiveChat', label: 'Live Chat' },
];

function findDateKey(row) {
  if (!row) return null;
  if ('Snapshot Date' in row) return 'Snapshot Date';
  return Object.keys(row).find((k) => /date/i.test(k)) || null;
}

export default function DailyTrackerTab({ dailyForMonth, month }) {
  const [source, setSource] = useState('Overall_Dashboard');

  const rows = dailyForMonth?.[source] || [];
  const dateKey = findDateKey(rows[0]);

  const sorted = useMemo(() => {
    if (!dateKey) return rows;
    return [...rows].sort((a, b) => String(a[dateKey]).localeCompare(String(b[dateKey])));
  }, [rows, dateKey]);

  const totals = computeFunnelTotals(sorted);

  const labels = sorted.map((r) => (dateKey ? String(r[dateKey]).slice(5) : ''));
  const lineOpts = {
    plugins: { legend: { labels: { boxWidth: 10 } }, tooltip: TOOLTIP_THEME },
    scales: { x: { grid: { display: false }, ticks: { maxTicksLimit: 10 } }, y: { grid: { color: '#f1f5f9' } } },
  };

  const deliveredData = {
    labels,
    datasets: [
      { label: 'Delivered', data: sorted.map((r) => toNumber(r['Delivered'])), borderColor: '#2563eb', backgroundColor: 'rgba(37,99,235,.1)', tension: 0.35, fill: true },
      { label: 'Workable', data: sorted.map((r) => toNumber(r['Workable'])), borderColor: '#06b6d4', tension: 0.35, fill: false },
      { label: 'Fresh', data: sorted.map((r) => toNumber(r['Fresh'])), borderColor: '#16a34a', tension: 0.35, fill: false },
    ],
  };

  const admData = {
    labels,
    datasets: [
      { label: 'Prospects', data: sorted.map((r) => toNumber(r['Prospect'] ?? r['Prospects'])), borderColor: '#f59e0b', tension: 0.35, fill: false },
      { label: 'Admissions', data: sorted.map((r) => toNumber(r['Total Adm'] ?? r['Admissions'])), borderColor: '#7c3aed', tension: 0.35, fill: false },
    ],
  };

  const cvrData = {
    labels,
    datasets: [{ label: 'CVR %', data: sorted.map((r) => +toNumber(r['CVR %']).toFixed(2)), borderColor: '#16a34a', tension: 0.35, fill: false }],
  };

  const junkData = {
    labels,
    datasets: [{ label: 'Junk %', data: sorted.map((r) => +toNumber(r['Junk %']).toFixed(2)), borderColor: '#ef4444', tension: 0.35, fill: false }],
  };

  const columns = rows[0]
    ? Object.keys(rows[0]).map((k) => ({ key: k, label: k, numeric: /delivered|workable|prospect|fresh|junk|adm|cvr/i.test(k) }))
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {SOURCE_TABS.map((s) => (
          <button
            key={s.tab}
            onClick={() => setSource(s.tab)}
            className={`pill-btn ${source === s.tab ? 'active' : ''}`}
          >
            {s.label}
          </button>
        ))}
        {!month && <span className="text-xs text-ink-400 ml-2">No Daily Tracker sheet configured for this month yet.</span>}
      </div>

      {sorted.length === 0 ? (
        <div className="card px-5 py-10 text-center text-ink-400 text-sm">
          No daily tracker rows found for <strong>{SOURCE_TABS.find((s) => s.tab === source)?.label}</strong> in {month || 'the selected month'}.
          Confirm the tracker sheet ID is set in <code>.env.local</code> / Vercel env vars and shared with the service account.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <KpiCard label="Delivered" value={fmt(totals.delivered)} />
            <KpiCard label="Workable" value={fmt(totals.workable)} tone="slate" />
            <KpiCard label="Prospect" value={fmt(totals.prospect)} tone="slate" />
            <KpiCard label="Fresh" value={fmt(totals.fresh)} tone="slate" />
            <KpiCard label="Junk" value={fmt(totals.junk)} tone="red" sub={pct(totals.junkPct, 1)} />
            <KpiCard label="Admissions" value={fmt(totals.totalAdm)} tone="green" sub={`CVR ${pct(totals.cvr)}`} />
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <ChartCard title="Delivered / Workable / Fresh Trend" type="line" data={deliveredData} options={lineOpts} dot="#2563eb" />
            <ChartCard title="Prospects & Admissions Trend" type="line" data={admData} options={lineOpts} dot="#7c3aed" />
            <ChartCard title="CVR % Trend" type="line" data={cvrData} options={{ ...lineOpts, plugins: { ...lineOpts.plugins, legend: { display: false } } }} dot="#16a34a" />
            <ChartCard title="Junk % Trend" type="line" data={junkData} options={{ ...lineOpts, plugins: { ...lineOpts.plugins, legend: { display: false } } }} dot="#ef4444" />
          </div>

          <DataTable rows={sorted} columns={columns} title="Daily Log" filename={`Daily_Tracker_${source}_${month || ''}`} />
        </>
      )}
    </div>
  );
}
