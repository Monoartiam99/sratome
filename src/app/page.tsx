import type {Metadata} from 'next';
import {DEFAULT_AGENCY_STATS, getAgencyStats} from '../db/queries.ts';
import {HomePage} from '../views/HomePage';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Sratome — Websites, Apps, AI and Growth',
  description:
    'Hello world, we are Sratome — a global digital growth agency crafting websites, mobile apps, AI creative, performance marketing, social media, and video production.',
};

export default async function Page() {
  let initialStats = {
    clientsCount: DEFAULT_AGENCY_STATS.clientsCount,
    revenueLakhs: DEFAULT_AGENCY_STATS.revenueLakhs,
  };

  try {
    const dbStats = await getAgencyStats();
    initialStats = {
      clientsCount: dbStats.clientsCount,
      revenueLakhs: dbStats.revenueLakhs,
    };
  } catch {
    // Gracefully render initial verified stats if database is temporarily unavailable
  }

  return <HomePage initialStats={initialStats} />;
}
