'use client';

import { useMemo, useState } from 'react';
import { exportRowsToCSV, fmt, toNumber } from '@/lib/format';

/**
 * Generic table for any array-of-objects dataset. Auto-detects
 * numeric columns for right-alignment + number formatting, and
 * supports click-to-sort, free-text search, and CSV export —
 * same UX as the sortable tables in the original dashboard.
 */
export default function DataTable({ rows, columns, title, filename = 'export', pageSize = 100 }) {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState({ col: columns[0]?.key, dir: 'asc' });
  const [visibleCount, setVisibleCount] = useState(pageSize);

  const filtered = useMemo(() => {
    if (!search.trim()) return rows;
    const q = search.toLowerCase();
    return rows.filter((r) =>
      columns.some((c) => String(r[c.key] ?? '').toLowerCase().includes(q))
    );
  }, [rows, search, columns]);

  const sorted = useMemo(() => {
    const col = columns.find((c) => c.key === sort.col);
    if (!col) return filtered;
    const arr = [...filtered];
    arr.sort((a, b) => {
      if (col.numeric) {
        const av = toNumber(a[col.key]), bv = toNumber(b[col.key]);
        return sort.dir === 'asc' ? av - bv : bv - av;
      }
      const av = String(a[col.key] ?? ''), bv = String(b[col.key] ?? '');
      return sort.dir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    });
    return arr;
  }, [filtered, sort, columns]);

  const visible = sorted.slice(0, visibleCount);

  const toggleSort = (key) => {
    setSort((s) => (s.col === key ? { col: key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { col: key, dir: 'desc' }));
  };

  return (
    <div className="card">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4 pb-3">
        <div className="card-title !p-0">{title}</div>
        <div className="flex items-center gap-2">
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setVisibleCount(pageSize); }}
            placeholder="Search…"
            className="text-xs px-3 py-1.5 rounded-md border border-ink-200 focus:outline-none focus:ring-2 focus:ring-brand-200 w-52"
          />
          <button
            onClick={() => exportRowsToCSV(sorted, filename)}
            className="text-xs px-3 py-1.5 rounded-md border border-ink-200 text-ink-600 hover:border-brand-300 hover:text-brand-700"
          >
            ⬇ Export CSV
          </button>
        </div>
      </div>

      <div className="table-wrap mx-5 mb-5">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key} onClick={() => toggleSort(c.key)}>
                  {c.label} {sort.col === c.key ? (sort.dir === 'asc' ? '↑' : '↓') : ''}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr><td colSpan={columns.length} className="text-center py-6 text-ink-400">No rows match the current filters.</td></tr>
            ) : visible.map((r, i) => (
              <tr key={i}>
                {columns.map((c) => (
                  <td key={c.key} className={c.numeric ? 'text-right tabular-nums' : ''}>
                    {c.render ? c.render(r) : (c.numeric ? fmt(r[c.key]) : (r[c.key] ?? ''))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {visibleCount < sorted.length && (
        <div className="px-5 pb-4 -mt-2">
          <button
            onClick={() => setVisibleCount((v) => v + pageSize)}
            className="text-xs px-3 py-1.5 rounded-md border border-ink-200 text-brand-700 hover:bg-brand-50"
          >
            Show more ({sorted.length - visibleCount} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
