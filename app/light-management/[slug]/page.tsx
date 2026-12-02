import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import LightManagementClient, {
  LightManagementSiteContent,
  SystemDefaults,
} from '../LightManagementClient';
import { getSiteContext } from '../../utils/siteContext';

export const revalidate = 300;

const SYSTEM_CONFIGS: Record<string, SystemDefaults> = {
  'ingenium-matter': {
    slug: 'ingenium-matter',
    title: 'INGENIUM® Matter',
    subtitle: 'Smart Lighting Control System',
    description:
      'Universal smart lighting platform built on the Matter over Thread standard, seamlessly integrating with Apple Home, Google Home, Amazon Alexa, and SmartThings.',
    viewAllProductsUrl: '/products?category=Light%20Management&search=INGENIUM',
  },
  'infinite-iot-lighting': {
    slug: 'infinite-iot-lighting',
    title: 'Infinite IoT Lighting',
    subtitle: 'Connected Commercial Lighting Management',
    description:
      'Scalable wireless lighting management system delivering automated scheduling, occupancy and daylight harvesting, energy monitoring, and centralized control for commercial spaces.',
    viewAllProductsUrl: '/products?category=Light%20Management&search=Infinite',
  },
};

function hasSiteEntries(tab: LightManagementSiteContent | null | undefined): boolean {
  if (!tab || typeof tab !== 'object') return false;
  return Boolean(
    tab.heroTitle?.trim() ||
      tab.heroSubtitle?.trim() ||
      tab.heroDescription?.trim() ||
      tab.heroImage ||
      tab.brochurePdf ||
      (Array.isArray(tab.highlights) && tab.highlights.length > 0) ||
      (Array.isArray(tab.layout) && tab.layout.length > 0) ||
      (Array.isArray(tab.downloads) && tab.downloads.length > 0) ||
      (Array.isArray(tab.compatibleFamilies) && tab.compatibleFamilies.length > 0) ||
      (Array.isArray(tab.compatibleProducts) && tab.compatibleProducts.length > 0),
  );
}

async function getLightManagementData(slug: string): Promise<Record<string, any> | null> {
  try {
    const payloadUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';
    const res = await fetch(`${payloadUrl}/api/globals/${encodeURIComponent(slug)}?depth=2`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.error(`Error fetching light management global "${slug}":`, err);
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const defaults = SYSTEM_CONFIGS[slug];
  if (!defaults) {
    return { title: 'Light Management | MEGAMAN®' };
  }

  const [siteContext, data] = await Promise.all([
    getSiteContext(),
    getLightManagementData(slug),
  ]);

  const activeTab: LightManagementSiteContent | null =
    (siteContext !== 'international' && hasSiteEntries(data?.[siteContext]))
      ? data?.[siteContext]
      : data?.international || null;

  const title = activeTab?.heroTitle?.trim() || defaults.title;
  const description = activeTab?.heroDescription?.trim() || defaults.description;

  return {
    title: `${title} | MEGAMAN®`,
    description,
  };
}

export default async function LightManagementSystemPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const defaults = SYSTEM_CONFIGS[slug];
  if (!defaults) {
    notFound();
  }

  const [siteContext, data] = await Promise.all([
    getSiteContext(),
    getLightManagementData(slug),
  ]);

  const siteContent: LightManagementSiteContent | null =
    (siteContext !== 'international' && hasSiteEntries(data?.[siteContext]))
      ? data?.[siteContext]
      : data?.international || null;

  return <LightManagementClient defaults={defaults} siteContent={siteContent} />;
}
