'use client';

import '@/lib/chartSetup';
import { Bar, Doughnut, Line } from 'react-chartjs-2';

const TYPE_MAP = { bar: Bar, doughnut: Doughnut, line: Line };

export default function ChartCard({ title, type = 'bar', data, options, height = 300, dot = '#2563eb' }) {
  const ChartComp = TYPE_MAP[type] || Bar;
  return (
    <div className="card">
      <div className="card-title">
        <span className="w-2 h-2 rounded-full inline-block" style={{ background: dot }} />
        {title}
      </div>
      <div className="px-5 pb-5" style={{ height }}>
        <ChartComp data={data} options={{ responsive: true, maintainAspectRatio: false, ...options }} />
      </div>
    </div>
  );
}
