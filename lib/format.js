// ═══════════════════════════════════════════════════════════
// format.js — shared number/format helpers + a generic funnel
// aggregator that works across every "Delivered / Workable /
// Prospect / Fresh / Junk / Total Adm / CVR % / Junk %" shaped
// tab (Overall, PR, WhatsApp, AI Meeting, Website, Live Chat,
// RDMPL, Website Campaign, Product Dashboard all share this
// column family in the source Google Sheets).
// ═══════════════════════════════════════════════════════════

export function toNumber(v) {
  if (v === null || v === undefined || v === '') return 0;
  const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/[,%]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

export function fmt(n) {
  return toNumber(n).toLocaleString('en-IN');
}

export function pct(n, digits = 2) {
  return `${toNumber(n).toFixed(digits)}%`;
}

// Aliases so the same aggregator works regardless of small header
// differences between tabs (e.g. "Total Adm" vs "Admissions").
const FIELD_ALIASES = {
  delivered: ['Delivered', 'Delivered Leads', 'Leads'],
  workable:  ['Workable'],
  prospect:  ['Prospect', 'Prospects'],
  fresh:     ['Fresh'],
  junk:      ['Junk'],
  totalAdm:  ['Total Adm', 'Total Admissions', 'Admissions', 'Adm'],
};

function pickField(row, aliases) {
  for (const key of aliases) {
    if (row[key] !== undefined) return row[key];
  }
  return 0;
}

/**
 * Sums the standard funnel columns across a list of row objects
 * (regardless of which tab they came from) and derives CVR% / Junk%.
 */
export function computeFunnelTotals(rows = []) {
  const totals = { delivered: 0, workable: 0, prospect: 0, fresh: 0, junk: 0, totalAdm: 0 };
  rows.forEach((row) => {
    totals.delivered += toNumber(pickField(row, FIELD_ALIASES.delivered));
    totals.workable  += toNumber(pickField(row, FIELD_ALIASES.workable));
    totals.prospect  += toNumber(pickField(row, FIELD_ALIASES.prospect));
    totals.fresh     += toNumber(pickField(row, FIELD_ALIASES.fresh));
    totals.junk      += toNumber(pickField(row, FIELD_ALIASES.junk));
    totals.totalAdm  += toNumber(pickField(row, FIELD_ALIASES.totalAdm));
  });
  const cvr = totals.delivered > 0 ? (totals.totalAdm / totals.delivered) * 100 : 0;
  const junkPct = totals.delivered > 0 ? (totals.junk / totals.delivered) * 100 : 0;
  return { ...totals, cvr, junkPct };
}

export function exportRowsToCSV(rows, filename) {
  if (!rows || rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const escape = (v) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => escape(r[h])).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
