'use client';

import { useMemo, useState } from 'react';
import KpiCard from './KpiCard';
import ChartCard from './ChartCard';
import DataTable from './DataTable';
import { fmt, pct, toNumber } from '@/lib/format';
import { TOOLTIP_THEME, BLUE_PALETTE } from '@/lib/chartSetup';

const SOURCES = ['PR', 'WhatsApp', 'AI Meeting', 'Website', 'Live Chat', 'RDMPL'];

export default function ProductAnalysisTab({ rows }) {
  const [source, setSource] = useState('');
  const [search, setSearch] = useState('');
  const [minLeads, setMinLeads] = useState(10);

  const normalized = useMemo(() => (rows || []).map((r) => ({
    source: String(r['Source'] || '').trim(),
    product: String(r['Product'] || '').trim(),
    delivered: toNumber(r['Delivered']),
    workable: toNumber(r['Workable']),
    prospect: toNumber(r['Prospect']),
    fresh: toNumber(r['Fresh']),
    junk: toNumber(r['Junk']),
    totalAdm: toNumber(r['Total Adm']),
    cvr: toNumber(r['CVR %']),
    junkPct: toNumber(r['Junk %']),
  })).filter((r) => r.delivered > 0), [rows]);

  const filtered = normalized.filter((r) => !source || r.source === source);

  const uniqueProducts = new Set(filtered.map((r) => r.product)).size;
  const totalLeads = filtered.reduce((a, r) => a + r.delivered, 0);
  const totalAdm = filtered.reduce((a, r) => a + r.totalAdm, 0);
  const avgCvr = totalLeads > 0 ? (totalAdm / totalLeads) * 100 : 0;

  const byProduct = {};
  filtered.forEach((r) => { byProduct[r.product] = (byProduct[r.product] || 0) + r.delivered; });
  const top15 = Object.entries(byProduct).sort((a, b) => b[1] - a[1]).slice(0, 15);
  const topBarData = {
    labels: top15.map(([p]) => (p.length > 30 ? p.slice(0, 30) + '…' : p)),
    datasets: [{ label: 'Leads', data: top15.map(([, v]) => v), backgroundColor: '#2563eb', borderRadius: 4 }],
  };

  const bySrc = {};
  filtered.forEach((r) => { bySrc[r.source || 'Unknown'] = (bySrc[r.source || 'Unknown'] || 0) + r.delivered; });
  const srcLabels = Object.keys(bySrc);
  const doughnutData = {
    labels: srcLabels,
    datasets: [{ data: srcLabels.map((k) => bySrc[k]), backgroundColor: BLUE_PALETTE, borderColor: '#fff', borderWidth: 2 }],
  };

  const tableRows = filtered
    .filter((r) => r.delivered >= minLeads)
    .filter((r) => !search || r.product.toLowerCase().includes(search.toLowerCase()));

  const columns = [
    { key: 'product', label: 'Product' },
    { key: 'source', label: 'Source' },
    { key: 'delivered', label: 'Delivered', numeric: true },
    { key: 'workable', label: 'Workable', numeric: true },
    { key: 'prospect', label: 'Prospect', numeric: true },
    { key: 'fresh', label: 'Fresh', numeric: true },
    { key: 'junk', label: 'Junk', numeric: true },
    { key: 'totalAdm', label: 'Total Adm', numeric: true },
    { key: 'cvr', label: 'CVR %', numeric: true, render: (r) => pct(r.cvr) },
    { key: 'junkPct', label: 'Junk %', numeric: true, render: (r) => pct(r.junkPct, 1) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <select value={source} onChange={(e) => setSource(e.target.value)} className="text-xs px-3 py-1.5 rounded-md border border-ink-200">
          <option value="">All Sources</option>
          {SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search product…"
          className="text-xs px-3 py-1.5 rounded-md border border-ink-200 w-56"
        />
        <select value={minLeads} onChange={(e) => setMinLeads(Number(e.target.value))} className="text-xs px-3 py-1.5 rounded-md border border-ink-200">
          <option value={0}>Any volume</option>
          <option value={5}>5+ leads</option>
          <option value={10}>10+ leads</option>
          <option value={25}>25+ leads</option>
          <option value={50}>50+ leads</option>
        </select>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <KpiCard label="Products" value={fmt(uniqueProducts)} />
        <KpiCard label="Total Leads" value={fmt(totalLeads)} />
        <KpiCard label="Admissions" value={fmt(totalAdm)} tone="green" />
        <KpiCard label="Avg CVR %" value={pct(avgCvr)} tone={avgCvr >= 5 ? 'green' : avgCvr >= 2 ? 'amber' : 'red'} />
      </div>

      <div className="grid lg:grid-cols-[3fr_2fr] gap-6">
        <ChartCard
          title="Top 15 Products by Leads"
          data={topBarData}
          dot="#2563eb"
          height={360}
          options={{
            indexAxis: 'y',
            plugins: { legend: { display: false }, tooltip: TOOLTIP_THEME },
            scales: { x: { grid: { color: '#f1f5f9' } }, y: { grid: { display: false }, ticks: { font: { size: 10 } } } },
          }}
        />
        <ChartCard
          title="Leads by Source"
          type="doughnut"
          data={doughnutData}
          dot="#60a5fa"
          height={360}
          options={{ plugins: { legend: { position: 'right' }, tooltip: TOOLTIP_THEME } }}
        />
      </div>

      <DataTable rows={tableRows} columns={columns} title="Product Detail" filename="Product_Analysis" />
    </div>
  );
}
