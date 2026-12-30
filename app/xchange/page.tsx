import { Metadata } from 'next';
import XchangeListClient, { XchangeSeriesSummary } from './XchangeListClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Xchange Info | Luminaire Service Portal | MEGAMAN®',
  description:
    'Access compatible Xchange replaceable light source modules, user manuals, and technical service documentation for MEGAMAN® Xchange series luminaires.',
};

function getMediaUrl(media: any): string | null {
  if (!media) return null;
  const baseUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';
  if (typeof media === 'string') {
    if (media.startsWith('http') || media.startsWith('//')) return media;
    return `${baseUrl}/media/${media}`;
  }
  if (media.url) {
    if (media.url.startsWith('http') || media.url.startsWith('//')) return media.url;
    return `${baseUrl}${media.url.startsWith('/') ? media.url : '/' + media.url}`;
  }
  if (media.filename) {
    return `${baseUrl}/media/${media.filename}`;
  }
  return null;
}

async function getPublishedXchangeSeries(): Promise<XchangeSeriesSummary[]> {
  try {
    const payloadUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';
    const res = await fetch(
      `${payloadUrl}/api/xchange-series?where[status][equals]=published&limit=200&depth=1&sort=seriesName`,
      { cache: 'no-store' }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data.docs || []).map((doc: any) => ({
      id: String(doc.id),
      slug: String(doc.slug || doc.id),
      seriesName: String(doc.seriesName || doc.slug || ''),
      subtitle: doc.subtitle || undefined,
      badgeText: doc.badgeText || undefined,
      imageUrl: getMediaUrl(doc.image),
      modelNos: Array.isArray(doc.models)
        ? Array.from(
            new Set(
              doc.models.flatMap((m: any) => {
                const fromRel = Array.isArray(m?.luminaireModels)
                  ? m.luminaireModels
                      .map((p: any) => (typeof p === 'object' && p?.name ? String(p.name).trim() : ''))
                      .filter(Boolean)
                  : [];
                const manual = m?.modelNo ? [String(m.modelNo).trim()] : [];
                return fromRel.length > 0 ? fromRel : manual;
              })
            )
          )
        : [],
    }));
  } catch (err) {
    console.error('Error fetching Xchange series list:', err);
    return [];
  }
}

export default async function XchangeInfoPage() {
  const seriesList = await getPublishedXchangeSeries();
  return <XchangeListClient seriesList={seriesList} />;
}
