import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import XchangePortalClient, {
  XchangeLightSourceItem,
  XchangeModelEntry,
  XchangeSeriesPortalData,
} from './XchangePortalClient';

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

function buildProductSummary(prod: any): string {
  if (!prod || typeof prod !== 'object') return '';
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
  return parts.join(' · ');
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

async function resolveFamilySlugMap(productIds: string[]): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  const uniqueIds = Array.from(new Set(productIds.filter(Boolean)));
  if (uniqueIds.length === 0) return map;

  try {
    const payloadUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';
    await Promise.all(
      uniqueIds.map(async (pid) => {
        try {
          const res = await fetch(
            `${payloadUrl}/api/families?where[or][0][products][contains]=${encodeURIComponent(pid)}&where[or][1][accessoryProducts][contains]=${encodeURIComponent(pid)}&depth=0&limit=1`,
            { cache: 'no-store' }
          );
          if (!res.ok) return;
          const data = await res.json();
          const fam = data?.docs?.[0];
          if (fam && (fam.slug || fam.id)) {
            map.set(pid, String(fam.slug || fam.id));
          }
        } catch {
          // Ignore individual lookup errors
        }
      })
    );
  } catch {
    // Ignore
  }
  return map;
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
    title: `${doc.seriesName} | Xchange Info | MEGAMAN®`,
    description: `Compatible Xchange light sources and user manuals for MEGAMAN® ${doc.seriesName}.`,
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

  // Collect all compatible module product IDs so we can link each module to its family page
  const moduleProductIds: string[] = [];
  if (Array.isArray(doc.models)) {
    for (const m of doc.models) {
      if (Array.isArray(m?.compatibleModules)) {
        for (const p of m.compatibleModules) {
          if (p && typeof p === 'object' && p.id) moduleProductIds.push(String(p.id));
          else if (typeof p === 'string') moduleProductIds.push(p);
        }
      }
      if (Array.isArray(m?.compatibleLightSources)) {
        for (const ls of m.compatibleLightSources) {
          const p = ls?.product;
          if (p && typeof p === 'object' && p.id) moduleProductIds.push(String(p.id));
          else if (typeof p === 'string') moduleProductIds.push(p);
        }
      }
    }
  }
  const familySlugByProductId = await resolveFamilySlugMap(moduleProductIds);

  const buildModuleItem = (
    prod: any,
    overrides?: { id?: string; moduleCode?: string; moduleName?: string; notes?: string; image?: any; datasheet?: any }
  ): XchangeLightSourceItem | null => {
    const prodObj = prod && typeof prod === 'object' ? prod : null;
    const moduleCode = String(prodObj?.name || overrides?.moduleCode || '').trim();
    if (!moduleCode) return null;

    const prodId = prodObj?.id ? String(prodObj.id) : typeof prod === 'string' ? prod : '';
    const familySlug =
      (prodObj?.families && typeof prodObj.families === 'object' && prodObj.families.slug
        ? String(prodObj.families.slug)
        : '') || (prodId ? familySlugByProductId.get(prodId) || '' : '');

    const productUrl = familySlug
      ? `/families/${encodeURIComponent(familySlug)}?model=${encodeURIComponent(moduleCode)}`
      : prodId
      ? `/products/${encodeURIComponent(prodId)}/datasheet`
      : null;

    const datasheetUrl =
      getMediaUrl(overrides?.datasheet) ||
      getMediaUrl(prodObj?.datasheetPdf) ||
      (prodId ? `/products/${encodeURIComponent(prodId)}/datasheet` : null);

    return {
      id: overrides?.id || prodId || moduleCode,
      moduleCode,
      moduleName: overrides?.moduleName || buildProductSummary(prodObj) || undefined,
      notes: overrides?.notes || undefined,
      imageUrl: getMediaUrl(overrides?.image) || getMediaUrl(prodObj?.images),
      datasheetUrl,
      productUrl,
    };
  };

  // Expand each models group (which can hold multiple selected luminaire products) into selectable Model No. entries
  const expandedModels: XchangeModelEntry[] = [];
  if (Array.isArray(doc.models)) {
    for (const m of doc.models) {
      const compatibleLightSources: XchangeLightSourceItem[] = [];

      if (Array.isArray(m?.compatibleModules)) {
        for (const p of m.compatibleModules) {
          const item = buildModuleItem(p);
          if (item) compatibleLightSources.push(item);
        }
      }

      // Backward compatibility if any earlier rows used compatibleLightSources array
      if (compatibleLightSources.length === 0 && Array.isArray(m?.compatibleLightSources)) {
        for (const ls of m.compatibleLightSources) {
          const item = buildModuleItem(ls?.product, {
            id: ls?.id ? String(ls.id) : undefined,
            moduleCode: ls?.moduleCode,
            moduleName: ls?.moduleName,
            notes: ls?.notes,
            image: ls?.image,
            datasheet: ls?.datasheet,
          });
          if (item) compatibleLightSources.push(item);
        }
      }

      const userManuals = Array.isArray(m?.userManuals)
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
        : [];

      const userManualImages = Array.isArray(m?.userManualImages)
        ? m.userManualImages
            .map((imgItem: any) => {
              const imageUrl = getMediaUrl(imgItem?.image);
              if (!imageUrl) return null;
              return {
                id: imgItem.id ? String(imgItem.id) : undefined,
                title: imgItem.title ? String(imgItem.title) : undefined,
                imageUrl,
                notes: imgItem.notes || undefined,
              };
            })
            .filter(Boolean)
        : [];

      const instructionVideos = Array.isArray(m?.instructionVideos)
        ? m.instructionVideos
            .filter((vid: any) => vid && typeof vid.youtubeUrl === 'string' && vid.youtubeUrl.trim())
            .map((vid: any) => ({
              id: vid.id ? String(vid.id) : undefined,
              title: String(vid.title || 'Instruction Video'),
              youtubeUrl: String(vid.youtubeUrl).trim(),
              notes: vid.notes || undefined,
            }))
        : [];

      const replacementDrivers = Array.isArray(m?.replacementDrivers)
        ? m.replacementDrivers
            .filter((d: any) => d && d.driverModel)
            .map((d: any) => ({
              id: d.id ? String(d.id) : undefined,
              driverModel: String(d.driverModel),
              driverSpecs: d.driverSpecs || undefined,
              fileUrl: getMediaUrl(d.file),
            }))
        : [];

      const selectedLuminaires = Array.isArray(m?.luminaireModels)
        ? m.luminaireModels.filter((p: any) => p && typeof p === 'object' && p.name)
        : [];

      if (selectedLuminaires.length > 0) {
        for (const lum of selectedLuminaires) {
          expandedModels.push({
            id: `${m.id || 'grp'}-${lum.id || lum.name}`,
            modelNo: String(lum.name).trim(),
            modelSummary: m.modelSummary || buildProductSummary(lum) || undefined,
            compatibleLightSources,
            userManuals,
            userManualImages,
            instructionVideos,
            replacementDrivers,
          });
        }
      } else if (m?.modelNo && String(m.modelNo).trim()) {
        expandedModels.push({
          id: m.id ? String(m.id) : String(m.modelNo).trim(),
          modelNo: String(m.modelNo).trim(),
          modelSummary: m.modelSummary || undefined,
          compatibleLightSources,
          userManuals,
          userManualImages,
          instructionVideos,
          replacementDrivers,
        });
      }
    }
  }

  const portalData: XchangeSeriesPortalData = {
    id: String(doc.id),
    slug: String(doc.slug || doc.id),
    seriesName: String(doc.seriesName || doc.slug || ''),
    subtitle: doc.subtitle || undefined,
    badgeText: doc.badgeText || 'Serviceable luminaire',
    imageUrl: getMediaUrl(doc.image),
    models: expandedModels,
  };

  return <XchangePortalClient series={portalData} />;
}
