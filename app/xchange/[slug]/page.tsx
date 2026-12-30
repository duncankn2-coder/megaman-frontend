import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import XchangePortalClient, { XchangeSeriesPortalData } from './XchangePortalClient';

export const dynamic = 'force-dynamic';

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

async function getXchangeSeriesBySlug(slug: string): Promise<any | null> {
  try {
    let decodedSlug = slug;
    try {
      decodedSlug = decodeURIComponent(slug);
    } catch {
      decodedSlug = slug;
    }

    const payloadUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';
    const res = await fetch(
      `${payloadUrl}/api/xchange-series?where[slug][equals]=${encodeURIComponent(decodedSlug)}&depth=2&limit=1`,
      { cache: 'no-store' }
    );
    if (res.ok) {
      const data = await res.json();
      if (data.docs?.[0]) return data.docs[0];
    }

    // Case-insensitive fallback
    const allRes = await fetch(
      `${payloadUrl}/api/xchange-series?where[status][equals]=published&depth=2&limit=200`,
      { cache: 'no-store' }
    );
    if (allRes.ok) {
      const allData = await allRes.json();
      const target = decodedSlug.trim().toLowerCase();
      const found = (allData.docs || []).find(
        (doc: any) => (doc.slug || '').trim().toLowerCase() === target
      );
      if (found) return found;
    }

    return null;
  } catch (err) {
    console.error('Error fetching Xchange series by slug:', err);
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = await getXchangeSeriesBySlug(slug);
  if (!doc || doc.status === 'draft') {
    return { title: 'Xchange Series Not Found | MEGAMAN®' };
  }
  return {
    title: `${doc.seriesName} | Xchange Service Portal | MEGAMAN®`,
    description: `Compatible Xchange light sources, user manuals, and technical support for MEGAMAN® ${doc.seriesName}.`,
  };
}

export default async function XchangeSeriesPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = await getXchangeSeriesBySlug(slug);

  if (!doc || doc.status === 'draft') {
    notFound();
  }

  const portalData: XchangeSeriesPortalData = {
    id: String(doc.id),
    slug: String(doc.slug || doc.id),
    seriesName: String(doc.seriesName || doc.slug || ''),
    subtitle: doc.subtitle || undefined,
    badgeText: doc.badgeText || 'Serviceable luminaire',
    imageUrl: getMediaUrl(doc.image),
    models: Array.isArray(doc.models)
      ? doc.models.map((m: any) => ({
          id: m.id ? String(m.id) : undefined,
          modelNo: String(m.modelNo || '').trim(),
          modelSummary: m.modelSummary || undefined,
          compatibleLightSources: Array.isArray(m.compatibleLightSources)
            ? m.compatibleLightSources
                .map((ls: any) => {
                  if (!ls) return null;
                  const prod = ls.product && typeof ls.product === 'object' ? ls.product : null;
                  const moduleCode = String(prod?.name || ls.moduleCode || '').trim();
                  if (!moduleCode) return null;

                  let autoSummary = '';
                  if (!ls.moduleName && prod) {
                    const specs = prod.specifications || {};
                    const power = specs.on_mode_power_w || prod.power;
                    const cct = specs.correlated_colour_temperature || specs.cct_k || prod.colourTemperature;
                    const cri = specs.ra || specs.cri;
                    const parts: string[] = [];
                    if (power) parts.push(`${String(power).replace(/\s*w$/i, '')}W`);
                    if (cct) {
                      const cctStr = String(cct).trim();
                      if (/^\d{8,16}$/.test(cctStr) && cctStr.length % 4 === 0) {
                        const chunks: string[] = [];
                        for (let i = 0; i < cctStr.length; i += 4) chunks.push(`${cctStr.slice(i, i + 4)}K`);
                        parts.push(chunks.join('/'));
                      } else {
                        parts.push(cctStr.includes('K') ? cctStr : `${cctStr}K`);
                      }
                    }
                    if (cri) parts.push(`CRI ${cri}`);
                    autoSummary = parts.join(' · ');
                  }

                  const prodId = prod?.id ? String(prod.id) : (typeof ls.product === 'string' ? ls.product : '');
                  const datasheetUrl =
                    getMediaUrl(ls.datasheet) ||
                    getMediaUrl(prod?.datasheetPdf) ||
                    (prodId ? `/products/${encodeURIComponent(prodId)}/datasheet` : null);

                  return {
                    id: ls.id ? String(ls.id) : undefined,
                    moduleCode,
                    moduleName: ls.moduleName || autoSummary || undefined,
                    notes: ls.notes || undefined,
                    imageUrl: getMediaUrl(ls.image) || getMediaUrl(prod?.images),
                    datasheetUrl,
                  };
                })
                .filter(Boolean)
            : [],
          userManuals: Array.isArray(m.userManuals)
            ? m.userManuals
                .map((um: any) => {
                  const fileUrl = getMediaUrl(um?.file);
                  if (!fileUrl) return null;
                  return {
                    id: um.id ? String(um.id) : undefined,
                    title: String(um.title || 'User Manual'),
                    fileUrl,
                    notes: um.notes || undefined,
                  };
                })
                .filter(Boolean)
            : [],
          replacementDrivers: Array.isArray(m.replacementDrivers)
            ? m.replacementDrivers
                .filter((d: any) => d && d.driverModel)
                .map((d: any) => ({
                  id: d.id ? String(d.id) : undefined,
                  driverModel: String(d.driverModel),
                  driverSpecs: d.driverSpecs || undefined,
                  fileUrl: getMediaUrl(d.file),
                }))
            : [],
        }))
      : [],
    technicalSupport: {
      email: doc.technicalSupport?.email || 'info@megaman.cc',
      phone: doc.technicalSupport?.phone || undefined,
      website: doc.technicalSupport?.website || 'https://megaman.cc',
      notes:
        doc.technicalSupport?.notes ||
        'For installation assistance, compatible Xchange spare modules, or warranty enquiries, please contact MEGAMAN® technical support.',
    },
  };

  return <XchangePortalClient series={portalData} />;
}
