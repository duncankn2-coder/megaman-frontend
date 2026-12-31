import { NextRequest, NextResponse } from 'next/server';

interface SearchResultItem {
  id: string;
  title: string;
  subtitle?: string;
  href: string;
  badge?: string;
}

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get('q') || '').trim();
  if (q.length < 2) {
    return NextResponse.json({
      families: [],
      models: [],
      batteries: [],
      xchange: [],
    });
  }

  const payloadUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';
  const enc = encodeURIComponent(q);

  const safeFetchJson = async (url: string): Promise<any> => {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  };

  const [familiesData, productsData, skusData, batteriesData, xchangeData] = await Promise.all([
    safeFetchJson(
      `${payloadUrl}/api/families?where[or][0][name][like]=${enc}&where[or][1][description][like]=${enc}&limit=6&depth=0`
    ),
    safeFetchJson(
      `${payloadUrl}/api/products?where[name][like]=${enc}&limit=6&depth=1`
    ),
    safeFetchJson(
      `${payloadUrl}/api/skus?where[or][0][name][like]=${enc}&where[or][1][modelNumber][like]=${enc}&limit=6&depth=1`
    ),
    safeFetchJson(
      `${payloadUrl}/api/batteries?where[and][0][status][equals]=published&where[and][1][or][0][code][like]=${enc}&where[and][1][or][1][modelName][like]=${enc}&limit=4&depth=0`
    ),
    safeFetchJson(
      `${payloadUrl}/api/xchange-series?where[and][0][status][equals]=published&where[and][1][seriesName][like]=${enc}&limit=4&depth=0`
    ),
  ]);

  // 1. Families
  const families: SearchResultItem[] = (familiesData?.docs || []).map((f: any) => ({
    id: String(f.id),
    title: String(f.name || ''),
    subtitle: f.description ? String(f.description).slice(0, 100) : undefined,
    href: `/families/${encodeURIComponent(f.slug || f.id)}`,
    badge: 'Family',
  }));

  // Helper to resolve parent family slug for matched products/SKUs
  const productIdsToResolve = new Set<string>();
  for (const p of productsData?.docs || []) {
    if (p?.id) productIdsToResolve.add(String(p.id));
  }
  for (const s of skusData?.docs || []) {
    const pid = typeof s?.product === 'object' && s.product !== null ? s.product.id : s?.product;
    if (pid) productIdsToResolve.add(String(pid));
  }

  const familyByProductId = new Map<string, { slug: string; name: string }>();
  if (productIdsToResolve.size > 0) {
    const idsArr = Array.from(productIdsToResolve).slice(0, 12);
    await Promise.all(
      idsArr.map(async (pid) => {
        const famRes = await safeFetchJson(
          `${payloadUrl}/api/families?where[or][0][products][contains]=${encodeURIComponent(pid)}&where[or][1][accessoryProducts][contains]=${encodeURIComponent(pid)}&depth=0&limit=1`
        );
        const fam = famRes?.docs?.[0];
        if (fam && (fam.slug || fam.id)) {
          familyByProductId.set(pid, {
            slug: String(fam.slug || fam.id),
            name: String(fam.name || ''),
          });
        }
      })
    );
  }

  // 2. Models & SKUs (deduplicated)
  const models: SearchResultItem[] = [];
  const seenModelKeys = new Set<string>();

  for (const s of skusData?.docs || []) {
    const mmCode = String(s.name || '').trim();
    const modelNo = String(s.modelNumber || (typeof s.product === 'object' ? s.product?.name : '') || '').trim();
    const pid = typeof s.product === 'object' && s.product !== null ? String(s.product.id || '') : String(s.product || '');
    const fam = pid ? familyByProductId.get(pid) : undefined;
    const key = `${mmCode.toLowerCase()}|${modelNo.toLowerCase()}`;
    if (!mmCode || seenModelKeys.has(key)) continue;
    seenModelKeys.add(key);

    const anchorVal = mmCode || modelNo;
    models.push({
      id: `sku-${s.id}`,
      title: mmCode,
      subtitle: [modelNo, fam?.name].filter(Boolean).join(' · ') || undefined,
      href: fam
        ? `/families/${encodeURIComponent(fam.slug)}?model=${encodeURIComponent(anchorVal)}`
        : pid
        ? `/products/${encodeURIComponent(pid)}/datasheet?sku=${encodeURIComponent(mmCode)}`
        : `/products?search=${encodeURIComponent(mmCode)}`,
      badge: 'MM Code',
    });
  }

  for (const p of productsData?.docs || []) {
    const name = String(p.name || '').trim();
    const pid = String(p.id || '');
    const fam = pid ? familyByProductId.get(pid) : undefined;
    const key = `prod|${name.toLowerCase()}`;
    if (!name || seenModelKeys.has(key)) continue;
    seenModelKeys.add(key);

    models.push({
      id: `prod-${pid}`,
      title: name,
      subtitle: fam?.name || p.description?.slice(0, 80) || undefined,
      href: fam
        ? `/families/${encodeURIComponent(fam.slug)}?model=${encodeURIComponent(name)}`
        : `/products/${encodeURIComponent(pid)}/datasheet`,
      badge: 'Model',
    });
  }

  // 3. Batteries
  const batteries: SearchResultItem[] = (batteriesData?.docs || []).map((b: any) => {
    const code = String(b.batteryModelNo || b.code || '');
    return {
      id: `bat-${b.id}`,
      title: code,
      subtitle: b.modelName || b.chemistry || undefined,
      href: `/batteries/${encodeURIComponent(code)}`,
      badge: 'Battery',
    };
  });

  // 4. Xchange Info
  const xchange: SearchResultItem[] = (xchangeData?.docs || []).map((x: any) => ({
    id: `xc-${x.id}`,
    title: String(x.seriesName || x.slug || ''),
    subtitle: x.subtitle || undefined,
    href: `/xchange/${encodeURIComponent(x.slug || x.id)}`,
    badge: 'Xchange',
  }));

  return NextResponse.json({
    families,
    models: models.slice(0, 8),
    batteries,
    xchange,
  });
}
