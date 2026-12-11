import React from 'react';
import Link from 'next/link';

export const renderWithSup = (text: string | null | undefined): React.ReactNode => {
  if (!text) return null;
  const parts = text.split(/(®|™)/g);
  return parts.map((part, index) => {
    if (part === '®') {
      return <sup key={index}>®</sup>;
    }
    if (part === '™') {
      return <sup key={index}>™</sup>;
    }
    return part;
  });
};

const MARKDOWN_LINK_REGEX = /\[([^\]]+)\]\(([^)\s]+)\)/g;

const ensureInteractiveClasses = (className?: string): string => {
  const base =
    className ||
    'underline underline-offset-2 decoration-current hover:opacity-80 transition-opacity';
  if (base.includes('pointer-events-auto')) return base;
  return `${base} pointer-events-auto relative z-30`;
};

const isInternalRoute = (url: string): boolean => url.startsWith('/') && !url.startsWith('//');

const isHashOrContactHref = (url: string): boolean =>
  url.startsWith('#') || url.startsWith('mailto:') || url.startsWith('tel:');

const isHttpUrl = (url: string): boolean => /^https?:\/\//i.test(url);

/**
 * Renders plain text with inline Markdown hyperlinks (`[Label](/path)` or `[Label](https://...)`)
 * and trademark superscripts (`®` / `™`). Safe for both Server and Client Components.
 */
export const renderInlineLinks = (
  text: string | null | undefined,
  options?: { linkClassName?: string }
): React.ReactNode => {
  if (!text) return null;

  const linkClass = ensureInteractiveClasses(options?.linkClassName);
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let keyCounter = 0;

  for (const match of text.matchAll(MARKDOWN_LINK_REGEX)) {
    const fullMatch = match[0];
    const label = match[1];
    const url = (match[2] || '').trim();
    const matchIndex = match.index ?? 0;

    if (matchIndex > lastIndex) {
      nodes.push(
        <React.Fragment key={`txt-${keyCounter++}`}>
          {renderWithSup(text.slice(lastIndex, matchIndex))}
        </React.Fragment>
      );
    }

    if (isInternalRoute(url)) {
      nodes.push(
        <Link key={`lnk-${keyCounter++}`} href={url} className={linkClass}>
          {renderWithSup(label)}
        </Link>
      );
    } else if (isHashOrContactHref(url)) {
      nodes.push(
        <a key={`lnk-${keyCounter++}`} href={url} className={linkClass}>
          {renderWithSup(label)}
        </a>
      );
    } else if (isHttpUrl(url)) {
      nodes.push(
        <a
          key={`lnk-${keyCounter++}`}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          {renderWithSup(label)}
        </a>
      );
    } else {
      // Disallow unsafe schemes such as javascript: or data:
      nodes.push(
        <React.Fragment key={`txt-${keyCounter++}`}>
          {renderWithSup(fullMatch)}
        </React.Fragment>
      );
    }

    lastIndex = matchIndex + fullMatch.length;
  }

  if (lastIndex === 0) {
    return renderWithSup(text);
  }

  if (lastIndex < text.length) {
    nodes.push(
      <React.Fragment key={`txt-${keyCounter++}`}>
        {renderWithSup(text.slice(lastIndex))}
      </React.Fragment>
    );
  }

  return nodes;
};

/**
 * Strips Markdown hyperlink syntax (`[Label](url)` -> `Label`) for plain-text SEO metadata.
 */
export const stripMarkdownLinks = (text: string | null | undefined): string => {
  if (!text) return '';
  return text.replace(MARKDOWN_LINK_REGEX, '$1');
};
