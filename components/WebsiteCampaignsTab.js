'use client';

import { useMemo, useState } from 'react';
import KpiCard from './KpiCard';
import ChartCard from './ChartCard';
import DataTable from './DataTable';
import { fmt, pct, toNumber } from '@/lib/format';
import { TOOLTIP_THEME } from '@/lib/chartSetup';

export default function WebsiteCampaignsTab({ rows }) {
  const [source, setSource] = useState('');
  const [segment, setSegment] = useState('');

  const normalized = useMemo(() => (rows || []).map((r) => ({
    url: String(r['Campaign URL'] || '').trim(),
    segment: String(r['Segment'] || '').trim(),
    source: String(r['Source'] || '').trim(),
    delivered: toNumber(r['Delivered']),
    workable: toNumber(r['Workable']),
    prospect: toNumber(r['Prospect']),
    fresh: toNumber(r['Fresh']),
    junk: toNumber(r['Junk']),
    totalAdm: toNumber(r['Total Adm']),
    cvr: toNumber(r['CVR %']),
  })), [rows]);

  const sources = useMemo(() => [...new Set(normalized.map((r) => r.source).filter(Boolean))], [normalized]);
  const segments = useMemo(() => [...new Set(normalized.map((r) => r.segment).filter(Boolean))], [normalized]);

  const filtered = normalized.filter((r) =>
    (!source || r.source === source) && (!segment || r.segment === segment)
  );

  const totalLeads = filtered.reduce((a, r) => a + r.delivered, 0);
  const totalAdm = filtered.reduce((a, r) => a + r.totalAdm, 0);
  const avgCvr = totalLeads > 0 ? (totalAdm / totalLeads) * 100 : 0;

  const top15 = [...filtered].sort((a, b) => b.delivered - a.delivered).slice(0, 15);
  const barData = {
    labels: top15.map((r) => (r.url.length > 30 ? r.url.slice(0, 30) + '…' : r.url || '(untitled)')),
    datasets: [{ label: 'Delivered', data: top15.map((r) => r.delivered), backgroundColor: '#2563eb', borderRadius: 4 }],
  };

  const columns = [
    { key: 'url', label: 'Campaign URL' },
    { key: 'source', label: 'Source' },
    { key: 'segment', label: 'Segment' },
    { key: 'delivered', label: 'Delivered', numeric: true },
    { key: 'workable', label: 'Workable', numeric: true },
    { key: 'prospect', label: 'Prospect', numeric: true },
    { key: 'fresh', label: 'Fresh', numeric: true },
    { key: 'junk', label: 'Junk', numeric: true },
    { key: 'totalAdm', label: 'Total Adm', numeric: true },
    { key: 'cvr', label: 'CVR %', numeric: true, render: (r) => pct(r.cvr) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <select value={source} onChange={(e) => setSource(e.target.value)} className="text-xs px-3 py-1.5 rounded-md border border-ink-200">
          <option value="">All Sources</option>
          {sources.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={segment} onChange={(e) => setSegment(e.target.value)} className="text-xs px-3 py-1.5 rounded-md border border-ink-200">
          <option value="">All Segments</option>
          {segments.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <KpiCard label="Campaigns" value={fmt(filtered.length)} />
        <KpiCard label="Total Leads" value={fmt(totalLeads)} />
        <KpiCard label="Total Admissions" value={fmt(totalAdm)} tone="green" sub={`CVR ${pct(avgCvr)}`} />
      </div>

      <ChartCard
        title="Top 15 Campaigns by Leads"
        data={barData}
        dot="#2563eb"
        height={360}
        options={{
          indexAxis: 'y',
          plugins: { legend: { display: false }, tooltip: TOOLTIP_THEME },
          scales: { x: { grid: { color: '#f1f5f9' } }, y: { grid: { display: false }, ticks: { font: { size: 10 } } } },
        }}
      />

      <DataTable rows={filtered} columns={columns} title="Campaign Detail" filename="Website_Campaigns" />
    </div>
  );
}
