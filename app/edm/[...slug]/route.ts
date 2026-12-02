import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

type SiteContext = 'hk' | 'uk' | 'international';

function resolveRequestSite(request: NextRequest): SiteContext {
  const querySite = request.nextUrl.searchParams.get('site');
  if (querySite === 'hk' || querySite === 'uk' || querySite === 'international') {
    return querySite;
  }

  const headerSite = request.headers.get('x-site-context');
  if (headerSite === 'hk' || headerSite === 'uk' || headerSite === 'international') {
    return headerSite;
  }

  const host = (request.headers.get('host') || '').split(':')[0].toLowerCase();
  if (host.includes('megamanuk.com') || host === 'uk.megaman.cc' || host.startsWith('uk.')) {
    return 'uk';
  }
  if (host === 'hk.megaman.cc' || host.startsWith('hk.')) {
    return 'hk';
  }
  return 'international';
}

function normalizeRoutePath(segments: string[]): string {
  let joined = segments
    .map((s) => decodeURIComponent(String(s || '')).trim())
    .filter(Boolean)
    .join('/');
  joined = joined.replace(/\/index\.html?$/i, '');
  joined = joined.replace(/^\/+|\/+$/g, '');
  return joined ? `/${joined}` : '';
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string[] }> },
) {
  const { slug } = await params;
  const edmPath = normalizeRoutePath(slug || []);
  if (!edmPath) {
    return new NextResponse('<h1>eDM Not Found</h1>', {
      status: 404,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  }

  const siteContext = resolveRequestSite(request);
  const payloadUrl = (process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000').replace(
    /\/+$/,
    '',
  );

  try {
    const res = await fetch(
      `${payloadUrl}/api/edms?where[path][equals]=${encodeURIComponent(edmPath)}&limit=1&depth=0`,
      { cache: 'no-store' },
    );

    if (!res.ok) {
      return new NextResponse('<h1>eDM Not Found</h1>', {
        status: 404,
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
    }

    const data = await res.json();
    const doc = Array.isArray(data?.docs) ? data.docs[0] : null;
    if (!doc || !doc.htmlContent) {
      return new NextResponse('<h1>eDM Not Found</h1>', {
        status: 404,
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
    }

    const allowedSites: string[] = Array.isArray(doc.sites) && doc.sites.length > 0 ? doc.sites : ['hk'];
    if (!allowedSites.includes(siteContext)) {
      return new NextResponse('<h1>eDM Not Available on This Site</h1>', {
        status: 404,
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
    }

    return new NextResponse(doc.htmlContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=60, s-maxage=60, stale-while-revalidate=300',
      },
    });
  } catch (err) {
    console.error(`Error serving eDM path "${edmPath}":`, err);
    return new NextResponse('<h1>Failed to Load eDM</h1>', {
      status: 500,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  }
}
