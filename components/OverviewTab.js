'use client';

import KpiCard from './KpiCard';
import ChartCard from './ChartCard';
import { computeFunnelTotals, fmt, pct } from '@/lib/format';
import { TOOLTIP_THEME } from '@/lib/chartSetup';

const SOURCE_TABS = [
  { tab: 'PR Dashboard', label: 'PR' },
  { tab: 'Whatsapp Dashboard', label: 'WhatsApp' },
  { tab: 'AI Meeting Dashboard', label: 'AI Meeting' },
  { tab: 'Website Dashboard', label: 'Website' },
  { tab: 'Live Chat Dashboard', label: 'Live Chat' },
  { tab: 'RDMPL Dashboard', label: 'RDMPL' },
];

export default function OverviewTab({ monthData }) {
  const overallRows = monthData?.['Overall Dashboard'] || [];
  const totals = computeFunnelTotals(overallRows);

  const perSource = SOURCE_TABS.map((s) => ({
    label: s.label,
    ...computeFunnelTotals(monthData?.[s.tab] || []),
  }));

  const barData = {
    labels: perSource.map((s) => s.label),
    datasets: [
      { label: 'Delivered', data: perSource.map((s) => s.delivered), backgroundColor: '#93c5fd', borderRadius: 4 },
      { label: 'Admissions', data: perSource.map((s) => s.totalAdm), backgroundColor: '#2563eb', borderRadius: 4 },
    ],
  };

  const cvrData = {
    labels: perSource.map((s) => s.label),
    datasets: [{
      label: 'CVR %',
      data: perSource.map((s) => +s.cvr.toFixed(2)),
      backgroundColor: perSource.map((s) => (s.cvr >= 5 ? '#16a34a' : s.cvr >= 2 ? '#f59e0b' : '#ef4444')),
      borderRadius: 4,
    }],
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <KpiCard label="Delivered" value={fmt(totals.delivered)} tone="brand" />
        <KpiCard label="Workable" value={fmt(totals.workable)} tone="slate" />
        <KpiCard label="Prospect" value={fmt(totals.prospect)} tone="slate" />
        <KpiCard label="Fresh" value={fmt(totals.fresh)} tone="slate" />
        <KpiCard label="Junk" value={fmt(totals.junk)} tone="red" sub={pct(totals.junkPct, 1)} />
        <KpiCard label="Admissions" value={fmt(totals.totalAdm)} tone="green" sub={`CVR ${pct(totals.cvr)}`} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <ChartCard
          title="Delivered vs Admissions by Source"
          data={barData}
          dot="#2563eb"
          options={{
            plugins: { legend: { position: 'top', labels: { boxWidth: 10 } }, tooltip: TOOLTIP_THEME },
            scales: { x: { grid: { display: false } }, y: { grid: { color: '#f1f5f9' } } },
          }}
        />
        <ChartCard
          title="CVR % by Source"
          data={cvrData}
          dot="#16a34a"
          options={{
            plugins: { legend: { display: false }, tooltip: TOOLTIP_THEME },
            scales: { x: { grid: { display: false } }, y: { grid: { color: '#f1f5f9' }, ticks: { callback: (v) => v + '%' } } },
          }}
        />
      </div>
    </div>
  );
}
