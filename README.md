# Growth Funnel Intelligence Dashboard — Neon-only Edition

Simplest possible architecture now:

```
Neon Postgres  →  Vercel app
(your data)       (reads Neon directly, live, on every page load)
```

No Google Sheets, no Apps Script, no sync job, no cron. Two places only:
**Neon** (where your data lives) and **Vercel** (where the site lives,
deployed via GitHub).

## Status: one thing still needed from you

`lib/neonData.js` is currently a placeholder. To finish it, run this once
in Neon's **SQL Editor** and send Claude the output:

```sql
SELECT table_name, column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
ORDER BY table_name, ordinal_position;
```

Also worth confirming: how is *month* represented? A column inside each
table (e.g. a `month` or `date` column covering May/June/July together),
or separate tables per month? Once known, every query in `lib/neonData.js`
gets written against your real table/column names — no guessing.

Everything below this point works already and doesn't depend on that
answer, so it's worth doing now while you wait.

---

## 1. Get your Neon connection string

1. [neon.tech](https://neon.tech) → your project → **Connection Details**.
2. Copy the connection string (prefer the **pooled** one if shown) —
   looks like `postgresql://user:pass@ep-xxxx.neon.tech/dbname?sslmode=require`.

## 2. Configure the app locally

1. Copy `.env.local.example` → `.env.local`.
2. Paste your connection string as `DATABASE_URL`.

## 3. Run it locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Right now you'll see
an empty dashboard — that's expected, since `lib/neonData.js` is still a
placeholder. If the page loads without a red error banner, your Neon
connection itself is working, which is worth confirming before deploying.

## 4. Push to GitHub

1. [github.com](https://github.com) → **New repository** → name it
   (e.g. `growth-dashboard`) → keep it **Private** → **Create repository**.
2. On the empty repo page, click **uploading an existing file**.
3. Drag in everything **inside** this `vercel-app` folder (not the folder
   itself — its contents: `app`, `components`, `lib`, `package.json`, etc.).
4. **Commit changes**.

## 5. Deploy on Vercel

1. [vercel.com](https://vercel.com) → sign in with GitHub → **Add New → Project**.
2. Import the repo you just created.
3. Expand **Environment Variables** → add `DATABASE_URL` (same value as
   your `.env.local`).
4. **Deploy**.

You'll get a live URL like `growth-dashboard.vercel.app`.

## 6. Once the schema is wired in

After you send the table/column list and I update `lib/neonData.js`:
1. Replace that one file in your GitHub repo (open it on github.com,
   click the pencil/edit icon, paste the new contents, commit).
2. Vercel auto-redeploys within about a minute of any GitHub commit —
   no extra step needed there.

## Why data changes show up automatically

Because the app queries Neon **live** on every page load (no caching
layer, no sync step), any change you make directly in Neon appears on
the dashboard the next time it's refreshed. This is the main benefit of
cutting out the sheets/sync layer — one less place for data to go stale.

## Project structure

```
app/
  api/data/route.js     ← queries Neon directly on every request
  layout.js
  page.js                ← main dashboard shell (tabs, month switcher)
  globals.css             ← white/blue theme
components/
  TopBar.js, NavTabs.js, KpiCard.js, ChartCard.js, DataTable.js
  OverviewTab.js, SheetExplorerTab.js
  WebsiteCampaignsTab.js, ProductAnalysisTab.js, DailyTrackerTab.js
lib/
  db.js                   ← Neon connection (@neondatabase/serverless)
  neonData.js             ← ⚠️ placeholder — needs your real schema
  format.js               ← number formatting + generic funnel aggregator
  chartSetup.js           ← Chart.js registration + blue theme defaults
```
