'use client';

export default function TopBar({ months, activeMonth, onMonthChange, onRefresh, loading, fetchedAt }) {
  return (
    <div className="border-b border-ink-100 bg-white/90 backdrop-blur sticky top-0 z-20">
      <div className="max-w-[1400px] mx-auto px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white text-sm font-bold">G</div>
          <div>
            <div className="text-sm font-semibold text-ink-800 leading-tight">Growth Funnel Intelligence</div>
            <div className="text-[11px] text-ink-400 leading-tight">
              {fetchedAt ? `Synced ${new Date(fetchedAt).toLocaleTimeString()}` : 'Live from Google Sheets'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {months.length > 0 && (
            <div className="flex items-center gap-1 bg-ink-50 rounded-full p-1 border border-ink-200">
              {months.map((m) => (
                <button
                  key={m}
                  onClick={() => onMonthChange(m)}
                  className={`pill-btn ${activeMonth === m ? 'active' : ''}`}
                >
                  {m}
                </button>
              ))}
            </div>
          )}
          <button
            onClick={onRefresh}
            disabled={loading}
            className="pill-btn bg-white border-ink-200 text-ink-600 hover:border-brand-300 hover:text-brand-700 disabled:opacity-50"
          >
            {loading ? 'Refreshing…' : '↻ Refresh'}
          </button>
        </div>
      </div>
    </div>
  );
}
