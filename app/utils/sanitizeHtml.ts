export interface SanitizeHtmlOptions {
  allowStyles?: boolean;
}

const ALWAYS_BLOCKED_TAGS = [
  'script',
  'object',
  'embed',
  'applet',
  'base',
  'meta',
  'link',
  'noscript',
];

const STRICT_BLOCKED_TAGS = ['style', 'iframe', 'svg', 'math'];

function stripTagBlock(html: string, tag: string): string {
  // Remove paired tags and their contents, plus any unclosed/self-closing occurrences
  const pairedRe = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, 'gi');
  const singleRe = new RegExp(`<\\/?${tag}\\b[^>]*>`, 'gi');
  return html.replace(pairedRe, '').replace(singleRe, '');
}

/**
 * Zero-dependency SSR-safe HTML sanitizer (avoids jsdom bundling issues on Vercel Serverless).
 */
export function sanitizeHtml(html: string, options: SanitizeHtmlOptions = {}): string {
  if (!html || typeof html !== 'string') return '';

  let cleaned = html;
  const tagsToStrip = options.allowStyles
    ? ALWAYS_BLOCKED_TAGS
    : [...ALWAYS_BLOCKED_TAGS, ...STRICT_BLOCKED_TAGS];

  for (const tag of tagsToStrip) {
    cleaned = stripTagBlock(cleaned, tag);
  }

  // Strip inline event handler attributes (e.g. onload=..., onclick=...)
  cleaned = cleaned.replace(
    /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,
    '',
  );

  // Strip dangerous URI schemes in attributes
  cleaned = cleaned.replace(
    /(\b(?:href|src|action|formaction|xlink:href|srcdoc)\s*=\s*)(["'])\s*(?:javascript|vbscript|data\s*:\s*text\/html)[\s\S]*?\2/gi,
    '$1$2#$2',
  );
  cleaned = cleaned.replace(
    /(\b(?:href|src|action|formaction|xlink:href|srcdoc)\s*=\s*)(?:javascript|vbscript|data\s*:\s*text\/html):[^\s>]+/gi,
    '$1"#"',
  );

  return cleaned;
}
