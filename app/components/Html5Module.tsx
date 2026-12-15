/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useId, useMemo, useState } from 'react';
import { renderWithSup } from '../utils/text';
import { resolveHtml5Assets } from '../utils/html5Assets';
import { sanitizeHtml } from '../utils/sanitizeHtml';
import {
  resolveSubtitleColor,
  resolveSubtitleSize,
  resolveTitleColor,
  resolveTitleSize,
  resolveFontWeight,
  resolveSectionPadding,
} from '../utils/typography';

const LARGER_TEXT_STYLE = `
<style>
  html, body { font-size: 16px; line-height: 1.7; }
  .mm-eyebrow { font-size: 13px !important; }
  .mm-title { font-size: 28px !important; }
  .mm-lang-btn { font-size: 13px !important; padding: 9px 16px !important; }
  .mm-section-label { font-size: 15px !important; }
  .mm-pillar-num { font-size: 13px !important; }
  .mm-pillar h3 { font-size: 18px !important; }
  .mm-pillar p { font-size: 15px !important; line-height: 1.7 !important; }
  .mm-badge { font-size: 12px !important; }
  .mm-product h4 { font-size: 18px !important; }
  .mm-product p { font-size: 15px !important; line-height: 1.65 !important; }
  .mm-footer { font-size: 14px !important; }
</style>`;

const HEIGHT_FIT_STYLE = `
<style>
  html, body { height: auto !important; min-height: 0 !important; overflow-y: hidden; }
</style>`;

function buildIframeSrcDoc(
  rawHtml: string,
  frameId: string,
  largerText = false,
  defaultLang: 'en' | 'zh' = 'en',
): string {
  const heightReporter = `
<script>
(function() {
  var frameId = ${JSON.stringify(frameId)};
  var defaultLang = ${JSON.stringify(defaultLang)};
  var lastPostedHeight = 0;
  var lastWidth = window.innerWidth;
  function applyDefaultLang() {
    if (defaultLang === 'zh') {
      var zhBtn = document.querySelector('[data-set-lang="zh"]');
      if (zhBtn && document.body) {
        document.body.classList.add('lang-zh');
        document.querySelectorAll('[data-set-lang]').forEach(function(b) {
          b.classList.toggle('active', b.getAttribute('data-set-lang') === 'zh');
        });
      }
    }
  }
  applyDefaultLang();
  function measureContentHeight() {
    var body = document.body;
    if (!body) return 0;
    var bodyStyle = window.getComputedStyle(body);
    var padBottom = parseFloat(bodyStyle.paddingBottom) || 0;
    var maxBottom = 0;
    var children = body.children;
    for (var i = 0; i < children.length; i++) {
      var el = children[i];
      if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE') continue;
      var style = window.getComputedStyle(el);
      if (style.display === 'none' || style.position === 'fixed') continue;
      var marginBottom = parseFloat(style.marginBottom) || 0;
      var bottom = el.getBoundingClientRect().bottom + (window.scrollY || 0) + marginBottom + padBottom;
      if (bottom > maxBottom) maxBottom = bottom;
    }
    if (maxBottom <= 0) {
      maxBottom = body.getBoundingClientRect().height;
    }
    return Math.ceil(maxBottom);
  }
  function postHeight() {
    var h = measureContentHeight();
    if (h > 0 && Math.abs(h - lastPostedHeight) >= 2 && window.parent) {
      lastPostedHeight = h;
      window.parent.postMessage({ type: 'MEGAMAN_HTML5_HEIGHT', frameId: frameId, height: h }, '*');
    }
  }
  window.addEventListener('DOMContentLoaded', function() {
    applyDefaultLang();
    document.querySelectorAll('img').forEach(function(img) {
      if (!img.complete) img.addEventListener('load', postHeight);
    });
    postHeight();
  });
  window.addEventListener('load', function() { applyDefaultLang(); postHeight(); });
  window.addEventListener('resize', function() {
    if (window.innerWidth !== lastWidth) {
      lastWidth = window.innerWidth;
      postHeight();
    }
  });
  if (typeof ResizeObserver !== 'undefined' && document.body) {
    new ResizeObserver(postHeight).observe(document.body);
  }
  setTimeout(postHeight, 100);
  setTimeout(postHeight, 500);
})();
</script>`;

  const trimmed = rawHtml.trim();
  const extraStyle = `${HEIGHT_FIT_STYLE}${largerText ? LARGER_TEXT_STYLE : ''}`;
  if (/<!doctype|<html[\s>]/i.test(trimmed)) {
    let docHtml = trimmed;
    if (/<\/head>/i.test(docHtml)) {
      docHtml = docHtml.replace(/<\/head>/i, `${extraStyle}</head>`);
    } else if (/<body[\s>]/i.test(docHtml)) {
      docHtml = docHtml.replace(/<body([^>]*)>/i, `<body$1>${extraStyle}`);
    } else {
      docHtml = `${extraStyle}${docHtml}`;
    }
    if (/<\/body>/i.test(docHtml)) {
      return docHtml.replace(/<\/body>/i, `${heightReporter}</body>`);
    }
    return `${docHtml}${heightReporter}`;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; font-size: 16px; line-height: 1.65; color: #111827; background: transparent; }
    img, svg, video, canvas { max-width: 100%; height: auto; }
  </style>
  ${extraStyle}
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
  largerText?: boolean;
  defaultLang?: 'en' | 'zh';
}

export default function Html5Module({
  block,
  embedded = false,
  largerText = false,
  defaultLang,
}: Html5ModuleProps) {
  const frameId = useId();
  const minHeight = Math.max(120, Number(block?.minHeight) || 480);
  const [iframeHeight, setIframeHeight] = useState<number>(minHeight);
  const [effectiveDefaultLang, setEffectiveDefaultLang] = useState<'en' | 'zh'>(defaultLang || 'en');
  const renderMode = block?.renderMode === 'inline' ? 'inline' : 'iframe';
  const fullWidth = Boolean(block?.fullWidth);
  const htmlCode = typeof block?.htmlCode === 'string' ? block.htmlCode : '';
  const resolvedHtml = useMemo(
    () => resolveHtml5Assets(htmlCode, block?.assets),
    [htmlCode, block?.assets],
  );

  useEffect(() => {
    if (defaultLang) {
      setEffectiveDefaultLang(defaultLang);
      return;
    }
    const host = window.location.hostname.toLowerCase();
    setEffectiveDefaultLang(host === 'hk.megaman.cc' || host.startsWith('hk.') ? 'zh' : 'en');
  }, [defaultLang]);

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
        const next = Math.max(minHeight, Math.ceil(data.height) + 2);
        setIframeHeight((prev) => (Math.abs(next - prev) >= 2 ? next : prev));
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

  const sectionClass = resolveSectionPadding(
    block?.paddingTop,
    block?.paddingBottom,
    embedded ? 'pt-4' : 'pt-12',
    embedded ? 'pb-4' : 'pb-12',
  );

  return (
    <section className={sectionClass}>
      {!block?.hideTitle && (block?.title || block?.subtitle) && (
        <div className={headerContainerClass}>
          {block?.subtitle && (() => {
            const subColor = resolveSubtitleColor(block.subtitleColor, block.subtitleCustomColor, 'text-[#005288]');
            return (
              <span
                className={`${resolveSubtitleSize(block.subtitleSize)} uppercase tracking-[0.25em] ${subColor.className} ${resolveFontWeight(block.subtitleBold, 'font-bold')} block mb-2 font-sans`}
                style={subColor.style}
              >
                {renderWithSup(block.subtitle)}
              </span>
            );
          })()}
          {block?.title && (() => {
            const tColor = resolveTitleColor(block.titleColor, block.titleCustomColor);
            return (
              <h2
                className={`${resolveTitleSize(block.titleSize, 'text-2xl md:text-4xl')} ${resolveFontWeight(block.titleBold, 'font-light')} uppercase tracking-wider ${tColor.className} font-sans`}
                style={tColor.style}
              >
                {renderWithSup(block.title)}
              </h2>
            );
          })()}
        </div>
      )}

      <div className={wrapperClass}>
        {renderMode === 'inline' ? (
          <div
            className={`w-full overflow-x-auto${largerText ? ' text-base md:text-lg leading-relaxed' : ''}`}
            dangerouslySetInnerHTML={{
              __html: sanitizeHtml(resolvedHtml, { allowStyles: true }),
            }}
          />
        ) : (
          <div className="w-full overflow-hidden border border-gray-200 bg-white shadow-sm">
            <iframe
              title={block?.title || 'HTML5 Module'}
              srcDoc={buildIframeSrcDoc(resolvedHtml, frameId, largerText, effectiveDefaultLang)}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              style={{ width: '100%', height: `${iframeHeight}px`, border: 0, display: 'block' }}
            />
          </div>
        )}
      </div>
    </section>
  );
}
