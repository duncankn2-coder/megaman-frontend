/* eslint-disable @typescript-eslint/no-explicit-any, @next/next/no-img-element */
"use client";

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faChevronLeft,
  faChevronRight,
  faDownload,
  faFilePdf,
  faLayerGroup,
  faProjectDiagram,
} from '@fortawesome/free-solid-svg-icons';
import CategoriesGridSection from '../components/CategoriesGridSection';
import Footer from '../components/Footer';
import Html5Module from '../components/Html5Module';
import ScrollVideoBlock from '../families/[id]/ScrollVideoBlock';
import { getImageUrl } from '../utils/media';
import { renderInlineLinks, renderWithSup } from '../utils/text';
import {
  resolveDescriptionColor,
  resolveDescriptionSize,
  resolveFontWeight,
  resolveSectionPadding,
  resolveSubtitleColor,
  resolveSubtitleSize,
  resolveTitleColor,
  resolveTitleSize,
} from '../utils/typography';

export interface LightManagementSiteContent {
  heroTitle?: string | null;
  heroSubtitle?: string | null;
  heroDescription?: string | null;
  heroImage?: any;
  heroCtaText?: string | null;
  heroCtaLink?: string | null;
  brochurePdf?: any;
  highlights?: Array<{
    id?: string;
    icon?: any;
    title: string;
    description?: string | null;
  }> | null;
  layout?: any[] | null;
  downloads?: Array<{
    id?: string;
    title: string;
    description?: string | null;
    file?: any;
  }> | null;
  compatibleTitle?: string | null;
  compatibleSubtitle?: string | null;
  compatibleFamilies?: any[] | null;
  compatibleProducts?: any[] | null;
  viewAllProductsUrl?: string | null;
  subNavItems?: Array<{
    id?: string;
    label: string;
    anchorId: string;
    align?: 'left' | 'right' | null;
  }> | null;
}

function isOptOutBlock(block: any): boolean {
  const anchor = String(block?.anchorId || '').trim().toLowerCase();
  const title = String(block?.title || '');
  const html = String(block?.htmlCode || '');
  return anchor === 'opt-out' || /opt[\s-]*out/i.test(title) || /opt[\s-]*out/i.test(html);
}

function slugifyAnchor(text: string, fallback: string): string {
  const cleaned = String(text || '')
    .trim()
    .replace(/^#+/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || fallback;
}

function getLayoutBlockAnchorId(block: any, idx: number): string {
  if (isOptOutBlock(block)) return 'opt-out';
  return slugifyAnchor(block?.anchorId || block?.title || '', `section-${idx + 1}`);
}

export interface SystemDefaults {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  viewAllProductsUrl: string;
}

interface LightManagementClientProps {
  defaults: SystemDefaults;
  siteContent: LightManagementSiteContent | null;
}

function getMediaUrl(media: any): string {
  return getImageUrl(media, '');
}

function isVideoMedia(media: any): boolean {
  if (!media) return false;
  if (typeof media === 'object') {
    if (media.mimeType?.startsWith('video/')) return true;
    const target = media.filename || media.url || '';
    return /\.(mp4|webm|ogg|mov)$/i.test(target);
  }
  return typeof media === 'string' && /\.(mp4|webm|ogg|mov)(\?|$)/i.test(media);
}

function renderLexicalNodes(nodes: any[], keyPrefix = 'lex'): React.ReactNode {
  if (!Array.isArray(nodes)) return null;
  return nodes.map((node, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (!node) return null;

    if (node.type === 'text') {
      let el: React.ReactNode = node.text ?? '';
      const format = Number(node.format || 0);
      if (format & 1) el = <strong key={`${key}-b`}>{el}</strong>;
      if (format & 2) el = <em key={`${key}-i`}>{el}</em>;
      if (format & 4) el = <s key={`${key}-s`}>{el}</s>;
      if (format & 8) el = <u key={`${key}-u`}>{el}</u>;
      if (format & 16) el = <code key={`${key}-c`} className="bg-gray-100 px-1 py-0.5 rounded text-xs font-mono">{el}</code>;
      return <React.Fragment key={key}>{el}</React.Fragment>;
    }

    if (node.type === 'linebreak') {
      return <br key={key} />;
    }

    if (node.type === 'link' || node.type === 'autolink') {
      const href = node.fields?.url || node.url || '#';
      const newTab = Boolean(node.fields?.newTab);
      return (
        <a
          key={key}
          href={href}
          target={newTab ? '_blank' : undefined}
          rel={newTab ? 'noreferrer' : undefined}
          className="text-[#005288] underline hover:text-[#003c64]"
        >
          {renderLexicalNodes(node.children || [], key)}
        </a>
      );
    }

    if (node.type === 'heading') {
      const tag = node.tag || 'h2';
      const cls =
        tag === 'h1'
          ? 'text-3xl font-light uppercase tracking-wide text-gray-900 mt-6 mb-3'
          : tag === 'h2'
            ? 'text-2xl font-light uppercase tracking-wide text-gray-900 mt-5 mb-3'
            : 'text-lg font-medium text-gray-900 mt-4 mb-2';
      const Tag = (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tag) ? tag : 'h3') as keyof React.JSX.IntrinsicElements;
      return <Tag key={key} className={cls}>{renderLexicalNodes(node.children || [], key)}</Tag>;
    }

    if (node.type === 'list') {
      if (node.listType === 'number') {
        return <ol key={key} className="list-decimal pl-6 space-y-1.5 my-3 text-gray-600">{renderLexicalNodes(node.children || [], key)}</ol>;
      }
      return <ul key={key} className="list-disc pl-6 space-y-1.5 my-3 text-gray-600">{renderLexicalNodes(node.children || [], key)}</ul>;
    }

    if (node.type === 'listitem') {
      return <li key={key}>{renderLexicalNodes(node.children || [], key)}</li>;
    }

    if (node.type === 'quote') {
      return (
        <blockquote key={key} className="border-l-4 border-[#005288] pl-4 italic text-gray-600 my-4">
          {renderLexicalNodes(node.children || [], key)}
        </blockquote>
      );
    }

    if (node.type === 'horizontalrule') {
      return <hr key={key} className="my-6 border-gray-200" />;
    }

    if (node.type === 'upload' && node.value) {
      const url = getImageUrl(node.value, '');
      if (!url) return null;
      return (
        <div key={key} className="my-6">
          <img
            src={url}
            alt={node.value?.alt || 'Content Image'}
            className="max-w-full h-auto border border-gray-200"
          />
        </div>
      );
    }

    if (node.type === 'paragraph') {
      return (
        <p key={key} className="text-gray-600 font-light leading-relaxed mb-4">
          {renderLexicalNodes(node.children || [], key)}
        </p>
      );
    }

    if (Array.isArray(node.children)) {
      return <div key={key}>{renderLexicalNodes(node.children, key)}</div>;
    }

    return null;
  });
}

function CarouselBlock({ block }: { block: any }) {
  const slides = Array.isArray(block?.slides) ? block.slides : [];
  const [current, setCurrent] = useState(0);

  if (slides.length === 0) return null;
  const activeSlide = slides[current] || slides[0];
  const imgUrl = getImageUrl(activeSlide?.image, '');

  return (
    <div className={resolveSectionPadding(block?.paddingTop, block?.paddingBottom, 'pt-0', 'pb-0')}>
      <section className="relative w-full overflow-hidden bg-gray-900">
      <div className="relative w-full">
        {imgUrl && imgUrl !== '/placeholder.png' ? (
          isVideoMedia(activeSlide?.image) ? (
            <video src={imgUrl} autoPlay loop muted playsInline className="w-full h-auto max-h-[560px] object-cover block" />
          ) : (
            <img src={imgUrl} alt={activeSlide?.title || 'Slide'} className="w-full h-auto max-h-[560px] object-cover block" />
          )
        ) : (
          <div className="w-full h-[360px] bg-gradient-to-r from-[#003b63] to-[#005288]" />
        )}
        <div className="absolute inset-0 bg-black/35 flex items-center">
          <div className="container mx-auto px-6 md:px-12 max-w-7xl text-white">
            {activeSlide?.subtitle && (() => {
              const subColor = resolveSubtitleColor(activeSlide.subtitleColor, activeSlide.subtitleCustomColor, 'text-[#e2c285]');
              const subSize = resolveSubtitleSize(activeSlide.subtitleSize, 'text-xs');
              const subWeight = resolveFontWeight(activeSlide.subtitleBold, 'font-bold');
              return (
                <span
                  className={`${subSize} uppercase tracking-[0.25em] ${subColor.className} ${subWeight} block mb-2`}
                  style={subColor.style}
                >
                  {renderWithSup(activeSlide.subtitle)}
                </span>
              );
            })()}
            {!activeSlide?.hideTitle && activeSlide?.title && (() => {
              const tColor = resolveTitleColor(activeSlide.titleColor, activeSlide.titleCustomColor, 'text-white');
              const tSize = resolveTitleSize(activeSlide.titleSize, 'text-2xl md:text-5xl');
              const tWeight = resolveFontWeight(activeSlide.titleBold, 'font-light');
              return (
                <h2
                  className={`${tSize} ${tWeight} uppercase tracking-wider mb-3 ${tColor.className}`}
                  style={tColor.style}
                >
                  {renderWithSup(activeSlide.title)}
                </h2>
              );
            })()}
            {activeSlide?.description && (() => {
              const descColor = resolveDescriptionColor(
                activeSlide.descriptionColor,
                activeSlide.descriptionCustomColor,
                'text-gray-200'
              );
              const descSize = resolveDescriptionSize(activeSlide.descriptionSize, 'text-sm md:text-base');
              const descWeight = resolveFontWeight(activeSlide.descriptionBold, 'font-light');
              return (
                <p
                  className={`${descSize} max-w-2xl ${descWeight} mb-5 whitespace-pre-line ${descColor.className}`}
                  style={descColor.style}
                >
                  {renderInlineLinks(activeSlide.description)}
                </p>
              );
            })()}
            {!activeSlide?.hideButton && activeSlide?.ctaLink && (
              <Link
                href={activeSlide.ctaLink}
                className="inline-flex items-center gap-2 bg-[#005288] hover:bg-[#003c64] text-white text-xs uppercase font-bold tracking-widest px-6 py-3 transition-colors"
              >
                {activeSlide.ctaText || 'Explore'}
                <FontAwesomeIcon icon={faArrowRight} />
              </Link>
            )}
          </div>
        </div>
        {slides.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => setCurrent((prev) => (prev - 1 + slides.length) % slides.length)}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/40 hover:bg-black/70 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <FontAwesomeIcon icon={faChevronLeft} />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => setCurrent((prev) => (prev + 1) % slides.length)}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/40 hover:bg-black/70 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <FontAwesomeIcon icon={faChevronRight} />
            </button>
          </>
        )}
      </div>
      </section>
    </div>
  );
}

export default function LightManagementClient({
  defaults,
  siteContent,
}: LightManagementClientProps) {
  const title = siteContent?.heroTitle?.trim() || defaults.title;
  const subtitle = siteContent?.heroSubtitle?.trim() || defaults.subtitle;
  const description = siteContent?.heroDescription?.trim() || defaults.description;
  const heroImageUrl = siteContent?.heroImage ? getImageUrl(siteContent.heroImage, '') : '';
  const hasHeroImage = Boolean(heroImageUrl && heroImageUrl !== '/placeholder.png');
  const heroIsVideo = isVideoMedia(siteContent?.heroImage);
  const brochureUrl = siteContent?.brochurePdf ? getMediaUrl(siteContent.brochurePdf) : '';
  const heroCtaText = siteContent?.heroCtaText?.trim() || 'Explore Compatible Products';
  const heroCtaLink = siteContent?.heroCtaLink?.trim() || '#compatible-products';

  const highlights = Array.isArray(siteContent?.highlights) ? siteContent.highlights : [];
  const layoutBlocks = Array.isArray(siteContent?.layout) ? siteContent.layout : [];
  const downloads = Array.isArray(siteContent?.downloads) ? siteContent.downloads : [];

  const compatibleFamilies = (Array.isArray(siteContent?.compatibleFamilies)
    ? siteContent.compatibleFamilies
    : []
  ).filter((f) => f && typeof f === 'object');

  const compatibleProducts = (Array.isArray(siteContent?.compatibleProducts)
    ? siteContent.compatibleProducts
    : []
  ).filter((p) => p && typeof p === 'object');

  const compatibleTitle =
    siteContent?.compatibleTitle?.trim() || 'Compatible Product Families & Products';
  const compatibleSubtitle =
    siteContent?.compatibleSubtitle?.trim() || 'System Ecosystem';
  const viewAllProductsUrl =
    siteContent?.viewAllProductsUrl?.trim() || defaults.viewAllProductsUrl;

  const subNavRef = useRef<HTMLElement | null>(null);
  const [activeAnchor, setActiveAnchor] = useState<string>('');

  const { leftNavItems, rightNavItems } = useMemo(() => {
    const left: Array<{ label: string; anchorId: string }> = [];
    const right: Array<{ label: string; anchorId: string }> = [];
    const seen = new Set<string>();

    const customItems = Array.isArray(siteContent?.subNavItems)
      ? siteContent.subNavItems.filter((item) => item?.label?.trim() && item?.anchorId?.trim())
      : [];

    if (customItems.length > 0) {
      customItems.forEach((item, idx) => {
        const anchorId = slugifyAnchor(item.anchorId, `section-${idx + 1}`);
        if (seen.has(anchorId)) return;
        seen.add(anchorId);
        const entry = { label: item.label.trim(), anchorId };
        if (item.align === 'right') {
          right.push(entry);
        } else {
          left.push(entry);
        }
      });
      return { leftNavItems: left, rightNavItems: right };
    }

    if (highlights.length > 0) {
      seen.add('features');
      left.push({ label: 'Features', anchorId: 'features' });
    }

    layoutBlocks.forEach((block, idx) => {
      if (isOptOutBlock(block)) {
        if (!seen.has('opt-out')) {
          seen.add('opt-out');
          right.push({ label: 'Opt-out', anchorId: 'opt-out' });
        }
      } else if (block?.title && typeof block.title === 'string' && block.title.trim()) {
        const anchorId = getLayoutBlockAnchorId(block, idx);
        if (!seen.has(anchorId)) {
          seen.add(anchorId);
          left.push({ label: block.title.trim(), anchorId });
        }
      }
    });

    if (downloads.length > 0 && !seen.has('downloads')) {
      seen.add('downloads');
      left.push({ label: 'Downloads', anchorId: 'downloads' });
    }

    if ((compatibleFamilies.length > 0 || compatibleProducts.length > 0) && !seen.has('compatible-products')) {
      seen.add('compatible-products');
      left.push({ label: 'Products', anchorId: 'compatible-products' });
    }

    return { leftNavItems: left, rightNavItems: right };
  }, [siteContent?.subNavItems, highlights.length, layoutBlocks, downloads.length, compatibleFamilies.length, compatibleProducts.length]);

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, anchorId: string) => {
    e.preventDefault();
    setActiveAnchor(anchorId);
    const el = document.getElementById(anchorId);
    if (el) {
      const navHeight = subNavRef.current?.offsetHeight || 56;
      const top = el.getBoundingClientRect().top + window.scrollY - navHeight - 12;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
    if (typeof window !== 'undefined' && window.history?.replaceState) {
      window.history.replaceState(null, '', `#${anchorId}`);
    }
  };

  return (
    <div className="bg-[#fcfcfc] text-gray-800 min-h-screen flex flex-col font-sans selection:bg-[#005288] selection:text-white">
      {/* HERO & SYSTEM INTRODUCTION */}
      {hasHeroImage ? (
        <section className="relative w-full overflow-hidden bg-[#002845]">
          {heroIsVideo ? (
            <video
              src={heroImageUrl}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-auto max-h-[560px] object-cover block"
            />
          ) : (
            <img
              src={heroImageUrl}
              alt={title}
              className="w-full h-auto max-h-[560px] object-cover block"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-transparent flex items-center">
            <div className="container mx-auto px-6 md:px-12 max-w-7xl text-white py-12">
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-gray-300 mb-3">
                <Link href="/products?category=Light%20Management" className="hover:text-white transition-colors">
                  Light Management
                </Link>
                <span>/</span>
                <span className="text-[#e2c285]">{renderWithSup(title)}</span>
              </div>
              <span className="text-xs uppercase tracking-[0.25em] text-[#e2c285] font-bold block mb-2">
                {renderWithSup(subtitle)}
              </span>
              <h1 className="text-3xl md:text-5xl font-light uppercase tracking-wider mb-4 max-w-3xl">
                {renderWithSup(title)}
              </h1>
              <p className="text-sm md:text-base text-gray-200 font-light leading-relaxed max-w-2xl mb-8">
                {description}
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href={heroCtaLink}
                  className="bg-[#005288] hover:bg-[#003c64] text-white text-xs font-bold uppercase tracking-widest px-7 py-3.5 transition-colors inline-flex items-center gap-2 shadow-sm"
                >
                  {heroCtaText}
                  <FontAwesomeIcon icon={faArrowRight} />
                </a>
                {brochureUrl && (
                  <a
                    href={brochureUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/40 text-white text-xs font-bold uppercase tracking-widest px-6 py-3.5 transition-colors inline-flex items-center gap-2"
                  >
                    <FontAwesomeIcon icon={faFilePdf} />
                    Download Brochure
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="relative bg-gradient-to-br from-[#002845] via-[#003f6b] to-[#005288] text-white py-16 md:py-24 overflow-hidden">
          <div className="container mx-auto px-6 md:px-12 max-w-7xl relative z-10">
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-blue-200 mb-4">
              <Link href="/products?category=Light%20Management" className="hover:text-white transition-colors">
                Light Management
              </Link>
              <span>/</span>
              <span className="text-[#e2c285]">{renderWithSup(title)}</span>
            </div>
            <span className="text-xs uppercase tracking-[0.25em] text-[#e2c285] font-bold block mb-3">
              {renderWithSup(subtitle)}
            </span>
            <h1 className="text-3xl md:text-5xl font-light uppercase tracking-wider mb-5 max-w-3xl">
              {renderWithSup(title)}
            </h1>
            <p className="text-sm md:text-base text-blue-100/90 font-light leading-relaxed max-w-3xl mb-8">
              {description}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href={heroCtaLink}
                className="bg-white text-[#005288] hover:bg-gray-100 text-xs font-bold uppercase tracking-widest px-7 py-3.5 transition-colors inline-flex items-center gap-2 shadow-sm"
              >
                {heroCtaText}
                <FontAwesomeIcon icon={faArrowRight} />
              </a>
              {brochureUrl && (
                <a
                  href={brochureUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-transparent hover:bg-white/10 border border-white/50 text-white text-xs font-bold uppercase tracking-widest px-6 py-3.5 transition-colors inline-flex items-center gap-2"
                >
                  <FontAwesomeIcon icon={faFilePdf} />
                  Download Brochure
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {/* HORIZONTAL SECTION MENU BAR BELOW BANNER */}
      {(leftNavItems.length > 0 || rightNavItems.length > 0) && (
        <nav
          ref={subNavRef}
          aria-label="Section navigation"
          className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-gray-200 shadow-xs"
        >
          <div className="container mx-auto px-6 md:px-12 max-w-7xl flex items-center justify-between gap-4 min-h-[52px]">
            <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar">
              {leftNavItems.map((item) => {
                const isActive = activeAnchor === item.anchorId;
                return (
                  <a
                    key={item.anchorId}
                    href={`#${item.anchorId}`}
                    onClick={(e) => handleAnchorClick(e, item.anchorId)}
                    className={`px-3 py-2 text-xs font-semibold uppercase tracking-widest whitespace-nowrap border-b-2 transition-colors ${
                      isActive
                        ? 'text-[#005288] border-[#005288]'
                        : 'text-gray-600 border-transparent hover:text-[#005288] hover:border-[#005288]/50'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </div>
            {rightNavItems.length > 0 && (
              <div className="flex items-center gap-2 shrink-0 ml-auto">
                {rightNavItems.map((item) => {
                  const isActive = activeAnchor === item.anchorId;
                  return (
                    <a
                      key={item.anchorId}
                      href={`#${item.anchorId}`}
                      onClick={(e) => handleAnchorClick(e, item.anchorId)}
                      className={`px-3.5 py-2 text-xs font-bold uppercase tracking-widest whitespace-nowrap border transition-colors ${
                        isActive
                          ? 'bg-[#005288] text-white border-[#005288]'
                          : 'text-[#005288] border-[#005288]/30 bg-blue-50/40 hover:bg-[#005288] hover:text-white hover:border-[#005288]'
                      }`}
                    >
                      {item.label}
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </nav>
      )}

      {/* KEY FEATURES / HIGHLIGHTS GRID */}
      {highlights.length > 0 && (
        <section id="features" className="py-14 md:py-16 bg-white scroll-mt-20">
          <div className="container mx-auto px-6 md:px-12 max-w-7xl">
            <span className="text-[11px] uppercase tracking-[0.25em] text-[#005288] font-bold block mb-2">
              System Capabilities
            </span>
            <h2 className="text-2xl md:text-3xl font-light uppercase tracking-wider text-gray-900 mb-10">
              Key Features &amp; Advantages
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {highlights.map((item, idx) => {
                const iconUrl = item?.icon ? getImageUrl(item.icon, '') : '';
                const hasIcon = Boolean(iconUrl && iconUrl !== '/placeholder.png');
                return (
                  <div
                    key={item?.id || idx}
                    className="p-6 border border-gray-200 bg-[#fcfcfc] hover:border-[#005288]/40 transition-colors flex flex-col"
                  >
                    {hasIcon && (
                      <div className="relative h-12 w-12 mb-4">
                        <Image
                          src={iconUrl}
                          alt={item.title}
                          fill
                          className="object-contain"
                          unoptimized
                        />
                      </div>
                    )}
                    <h3 className="text-base font-medium uppercase tracking-wide text-gray-900 mb-2">
                      {renderWithSup(item.title)}
                    </h3>
                    {item.description && (
                      <p className="text-sm text-gray-600 font-light leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* DYNAMIC CMS CONTENT MODULES */}
      <main className="flex-1">
        {layoutBlocks.map((block: any, idx: number) => {
          const blockKey = block?.id || `${block?.blockType}-${idx}`;
          const anchorId = getLayoutBlockAnchorId(block, idx);

          const blockContent = (() => {
            switch (block?.blockType) {
            case 'html5Embed':
              return <Html5Module key={blockKey} block={block} />;

            case 'richText':
              return (
                <section key={blockKey} className={`${resolveSectionPadding(block.paddingTop, block.paddingBottom, 'pt-12', 'pb-12')}`}>
                  <div className="container mx-auto px-6 md:px-12 max-w-7xl">
                    {!block.hideTitle && (block.title || block.subtitle) && (
                      <div className="mb-8">
                        {block.subtitle && (() => {
                          const subColor = resolveSubtitleColor(block.subtitleColor, block.subtitleCustomColor, 'text-[#005288]');
                          return (
                            <span
                              className={`${resolveSubtitleSize(block.subtitleSize)} uppercase tracking-[0.25em] ${subColor.className} ${resolveFontWeight(block.subtitleBold, 'font-bold')} block mb-2`}
                              style={subColor.style}
                            >
                              {renderWithSup(block.subtitle)}
                            </span>
                          );
                        })()}
                        {block.title && (() => {
                          const tColor = resolveTitleColor(block.titleColor, block.titleCustomColor);
                          return (
                            <h2
                              className={`${resolveTitleSize(block.titleSize, 'text-2xl md:text-4xl')} ${resolveFontWeight(block.titleBold, 'font-light')} uppercase tracking-wider ${tColor.className}`}
                              style={tColor.style}
                            >
                              {renderWithSup(block.title)}
                            </h2>
                          );
                        })()}
                      </div>
                    )}
                    <div className="prose max-w-none text-gray-700">
                      {renderLexicalNodes(block?.content?.root?.children || [], blockKey)}
                    </div>
                  </div>
                </section>
              );

            case 'editorial': {
              const imgUrl = block.image ? getImageUrl(block.image, '') : '';
              const hasImg = Boolean(imgUrl && imgUrl !== '/placeholder.png');
              const isMediaRight = block.layout === 'split-right';
              const isGrid = block.layout === 'grid';
              const imageFit = block.imageFit;
              const isFitHeight = imageFit === 'fit-height';
              const isCover = imageFit === 'cover';
              const edMediaWrapperClass = isFitHeight
                ? 'relative h-[450px] w-full flex items-center justify-center overflow-hidden border border-gray-200 bg-white p-2'
                : isCover
                  ? 'relative h-[450px] w-full overflow-hidden border border-gray-200 bg-gray-50'
                  : 'relative w-full overflow-hidden border border-gray-200 bg-white';
              const edImgClass = isFitHeight
                ? 'h-full w-auto max-w-full object-contain block'
                : isCover
                  ? 'w-full h-full object-cover block'
                  : 'w-full h-auto block';

              return (
                <section key={blockKey} className={`${resolveSectionPadding(block.paddingTop, block.paddingBottom, 'pt-12', 'pb-12')}`}>
                  <div className="container mx-auto px-6 md:px-12 max-w-7xl">
                    {isGrid || !hasImg ? (
                      <div className="max-w-4xl">
                        {block.subtitle && (() => {
                          const subColor = resolveSubtitleColor(block.subtitleColor, block.subtitleCustomColor, 'text-[#005288]');
                          return (
                            <span
                              className={`${resolveSubtitleSize(block.subtitleSize)} uppercase tracking-[0.25em] ${subColor.className} ${resolveFontWeight(block.subtitleBold, 'font-bold')} block mb-2`}
                              style={subColor.style}
                            >
                              {renderWithSup(block.subtitle)}
                            </span>
                          );
                        })()}
                        {!block.hideTitle && block.title && (() => {
                          const tColor = resolveTitleColor(block.titleColor, block.titleCustomColor);
                          return (
                            <h2
                              className={`${resolveTitleSize(block.titleSize, 'text-2xl md:text-4xl')} ${resolveFontWeight(block.titleBold, 'font-light')} uppercase tracking-wider mb-5 ${tColor.className}`}
                              style={tColor.style}
                            >
                              {renderWithSup(block.title)}
                            </h2>
                          );
                        })()}
                        {block.content && (
                          <p className="text-sm md:text-base text-gray-600 font-light leading-relaxed whitespace-pre-line mb-6">
                            {renderInlineLinks(block.content, {
                              linkClassName: 'text-[#005288] hover:text-[#003c64] underline underline-offset-2 transition-colors pointer-events-auto relative z-30',
                            })}
                          </p>
                        )}
                        {hasImg && (
                          <div className={`${edMediaWrapperClass} mb-6`}>
                            <img src={imgUrl} alt={block.title || 'Editorial'} className={edImgClass} />
                          </div>
                        )}
                        {block.linkUrl && (
                          <Link
                            href={block.linkUrl}
                            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#005288] hover:text-[#003c64]"
                          >
                            {block.linkText || 'Learn More'}
                            <FontAwesomeIcon icon={faArrowRight} />
                          </Link>
                        )}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
                        <div className={isMediaRight ? 'order-2' : 'order-1'}>
                          <div className={`${edMediaWrapperClass} shadow-sm`}>
                            {isVideoMedia(block.image) ? (
                              <video src={imgUrl} controls playsInline className="w-full h-auto block" />
                            ) : (
                              <img src={imgUrl} alt={block.title || 'System Overview'} className={edImgClass} />
                            )}
                          </div>
                        </div>
                        <div className={isMediaRight ? 'order-1' : 'order-2'}>
                          {block.subtitle && (() => {
                            const subColor = resolveSubtitleColor(block.subtitleColor, block.subtitleCustomColor, 'text-[#005288]');
                            return (
                              <span
                                className={`${resolveSubtitleSize(block.subtitleSize)} uppercase tracking-[0.25em] ${subColor.className} ${resolveFontWeight(block.subtitleBold, 'font-bold')} block mb-2`}
                                style={subColor.style}
                              >
                                {renderWithSup(block.subtitle)}
                              </span>
                            );
                          })()}
                          {!block.hideTitle && block.title && (() => {
                            const tColor = resolveTitleColor(block.titleColor, block.titleCustomColor);
                            return (
                              <h2
                                className={`${resolveTitleSize(block.titleSize, 'text-2xl md:text-4xl')} ${resolveFontWeight(block.titleBold, 'font-light')} uppercase tracking-wider mb-5 ${tColor.className}`}
                                style={tColor.style}
                              >
                                {renderWithSup(block.title)}
                              </h2>
                            );
                          })()}
                          {block.content && (
                            <p className="text-sm md:text-base text-gray-600 font-light leading-relaxed whitespace-pre-line mb-6">
                              {renderInlineLinks(block.content, {
                                linkClassName: 'text-[#005288] hover:text-[#003c64] underline underline-offset-2 transition-colors pointer-events-auto relative z-30',
                              })}
                            </p>
                          )}
                          {block.linkUrl && (
                            <Link
                              href={block.linkUrl}
                              className="inline-flex items-center gap-2 bg-[#005288] hover:bg-[#003c64] text-white text-xs font-bold uppercase tracking-widest px-6 py-3 transition-colors"
                            >
                              {block.linkText || 'Learn More'}
                              <FontAwesomeIcon icon={faArrowRight} />
                            </Link>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              );
            }

            case 'hero':
              return <CarouselBlock key={blockKey} block={block} />;

            case 'scrollVideo':
              return <ScrollVideoBlock key={blockKey} block={block} />;

            case 'categoriesGrid':
              return (
                <CategoriesGridSection
                  key={blockKey}
                  title={block.title}
                  hideTitle={block.hideTitle}
                  titleColor={block.titleColor}
                  titleCustomColor={block.titleCustomColor}
                  titleSize={block.titleSize}
                  titleBold={block.titleBold}
                  subtitle={block.subtitle}
                  subtitleColor={block.subtitleColor}
                  subtitleCustomColor={block.subtitleCustomColor}
                  subtitleSize={block.subtitleSize}
                  subtitleBold={block.subtitleBold}
                  paddingTop={block.paddingTop}
                  paddingBottom={block.paddingBottom}
                  categories={block.categories || []}
                  blockIdx={blockKey}
                />
              );

            case 'highlightProducts': {
              const items = (Array.isArray(block.products) ? block.products : []).filter(
                (p: any) => p && typeof p === 'object',
              );
              if (items.length === 0) return null;
              return (
                <section key={blockKey} className={`${resolveSectionPadding(block.paddingTop, block.paddingBottom, 'pt-12', 'pb-12')} bg-white`}>
                  <div className="container mx-auto px-6 md:px-12 max-w-7xl">
                    {!block.hideTitle && (
                      <div className="mb-8">
                        {block.subtitle && (() => {
                          const subColor = resolveSubtitleColor(block.subtitleColor, block.subtitleCustomColor, 'text-[#005288]');
                          return (
                            <span
                              className={`${resolveSubtitleSize(block.subtitleSize)} uppercase tracking-[0.25em] ${subColor.className} ${resolveFontWeight(block.subtitleBold, 'font-bold')} block mb-2`}
                              style={subColor.style}
                            >
                              {renderWithSup(block.subtitle)}
                            </span>
                          );
                        })()}
                        {block.title && (() => {
                          const tColor = resolveTitleColor(block.titleColor, block.titleCustomColor);
                          return (
                            <h2
                              className={`${resolveTitleSize(block.titleSize, 'text-2xl md:text-4xl')} ${resolveFontWeight(block.titleBold, 'font-light')} uppercase tracking-wider ${tColor.className}`}
                              style={tColor.style}
                            >
                              {renderWithSup(block.title)}
                            </h2>
                          );
                        })()}
                      </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {items.map((prod: any) => {
                        const famObj = prod.families && typeof prod.families === 'object' ? prod.families : null;
                        const targetHref = famObj
                          ? `/families/${encodeURIComponent(String(famObj.slug || famObj.id))}`
                          : `/products/${encodeURIComponent(String(prod.id))}/datasheet`;
                        const imgUrl = getImageUrl(prod.images || (Array.isArray(famObj?.media) ? famObj.media[0] : famObj?.media));
                        return (
                          <Link
                            key={prod.id}
                            href={targetHref}
                            className="group border border-gray-200 bg-white hover:border-[#005288]/50 transition-all shadow-xs flex flex-col"
                          >
                            <div className="relative h-52 w-full bg-gray-50 flex items-center justify-center p-4 overflow-hidden">
                              <Image
                                src={imgUrl}
                                alt={prod.name || 'Product'}
                                fill
                                className="object-contain p-4 group-hover:scale-105 transition-transform duration-300"
                                unoptimized
                              />
                            </div>
                            <div className="p-4 border-t border-gray-100 flex-1 flex flex-col justify-between">
                              <div>
                                <h3 className="text-sm font-medium text-gray-900 group-hover:text-[#005288] transition-colors">
                                  {renderWithSup(prod.name)}
                                </h3>
                                {prod.description && (
                                  <p className="text-xs text-gray-500 mt-1 line-clamp-2 font-light">
                                    {prod.description}
                                  </p>
                                )}
                              </div>
                              <span className="text-[11px] font-bold uppercase tracking-wider text-[#005288] mt-3 inline-flex items-center gap-1.5">
                                View Details <FontAwesomeIcon icon={faArrowRight} className="text-[10px]" />
                              </span>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </section>
              );
            }

            case 'inspiration': {
              const projects = (Array.isArray(block.projects) ? block.projects : []).filter(
                (p: any) => p && typeof p === 'object',
              );
              if (projects.length === 0) return null;
              return (
                <section key={blockKey} className={`${resolveSectionPadding(block.paddingTop, block.paddingBottom, 'pt-12', 'pb-12')} bg-gray-50`}>
                  <div className="container mx-auto px-6 md:px-12 max-w-7xl">
                    {!block.hideTitle && (
                      <div className="mb-8">
                        {block.subtitle && (() => {
                          const subColor = resolveSubtitleColor(block.subtitleColor, block.subtitleCustomColor, 'text-[#005288]');
                          return (
                            <span
                              className={`${resolveSubtitleSize(block.subtitleSize)} uppercase tracking-[0.25em] ${subColor.className} ${resolveFontWeight(block.subtitleBold, 'font-bold')} block mb-2`}
                              style={subColor.style}
                            >
                              {renderWithSup(block.subtitle)}
                            </span>
                          );
                        })()}
                        {block.title && (() => {
                          const tColor = resolveTitleColor(block.titleColor, block.titleCustomColor);
                          return (
                            <h2
                              className={`${resolveTitleSize(block.titleSize, 'text-2xl md:text-4xl')} ${resolveFontWeight(block.titleBold, 'font-light')} uppercase tracking-wider ${tColor.className}`}
                              style={tColor.style}
                            >
                              {renderWithSup(block.title)}
                            </h2>
                          );
                        })()}
                      </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {projects.map((proj: any) => {
                        const imgUrl = getImageUrl(proj.featuredImage || proj.heroImage || (Array.isArray(proj.gallery) ? proj.gallery[0] : null));
                        return (
                          <Link
                            key={proj.id}
                            href={proj.slug ? `/projects/${encodeURIComponent(String(proj.slug))}` : '/projects'}
                            className="group border border-gray-200 bg-white overflow-hidden hover:border-[#005288]/50 transition-colors"
                          >
                            <div className="relative h-56 w-full bg-gray-100">
                              {imgUrl !== '/placeholder.png' ? (
                                <Image
                                  src={imgUrl}
                                  alt={proj.title || proj.name || 'Project'}
                                  fill
                                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                                  unoptimized
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-300">
                                  <FontAwesomeIcon icon={faProjectDiagram} className="text-4xl" />
                                </div>
                              )}
                            </div>
                            <div className="p-5">
                              <h3 className="text-base font-medium text-gray-900 group-hover:text-[#005288] transition-colors">
                                {renderWithSup(proj.title || proj.name || 'Reference Project')}
                              </h3>
                              {proj.location && (
                                <p className="text-xs text-gray-500 mt-1 font-mono uppercase">
                                  {proj.location}
                                </p>
                              )}
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </section>
              );
            }

              default:
                return null;
            }
          })();

          if (!blockContent) return null;

          return (
            <div key={blockKey} id={anchorId} className="scroll-mt-20">
              {blockContent}
            </div>
          );
        })}

        {/* DOWNLOADS & BROCHURES */}
        {downloads.length > 0 && (
          <section id="downloads" className="py-12 md:py-16 bg-white scroll-mt-20">
            <div className="container mx-auto px-6 md:px-12 max-w-7xl">
              <span className="text-[11px] uppercase tracking-[0.25em] text-[#005288] font-bold block mb-2">
                Technical Documentation
              </span>
              <h2 className="text-2xl md:text-3xl font-light uppercase tracking-wider text-gray-900 mb-8">
                Downloads &amp; Brochures
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {downloads.map((doc, idx) => {
                  const fileUrl = getMediaUrl(doc?.file);
                  if (!fileUrl) return null;
                  return (
                    <a
                      key={doc?.id || idx}
                      href={fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-4 p-5 border border-gray-200 bg-[#fcfcfc] hover:border-[#005288] hover:bg-blue-50/30 transition-colors group"
                    >
                      <div>
                        <h3 className="text-sm font-medium text-gray-900 group-hover:text-[#005288]">
                          {renderWithSup(doc.title)}
                        </h3>
                        {doc.description && (
                          <p className="text-xs text-gray-500 mt-1 font-light">{doc.description}</p>
                        )}
                      </div>
                      <FontAwesomeIcon icon={faDownload} className="text-[#005288] shrink-0" />
                    </a>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* COMPATIBLE PRODUCT FAMILIES & PRODUCTS */}
        <section id="compatible-products" className="py-16 md:py-20 bg-gray-50 scroll-mt-20">
          <div className="container mx-auto px-6 md:px-12 max-w-7xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-5 border-b border-gray-200">
              <div>
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#005288] font-bold block mb-2">
                  {renderWithSup(compatibleSubtitle)}
                </span>
                <h2 className="text-2xl md:text-4xl font-light uppercase tracking-wider text-gray-900">
                  {renderWithSup(compatibleTitle)}
                </h2>
              </div>
              <Link
                href={viewAllProductsUrl}
                className="inline-flex items-center gap-2 bg-[#005288] hover:bg-[#003c64] text-white text-xs font-bold uppercase tracking-widest px-6 py-3 transition-colors self-start md:self-auto"
              >
                Browse All Compatible Products
                <FontAwesomeIcon icon={faArrowRight} />
              </Link>
            </div>

            {compatibleFamilies.length > 0 && (
              <div className="mb-12">
                <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-gray-500 font-bold mb-5 flex items-center gap-2">
                  <FontAwesomeIcon icon={faLayerGroup} className="text-[#005288]" />
                  Compatible Product Families
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {compatibleFamilies.map((fam: any) => {
                    const imgUrl = getImageUrl(Array.isArray(fam.media) ? fam.media[0] : fam.media);
                    return (
                      <Link
                        key={fam.id}
                        href={`/families/${encodeURIComponent(String(fam.slug || fam.id))}`}
                        className="group bg-white border border-gray-200 hover:border-[#005288]/50 transition-all shadow-xs flex flex-col"
                      >
                        <div className="relative h-52 w-full bg-white flex items-center justify-center p-4 overflow-hidden">
                          <Image
                            src={imgUrl}
                            alt={fam.name || 'Product Family'}
                            fill
                            className="object-contain p-4 group-hover:scale-105 transition-transform duration-300"
                            unoptimized
                          />
                        </div>
                        <div className="p-5 border-t border-gray-100 flex-1 flex flex-col justify-between">
                          <div>
                            <h4 className="text-base font-medium text-gray-900 group-hover:text-[#005288] transition-colors">
                              {renderWithSup(fam.name)}
                            </h4>
                            {fam.description && (
                              <p className="text-xs text-gray-500 mt-1.5 line-clamp-2 font-light">
                                {fam.description}
                              </p>
                            )}
                          </div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#005288] mt-4 inline-flex items-center gap-1.5">
                            Explore Series <FontAwesomeIcon icon={faArrowRight} className="text-[10px]" />
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {compatibleProducts.length > 0 && (
              <div>
                <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-gray-500 font-bold mb-5">
                  Compatible Individual Products
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {compatibleProducts.map((prod: any) => {
                    const famObj = prod.families && typeof prod.families === 'object' ? prod.families : null;
                    const prodHref = famObj
                      ? `/families/${encodeURIComponent(String(famObj.slug || famObj.id))}`
                      : `/products/${encodeURIComponent(String(prod.id))}/datasheet`;
                    const imgUrl = getImageUrl(prod.images || (Array.isArray(famObj?.media) ? famObj.media[0] : famObj?.media));
                    return (
                      <Link
                        key={prod.id}
                        href={prodHref}
                        className="group bg-white border border-gray-200 hover:border-[#005288]/50 transition-all shadow-xs flex flex-col"
                      >
                        <div className="relative h-48 w-full bg-white flex items-center justify-center p-4 overflow-hidden">
                          <Image
                            src={imgUrl}
                            alt={prod.name || 'Product'}
                            fill
                            className="object-contain p-4 group-hover:scale-105 transition-transform duration-300"
                            unoptimized
                          />
                        </div>
                        <div className="p-4 border-t border-gray-100 flex-1 flex flex-col justify-between">
                          <div>
                            {famObj?.name && (
                              <span className="text-[10px] font-mono uppercase tracking-wider text-[#005288] block mb-1">
                                {renderWithSup(famObj.name)}
                              </span>
                            )}
                            <h4 className="text-sm font-medium text-gray-900 group-hover:text-[#005288] transition-colors">
                              {renderWithSup(prod.name)}
                            </h4>
                            {prod.description && (
                              <p className="text-xs text-gray-500 mt-1 line-clamp-2 font-light">
                                {prod.description}
                              </p>
                            )}
                          </div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#005288] mt-3 inline-flex items-center gap-1.5">
                            View Product <FontAwesomeIcon icon={faArrowRight} className="text-[10px]" />
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {compatibleFamilies.length === 0 && compatibleProducts.length === 0 && (
              <div className="bg-white border border-gray-200 p-8 md:p-12 text-center">
                <p className="text-sm text-gray-600 font-light max-w-xl mx-auto mb-6">
                  Explore all compatible luminaires, sensors, dimmers, and control components designed for {renderWithSup(title)}.
                </p>
                <Link
                  href={viewAllProductsUrl}
                  className="inline-flex items-center gap-2 bg-[#005288] hover:bg-[#003c64] text-white text-xs font-bold uppercase tracking-widest px-7 py-3.5 transition-colors"
                >
                  Browse Light Management Products
                  <FontAwesomeIcon icon={faArrowRight} />
                </Link>
              </div>
            )}
          </div>
        </section>
      </main>

      {defaults.slug === 'infinite-iot-lighting' && (
        <section className="bg-white border-t border-gray-200 py-5 px-6 md:px-12">
          <div className="container mx-auto max-w-7xl text-xs md:text-sm text-gray-600 font-sans">
            <span className="font-semibold text-gray-800">Smart Systems:</span>{' '}
            <Link
              href="/products/smart-lighting/privacy-policy"
              className="text-[#005288] hover:underline font-medium"
            >
              Privacy Policy
            </Link>{' '}
            and{' '}
            <Link
              href="/products/smart-lighting/terms-of-use"
              className="text-[#005288] hover:underline font-medium"
            >
              Terms of Use
            </Link>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}
