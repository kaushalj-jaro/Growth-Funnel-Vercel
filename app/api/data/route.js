import { NextResponse } from 'next/server';
import { loadPayloadFromNeon } from '@/lib/neonData';

// ═══════════════════════════════════════════════════════════
// GET /api/data
// Queries Neon directly, live, on every request. No Google
// Sheets, no Apps Script, no sync step — Neon is the only
// source of truth now.
// ═══════════════════════════════════════════════════════════
export async function GET() {
  try {
    const payload = await loadPayloadFromNeon();
    return NextResponse.json(payload, {
      headers: { 'Cache-Control': 's-maxage=60, stale-while-revalidate=30' },
    });
  } catch (err) {
    console.error('loadPayloadFromNeon error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
