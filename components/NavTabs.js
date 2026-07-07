'use client';

export default function NavTabs({ tabs, active, onChange }) {
  return (
    <div className="border-b border-ink-100 bg-white">
      <div className="max-w-[1400px] mx-auto px-6 flex gap-1 overflow-x-auto">
        {tabs.map((t) => (
          <div
            key={t.id}
            className={`nav-tab ${active === t.id ? 'active' : ''}`}
            onClick={() => onChange(t.id)}
          >
            {t.icon} {t.label}
          </div>
        ))}
      </div>
    </div>
  );
}
