import { getImageUrl, MediaLike } from './media';

export interface Html5AssetEntry {
  file?: MediaLike | string | null;
  alias?: string | null;
}

/**
 * Strip Vercel Blob's random suffix (e.g. `hero-ye5F3BJ7EGWMl4qPO6EgjKVQ53koN2.jpg` -> `hero.jpg`).
 */
export function stripVercelBlobSuffix(filename: string): string {
  const dotIdx = filename.lastIndexOf('.');
  const base = dotIdx > 0 ? filename.slice(0, dotIdx) : filename;
  const ext = dotIdx > 0 ? filename.slice(dotIdx) : '';

  let cleaned = base;
  while (/-[A-Za-z0-9]{20,36}$/.test(cleaned)) {
    cleaned = cleaned.replace(/-[A-Za-z0-9]{20,36}$/, '');
  }
  return `${cleaned}${ext}`;
}

function normalizeRefPath(raw: string): string {
  return raw
    .trim()
    .replace(/\\/g, '/')
    .replace(/[?#].*$/, '')
    .replace(/^(\.\/)+/, '')
    .replace(/^\/+/, '');
}

function getBaseName(p: string): string {
  const idx = p.lastIndexOf('/');
  return idx >= 0 ? p.slice(idx + 1) : p;
}

function safeDecode(str: string): string {
  try {
    return decodeURIComponent(str);
  } catch {
    return str;
  }
}

function isExternalOrSpecialRef(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (
    trimmed.startsWith('#') ||
    trimmed.startsWith('//') ||
    /^(?:https?:|data:|mailto:|tel:|javascript:|blob:)/i.test(trimmed)
  ) {
    return true;
  }
  return false;
}

function registerKey(map: Map<string, string>, key: string, url: string, overwrite = true): void {
  const k = key.trim().toLowerCase();
  if (!k) return;
  if (overwrite || !map.has(k)) {
    map.set(k, url);
  }
}

function lookupAssetUrl(
  rawRef: string,
  exactMap: Map<string, string>,
  baseNameMap: Map<string, string>,
): string | null {
  const norm = normalizeRefPath(rawRef);
  if (!norm) return null;

  const decoded = safeDecode(norm);
  const direct = exactMap.get(norm.toLowerCase()) || exactMap.get(decoded.toLowerCase());
  if (direct) return direct;

  // Allow matching relative paths like `img/hero.jpg` against uploaded `hero.jpg`
  const base = getBaseName(norm);
  const baseDecoded = getBaseName(decoded);
  return baseNameMap.get(base.toLowerCase()) || baseNameMap.get(baseDecoded.toLowerCase()) || null;
}

export function resolveHtml5Assets(rawHtml: string, assets?: Html5AssetEntry[] | null): string {
  if (!rawHtml || !Array.isArray(assets) || assets.length === 0) {
    return rawHtml;
  }

  const exactMap = new Map<string, string>();
  const baseNameMap = new Map<string, string>();

  for (const entry of assets) {
    if (!entry?.file) continue;
    const url = getImageUrl(entry.file, '');
    if (!url || url === '/placeholder.png') continue;

    // 1. Register optional user alias (e.g. `photo1` or `img/banner.png`)
    if (typeof entry.alias === 'string' && entry.alias.trim()) {
      const normAlias = normalizeRefPath(entry.alias);
      const decodedAlias = safeDecode(normAlias);
      registerKey(exactMap, normAlias, url, true);
      registerKey(exactMap, decodedAlias, url, true);
      registerKey(baseNameMap, getBaseName(normAlias), url, false);
      registerKey(baseNameMap, getBaseName(decodedAlias), url, false);
    }

    // 2. Register media filename variants (raw, decoded, Vercel-suffix-stripped, URL basename)
    const fileObj = typeof entry.file === 'object' ? entry.file : null;
    const rawCandidates: string[] = [];
    if (fileObj?.filename) rawCandidates.push(fileObj.filename);
    const urlPath = url.split('?')[0].split('#')[0];
    const urlBase = getBaseName(urlPath);
    if (urlBase) rawCandidates.push(urlBase);

    for (const candidate of rawCandidates) {
      const norm = normalizeRefPath(candidate);
      const decoded = safeDecode(norm);
      const strippedRaw = stripVercelBlobSuffix(norm);
      const strippedDecoded = stripVercelBlobSuffix(decoded);

      for (const variant of [norm, decoded, strippedRaw, strippedDecoded]) {
        registerKey(exactMap, variant, url, false);
        registerKey(baseNameMap, getBaseName(variant), url, false);
      }
    }
  }

  if (exactMap.size === 0 && baseNameMap.size === 0) {
    return rawHtml;
  }

  let output = rawHtml;

  // 1. Moustache placeholders {{photo1}} or {{hero.jpg}} (works inside HTML, CSS, and <script>)
  output = output.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (match, key) => {
    const resolved = lookupAssetUrl(key, exactMap, baseNameMap);
    return resolved ?? match;
  });

  // 2. HTML attributes: src, poster, href, data-src, xlink:href
  output = output.replace(
    /(\b(?:src|poster|href|data-src|xlink:href)\s*=\s*)(["'])([^"']+)\2/gi,
    (match, prefix, quote, ref) => {
      if (isExternalOrSpecialRef(ref)) return match;
      const resolved = lookupAssetUrl(ref, exactMap, baseNameMap);
      return resolved ? `${prefix}${quote}${resolved}${quote}` : match;
    },
  );

  // 3. srcset attribute: preserve descriptors like 1x, 2x, 800w
  output = output.replace(
    /(\bsrcset\s*=\s*)(["'])([^"']+)\2/gi,
    (match, prefix, quote, value) => {
      let changed = false;
      const rewritten = value
        .split(',')
        .map((part: string) => {
          const trimmed = part.trim();
          if (!trimmed) return part;
          const spaceIdx = trimmed.search(/\s/);
          const ref = spaceIdx >= 0 ? trimmed.slice(0, spaceIdx) : trimmed;
          const descriptor = spaceIdx >= 0 ? trimmed.slice(spaceIdx) : '';
          if (isExternalOrSpecialRef(ref)) return trimmed;
          const resolved = lookupAssetUrl(ref, exactMap, baseNameMap);
          if (resolved) {
            changed = true;
            return `${resolved}${descriptor}`;
          }
          return trimmed;
        })
        .join(', ');
      return changed ? `${prefix}${quote}${rewritten}${quote}` : match;
    },
  );

  // 4. CSS url(...)
  output = output.replace(
    /url\(\s*(["']?)([^)"']+)\1\s*\)/gi,
    (match, quote, ref) => {
      if (isExternalOrSpecialRef(ref)) return match;
      const resolved = lookupAssetUrl(ref, exactMap, baseNameMap);
      return resolved ? `url(${quote}${resolved}${quote})` : match;
    },
  );

  return output;
}
