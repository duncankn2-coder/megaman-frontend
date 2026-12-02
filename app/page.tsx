/* eslint-disable @typescript-eslint/no-explicit-any */
import { Metadata } from 'next';
import HomeClient from './HomeClient';
import { getSiteContext } from './utils/siteContext';

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const siteContext = await getSiteContext();
  const canonicalUrl =
    siteContext === 'uk'
      ? 'https://uk.megaman.cc'
      : siteContext === 'hk'
        ? 'https://hk.megaman.cc'
        : 'https://megaman.cc';
  const siteName =
    siteContext === 'uk'
      ? 'uk.megaman.cc'
      : siteContext === 'hk'
        ? 'hk.megaman.cc'
        : 'megaman.cc';

  return {
    title: 'MEGAMAN | LED, Luminaires, Components, Smart Lighting & Energy-efficient Lighting',
    description: 'Pioneering energy-efficient architectural and smart home LED lighting systems worldwide since 1994. Explore Siena, Toledo, Triona, and Ingenium Matter solutions.',
    openGraph: {
      siteName,
      title: 'MEGAMAN | LED, Luminaires, Components, Smart Lighting & Energy-efficient Lighting',
      description: 'Pioneering energy-efficient architectural and smart home LED lighting systems worldwide since 1994. Explore Siena, Toledo, Triona, and Ingenium Matter solutions.',
      url: canonicalUrl,
    },
    alternates: {
      canonical: canonicalUrl,
    },
  };
}

async function getHomePageData() {
  try {
    const payloadUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';
    const response = await fetch(`${payloadUrl}/api/globals/home-page?depth=2`, {
      next: { revalidate: 300 },
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch home page: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching home page layout from CMS:', error);
    return null;
  }
}

async function getProductsCount(siteContext: string): Promise<number> {
  try {
    const payloadUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';
    const response = await fetch(`${payloadUrl}/api/products?where[sites][in]=${siteContext}`, {
      next: { revalidate: 300 },
    });
    if (response.ok) {
      const data = await response.json();
      return data.totalDocs || data.docs?.length || 0;
    }
    return 0;
  } catch (error) {
    console.error('Error fetching products count:', error);
    return 0;
  }
}

function isNewsVisibleOnSite(article: { sites?: string[] } | null | undefined, siteContext: string): boolean {
  if (!article) return false;
  return !article.sites || article.sites.length === 0
    ? siteContext !== 'hk'
    : article.sites.includes(siteContext);
}

async function getLatestNews(siteContext: string): Promise<any[]> {
  try {
    const payloadUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';
    const response = await fetch(`${payloadUrl}/api/news?sort=-publishDate&limit=24`, {
      next: { revalidate: 300 },
    });
    if (response.ok) {
      const data = await response.json();
      return (data.docs || [])
        .filter((article: { sites?: string[] }) => isNewsVisibleOnSite(article, siteContext))
        .slice(0, 3);
    }
    return [];
  } catch (error) {
    console.error('Error fetching latest news articles:', error);
    return [];
  }
}

export default async function Home() {
  const siteContext = await getSiteContext();

  // Fetch home page data, product counts, and news in parallel on the server
  const [homePageData, productsCount, latestNews] = await Promise.all([
    getHomePageData(),
    getProductsCount(siteContext),
    getLatestNews(siteContext)
  ]);

  const rawLayoutData = 
    (homePageData?.[siteContext]?.layout && homePageData[siteContext].layout.length > 0)
      ? homePageData[siteContext].layout
      : (homePageData?.international?.layout && homePageData.international.layout.length > 0)
        ? homePageData.international.layout
        : (homePageData?.layout || null);

  const layoutData = Array.isArray(rawLayoutData)
    ? rawLayoutData.map((block: any) => {
        if (block?.blockType === 'news' && Array.isArray(block.featuredNews)) {
          return {
            ...block,
            featuredNews: block.featuredNews.filter((item: any) =>
              typeof item === 'object' && item !== null ? isNewsVisibleOnSite(item, siteContext) : true,
            ),
          };
        }
        return block;
      })
    : null;

  return (
    <HomeClient 
      layoutData={layoutData}
      initialProductsCount={productsCount}
      initialLatestNews={latestNews}
    />
  );
}