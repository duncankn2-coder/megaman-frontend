import { cache } from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import FamilyDetailClient from './FamilyDetailClient';
import { getSiteContext } from '../../utils/siteContext';

export const dynamic = 'force-dynamic';

interface Product {
  id: string;
  name: string;
  description?: string;
  categories: { id: string; name: string }[];
  images?: { url: string; alt?: string; filename?: string };
  colour?: string;
  power?: string;
  colourTemperature?: string;
  specifications?: Record<string, unknown> | null;
  symbols?: SymbolItem[] | null;
  userManual?: any;
  lightSpectrumGraph?: any;
  lightSpectrumGraphs?: any[];
  photometryIes?: any;
  photometryIesFiles?: any[];
  photometricPolarDiagram?: any;
  photometricPolarDiagrams?: any[];
  beamAngleDiagram?: any;
  beamAngleDiagrams?: any[];
}

interface MediaItem {
  id: string;
  url: string;
  alt?: string;
  filename?: string;
  type: 'image' | 'video';
  description?: string;
}

interface SymbolItem {
  id: string;
  name: string;
  icon?: { url: string; alt?: string; filename?: string } | null;
  isHighlighted?: boolean;
}

interface Family {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  media: MediaItem[];
  products: Product[];
  accessoryProducts?: Product[];
  userManual?: any;
  dismantleInstructionPdf?: any;
  lineDrawing?: any;
  lightSpectrumGraph?: any;
  spectrumImage?: any;
  lightSpectrumGraphs?: any[];
  photometryLdt?: any;
  photometryIes?: any;
  photometryIesFiles?: any[];
  photometricPolarDiagrams?: any[];
  beamAngleDiagrams?: any[];
  features?: { id?: string; feature: string }[];
  symbols?: SymbolItem[];
  layout?: any[];
  selectedParameters?: string[];
  datasheet?: any;
  accessories?: any[];
}

const getFamily = cache(async function getFamily(idOrSlug: string): Promise<Family | null> {
  try {
    let decodedIdOrSlug = idOrSlug;
    try {
      decodedIdOrSlug = decodeURIComponent(idOrSlug);
    } catch {
      decodedIdOrSlug = idOrSlug;
    }

    const payloadUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';
    // 1. Try finding by readable slug first
    const slugRes = await fetch(`${payloadUrl}/api/families?where[slug][equals]=${encodeURIComponent(decodedIdOrSlug)}&depth=2`, {
      cache: 'no-store',
    });
    if (slugRes.ok) {
      const data = await slugRes.json();
      if (data.docs && data.docs.length > 0) {
        return data.docs[0];
      }
    }
    // 2. Fallback to direct ID fetch for backward compatibility
    const response = await fetch(`${payloadUrl}/api/families/${encodeURIComponent(decodedIdOrSlug)}?depth=2`, {
      cache: 'no-store',
    });
    if (response.status === 404) {
      return null;
    }
    if (!response.ok) {
      throw new Error(`Failed to fetch family: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching family:', error);
    return null;
  }
});

export async function generateMetadata({
  params
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const resolvedParams = await params;
  const family = await getFamily(resolvedParams.id);

  if (!family) {
    return {
      title: 'Series Not Found | MEGAMAN®',
    };
  }

  return {
    title: `${family.name} Series | MEGAMAN® Architectural Lighting`,
    description: family.description || `Explore the technical configurations, photometrics and specifications of the MEGAMAN® ${family.name} series downlights.`,
  };
}

async function fetchSkusByProductIds(productIds: string[], productsById: Map<string, any>): Promise<any[]> {
  if (productIds.length === 0) return [];
  try {
    const payloadUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';
    const queryParams = productIds.map((id, idx) => `where[product][in][${idx}]=${encodeURIComponent(id)}`).join('&');
    const res = await fetch(`${payloadUrl}/api/skus?${queryParams}&limit=1000&depth=1`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    const productsByName = new Map<string, any>();
    for (const p of productsById.values()) {
      if (p?.name) {
        productsByName.set(String(p.name).trim().toLowerCase(), p);
      }
      const custModel = p?.specifications?.customer_model_no_new;
      if (custModel) {
        productsByName.set(String(custModel).trim().toLowerCase(), p);
      }
    }
    return (data.docs || []).map((sku: any) => {
      const rawProdId = typeof sku.product === 'object' && sku.product !== null ? sku.product.id : sku.product;
      const populatedProd = rawProdId ? productsById.get(String(rawProdId)) : null;
      const specModel =
        sku?.specifications?.customer_model_no_new ||
        sku?.specifications?.new_erp_model_no ||
        sku?.specifications?.model_number;
      const specProduct = specModel
        ? productsByName.get(String(specModel).trim().toLowerCase()) || null
        : null;
      return {
        ...sku,
        ...(populatedProd ? { product: populatedProd } : {}),
        ...(specProduct ? { specProduct } : {}),
      };
    });
  } catch (err) {
    console.error('Error fetching SKUs in FamilyDetailPage:', err);
    return [];
  }
}

async function fetchAllSymbols(): Promise<any[]> {
  try {
    const payloadUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';
    const res = await fetch(`${payloadUrl}/api/symbols?limit=1000&depth=1`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.docs || [];
  } catch (err) {
    console.error('Error fetching symbols in FamilyDetailPage:', err);
    return [];
  }
}

export default async function FamilyDetailPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = await params;
  const [family, siteContext] = await Promise.all([
    getFamily(resolvedParams.id),
    getSiteContext(),
  ]);

  if (!family) {
    notFound();
  }

  const matchesSite = (item: any): boolean => {
    if (!item || typeof item !== 'object') return true;
    if (!Array.isArray(item.sites) || item.sites.length === 0) {
      return siteContext !== 'hk';
    }
    return item.sites.includes(siteContext);
  };

  const filteredFamily: any = {
    ...family,
    products: (family.products || []).filter(matchesSite),
    accessoryProducts: Array.isArray((family as any).accessoryProducts)
      ? (family as any).accessoryProducts.filter(matchesSite)
      : (family as any).accessoryProducts,
    layout: Array.isArray((family as any).layout)
      ? (family as any).layout.map((block: any) =>
          block && Array.isArray(block.products)
            ? { ...block, products: block.products.filter(matchesSite) }
            : block
        )
      : (family as any).layout,
  };

  const accessoryIdSet = new Set<string>(
    (filteredFamily.accessoryProducts || [])
      .map((p: any) => (typeof p === 'object' && p?.id ? String(p.id) : String(p)))
      .filter(Boolean)
  );

  const mainProducts = (filteredFamily.products || []).filter(
    (p: any) => typeof p === 'object' && p !== null && !accessoryIdSet.has(String(p.id))
  );
  const mainProductIds = mainProducts.map((p: any) => String(p.id));
  const mainProductsById = new Map<string, any>(mainProducts.map((p: any) => [String(p.id), p]));

  const accIdSet = new Set<string>();
  const accProductsById = new Map<string, any>();
  (filteredFamily.accessoryProducts || []).forEach((p: any) => {
    if (typeof p === 'object' && p?.id) {
      accIdSet.add(String(p.id));
      accProductsById.set(String(p.id), p);
    } else if (typeof p === 'string' && p) {
      accIdSet.add(p);
    }
  });
  (filteredFamily.accessories || []).forEach((acc: any) => {
    if (acc?.product) {
      const pid = typeof acc.product === 'object' && acc.product?.id ? String(acc.product.id) : String(acc.product);
      if (pid) accIdSet.add(pid);
    }
  });
  (filteredFamily.products || []).forEach((p: any) => {
    if (p && typeof p === 'object' && p.id) {
      accProductsById.set(String(p.id), p);
    }
  });
  const accProductIds = Array.from(accIdSet);

  const [rawInitialSkus, rawInitialAccessorySkus, initialSymbols] = await Promise.all([
    fetchSkusByProductIds(mainProductIds, mainProductsById),
    fetchSkusByProductIds(accProductIds, accProductsById),
    fetchAllSymbols(),
  ]);

  // Guard against SKUs mis-linked to an active product when their spec model belongs to a site-excluded product
  const excludedProductNames = new Set<string>(
    [...(family.products || []), ...((family as any).accessoryProducts || [])]
      .filter((p: any) => typeof p === 'object' && p !== null && !matchesSite(p) && p.name)
      .map((p: any) => String(p.name).trim().toLowerCase())
  );

  const isSkuAllowedForSite = (sku: any): boolean => {
    const specModel =
      sku?.specifications?.customer_model_no_new ||
      sku?.specifications?.new_erp_model_no ||
      sku?.specifications?.model_number;
    if (specModel && excludedProductNames.has(String(specModel).trim().toLowerCase())) {
      return false;
    }
    return true;
  };

  const initialSkus = rawInitialSkus.filter(isSkuAllowedForSite);
  const initialAccessorySkus = rawInitialAccessorySkus.filter(isSkuAllowedForSite);

  return (
    <FamilyDetailClient
      family={filteredFamily}
      initialSkus={initialSkus}
      initialAccessorySkus={initialAccessorySkus}
      initialSymbols={initialSymbols}
    />
  );
}
