'use client';

import { useEffect, useMemo, useState } from 'react';
import TopBar from '@/components/TopBar';
import NavTabs from '@/components/NavTabs';
import OverviewTab from '@/components/OverviewTab';
import SheetExplorerTab from '@/components/SheetExplorerTab';
import WebsiteCampaignsTab from '@/components/WebsiteCampaignsTab';
import ProductAnalysisTab from '@/components/ProductAnalysisTab';
import DailyTrackerTab from '@/components/DailyTrackerTab';

const TABS = [
  { id: 'overview', label: 'Overview', icon: '📊' },
  { id: 'branches', label: 'Branches', icon: '🏢' },
  { id: 'universities', label: 'Universities', icon: '🎓' },
  { id: 'pr', label: 'PR', icon: '📰' },
  { id: 'whatsapp', label: 'WhatsApp', icon: '💬' },
  { id: 'aimeeting', label: 'AI Meeting', icon: '🤖' },
  { id: 'website', label: 'Website', icon: '🌐' },
  { id: 'livechat', label: 'Live Chat', icon: '💬' },
  { id: 'rdmpl', label: 'RDMPL', icon: '📞' },
  { id: 'websitecampaigns', label: 'Website Campaigns', icon: '🎯' },
  { id: 'products', label: 'Product Analysis', icon: '📦' },
  { id: 'subsource', label: 'Subsource', icon: '🧩' },
  { id: 'dailytracker', label: 'Daily Tracker', icon: '📅' },
];

const SOURCE_TAB_MAP = {
  pr: 'PR Dashboard',
  whatsapp: 'Whatsapp Dashboard',
  aimeeting: 'AI Meeting Dashboard',
  website: 'Website Dashboard',
  livechat: 'Live Chat Dashboard',
  rdmpl: 'RDMPL Dashboard',
};

export default function Page() {
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeMonth, setActiveMonth] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/data', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load data');
      setPayload(json);
      const months = Object.keys(json.monthly || {});
      setActiveMonth((prev) => (prev && months.includes(prev)) ? prev : months[months.length - 1]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const months = useMemo(() => Object.keys(payload?.monthly || {}), [payload]);
  const monthData = payload?.monthly?.[activeMonth] || {};
  const dailyForMonth = payload?.daily?.[activeMonth] || null;

  return (
    <div className="min-h-screen bg-white">
      <TopBar
        months={months}
        activeMonth={activeMonth}
        onMonthChange={setActiveMonth}
        onRefresh={fetchData}
        loading={loading}
        fetchedAt={payload?.fetchedAt}
      />
      <NavTabs tabs={TABS} active={activeTab} onChange={setActiveTab} />

      <main className="max-w-[1400px] mx-auto px-6 py-6">
        {loading && !payload && (
          <div className="text-center py-24 text-ink-400 text-sm">Loading live data from Google Sheets…</div>
        )}

        {error && (
          <div className="card px-5 py-6 border-rose-200 bg-rose-50 text-rose-700 text-sm">
            <div className="font-semibold mb-1">Couldn't load data</div>
            <div>{error}</div>
            <div className="mt-2 text-xs text-rose-500">
              Check that your service account env vars and sheet IDs are set correctly (see README.md).
            </div>
          </div>
        )}

        {payload && !error && (
          <>
            {activeTab === 'overview' && <OverviewTab monthData={monthData} />}

            {activeTab === 'branches' && (
              <SheetExplorerTab title="Enhanced Branch Report" description={`Branch-level breakdown — ${activeMonth}`} rows={monthData['Enhanced Branch Report']} />
            )}
            {activeTab === 'universities' && (
              <SheetExplorerTab title="Enhanced University Report" description={`University-level breakdown — ${activeMonth}`} rows={monthData['Enhanced University Report']} />
            )}
            {activeTab === 'subsource' && (
              <SheetExplorerTab title="Subsource Dashboard" description={`Subsource breakdown — ${activeMonth}`} rows={monthData['Subsource Dashboard']} />
            )}

            {['pr', 'whatsapp', 'aimeeting', 'website', 'livechat', 'rdmpl'].includes(activeTab) && (
              <SheetExplorerTab
                title={SOURCE_TAB_MAP[activeTab]}
                description={`Source-level funnel — ${activeMonth}`}
                rows={monthData[SOURCE_TAB_MAP[activeTab]]}
              />
            )}

            {activeTab === 'websitecampaigns' && <WebsiteCampaignsTab rows={monthData['Website Campaign Dashboard']} />}
            {activeTab === 'products' && <ProductAnalysisTab rows={monthData['Product Dashboard']} />}
            {activeTab === 'dailytracker' && <DailyTrackerTab dailyForMonth={dailyForMonth} month={activeMonth} />}
          </>
        )}
      </main>
    </div>
  );
}
