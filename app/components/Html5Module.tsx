/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useId, useState } from 'react';
import DOMPurify from 'isomorphic-dompurify';
import { renderWithSup } from '../utils/text';
import {
  resolveSubtitleColor,
  resolveSubtitleSize,
  resolveTitleColor,
  resolveTitleSize,
} from '../utils/typography';

function buildIframeSrcDoc(rawHtml: string, frameId: string): string {
  const heightReporter = `
<script>
(function() {
  var frameId = ${JSON.stringify(frameId)};
  function postHeight() {
    var body = document.body;
    var docEl = document.documentElement;
    var h = Math.max(
      body ? body.scrollHeight : 0,
      docEl ? docEl.scrollHeight : 0,
      body ? body.offsetHeight : 0
    );
    if (h > 0 && window.parent) {
      window.parent.postMessage({ type: 'MEGAMAN_HTML5_HEIGHT', frameId: frameId, height: h }, '*');
    }
  }
  window.addEventListener('load', postHeight);
  window.addEventListener('resize', postHeight);
  if (typeof ResizeObserver !== 'undefined' && document.body) {
    new ResizeObserver(postHeight).observe(document.body);
  }
  setTimeout(postHeight, 100);
  setTimeout(postHeight, 500);
})();
</script>`;

  const trimmed = rawHtml.trim();
  if (/<!doctype|<html[\s>]/i.test(trimmed)) {
    if (/<\/body>/i.test(trimmed)) {
      return trimmed.replace(/<\/body>/i, `${heightReporter}</body>`);
    }
    return `${trimmed}${heightReporter}`;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #111827; background: transparent; }
    img, svg, video, canvas { max-width: 100%; height: auto; }
  </style>
</head>
<body>
${trimmed}
${heightReporter}
</body>
</html>`;
}

export interface Html5ModuleProps {
  block: any;
  embedded?: boolean;
}

export default function Html5Module({ block, embedded = false }: Html5ModuleProps) {
  const frameId = useId();
  const minHeight = Math.max(120, Number(block?.minHeight) || 480);
  const [iframeHeight, setIframeHeight] = useState<number>(minHeight);
  const renderMode = block?.renderMode === 'inline' ? 'inline' : 'iframe';
  const fullWidth = Boolean(block?.fullWidth);
  const htmlCode = typeof block?.htmlCode === 'string' ? block.htmlCode : '';

  useEffect(() => {
    setIframeHeight(minHeight);
  }, [minHeight, htmlCode]);

  useEffect(() => {
    if (renderMode !== 'iframe') return;
    const handleMessage = (event: MessageEvent) => {
      const data = event.data;
      if (
        data &&
        typeof data === 'object' &&
        data.type === 'MEGAMAN_HTML5_HEIGHT' &&
        data.frameId === frameId &&
        typeof data.height === 'number' &&
        data.height > 0
      ) {
        setIframeHeight(Math.max(minHeight, Math.ceil(data.height) + 8));
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [frameId, minHeight, renderMode]);

  if (!htmlCode.trim()) return null;

  const wrapperClass = embedded
    ? 'w-full'
    : fullWidth
      ? 'w-full'
      : 'container mx-auto px-6 md:px-12 max-w-7xl';

  const headerContainerClass = embedded
    ? 'mb-6'
    : 'container mx-auto px-6 md:px-12 max-w-7xl mb-8';

  const sectionClass = embedded ? 'py-4' : 'py-12 md:py-16';

  return (
    <section className={sectionClass}>
      {!block?.hideTitle && (block?.title || block?.subtitle) && (
        <div className={headerContainerClass}>
          {block?.subtitle && (
            <span
              className={`${resolveSubtitleSize(block.subtitleSize)} uppercase tracking-[0.25em] ${resolveSubtitleColor(block.subtitleColor, block.subtitleCustomColor, 'text-[#005288]')} font-bold block mb-2 font-sans`}
            >
              {renderWithSup(block.subtitle)}
            </span>
          )}
          {block?.title && (
            <h2
              className={`${resolveTitleSize(block.titleSize, 'text-2xl md:text-4xl')} font-light uppercase tracking-wider ${resolveTitleColor(block.titleColor, block.titleCustomColor)} font-sans`}
            >
              {renderWithSup(block.title)}
            </h2>
          )}
        </div>
      )}

      <div className={wrapperClass}>
        {renderMode === 'inline' ? (
          <div
            className="w-full overflow-x-auto"
            dangerouslySetInnerHTML={{
              __html: DOMPurify.sanitize(htmlCode, {
                ADD_TAGS: [
                  'style',
                  'video',
                  'source',
                  'iframe',
                  'svg',
                  'path',
                  'circle',
                  'rect',
                  'line',
                  'polyline',
                  'polygon',
                  'g',
                  'defs',
                  'linearGradient',
                  'stop',
                  'text',
                  'tspan',
                  'canvas',
                  'figure',
                  'figcaption',
                  'section',
                  'article',
                  'details',
                  'summary',
                ],
                ADD_ATTR: [
                  'controls',
                  'autoplay',
                  'muted',
                  'loop',
                  'playsinline',
                  'poster',
                  'allowfullscreen',
                  'frameborder',
                  'target',
                  'viewBox',
                  'xmlns',
                  'fill',
                  'stroke',
                  'stroke-width',
                  'd',
                  'cx',
                  'cy',
                  'r',
                  'x',
                  'y',
                  'x1',
                  'y1',
                  'x2',
                  'y2',
                  'width',
                  'height',
                  'class',
                  'style',
                ],
                FORCE_BODY: true,
              }),
            }}
          />
        ) : (
          <div className="w-full overflow-hidden border border-gray-200 bg-white shadow-sm">
            <iframe
              title={block?.title || 'HTML5 Module'}
              srcDoc={buildIframeSrcDoc(htmlCode, frameId)}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              style={{ width: '100%', height: `${iframeHeight}px`, border: 0, display: 'block' }}
            />
          </div>
        )}
      </div>
    </section>
  );
}
