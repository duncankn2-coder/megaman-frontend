import { Metadata } from 'next';
import BatteriesListClient, { BatterySummaryItem } from './BatteriesListClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Battery Information | MEGAMAN® Architectural Lighting',
  description:
    'EU Battery Regulation (EU) 2023/1542 battery specifications, EU Declarations of Conformity, and waste battery management information for MEGAMAN® emergency lighting.',
};

async function getPublishedBatteries(): Promise<BatterySummaryItem[]> {
  try {
    const payloadUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';
    const res = await fetch(
      `${payloadUrl}/api/batteries?where[status][equals]=published&limit=200&depth=1&sort=code`,
      { cache: 'no-store' }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return data.docs || [];
  } catch (err) {
    console.error('Error fetching batteries list:', err);
    return [];
  }
}

export default async function BatteriesPage() {
  const batteries = await getPublishedBatteries();
  return <BatteriesListClient batteries={batteries} />;
}
