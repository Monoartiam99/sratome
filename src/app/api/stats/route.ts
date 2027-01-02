import {NextResponse} from 'next/server';
import {DEFAULT_AGENCY_STATS, getAgencyStats} from '../../../db/queries.ts';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const stats = await getAgencyStats();
    return NextResponse.json({
      clientsCount: stats.clientsCount,
      revenueLakhs: stats.revenueLakhs,
    });
  } catch {
    console.warn('Agency stats DB unavailable; serving default verified stats.');
    return NextResponse.json({
      clientsCount: DEFAULT_AGENCY_STATS.clientsCount,
      revenueLakhs: DEFAULT_AGENCY_STATS.revenueLakhs,
      fallback: true,
    });
  }
}
