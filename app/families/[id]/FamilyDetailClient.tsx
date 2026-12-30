"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */

import { useState, useEffect, useMemo, useRef, useCallback, Fragment } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import ScrollVideoBlock from './ScrollVideoBlock';
import {
  resolveTitleColor,
  resolveTitleSize,
  resolveSubtitleColor,
  resolveSubtitleSize,
  resolveFontWeight,
  resolveSectionPadding
} from '../../utils/typography';
import { formatSpecValue, roundToTwoDecimals, roundEfficacyToWholeNumber } from '../../utils/formatDecimals';
import { renderInlineLinks } from '../../utils/text';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faDownload,
  faFilePdf,
  faLightbulb,
  faCheck,
  faTimes,
  faInfoCircle,
  faSlidersH,
  faSearch,
  faCogs,
  faChevronLeft,
  faChevronRight,
  faProjectDiagram,
  faExternalLinkAlt,
  faSort,
  faSortUp,
  faSortDown
} from '@fortawesome/free-solid-svg-icons';

interface MediaFile {
  url: string;
  filename?: string;
}

interface Product {
  id: string;
  name: string; // Model Number
  description?: string;
  categories: { id: string; name: string }[];
  images?: { url: string; alt?: string; filename?: string };
  colour?: string;
  power?: string;
  colourTemperature?: string;
  specifications?: Record<string, unknown> | null;
  datasheetPdf?: MediaFile | null;
  userManual?: MediaFile | null;
  photometryLdt?: MediaFile | null;
  photometryIes?: MediaFile | null;
  photometryIesFiles?: (MediaFile | any)[] | null;
  lightSpectrumGraph?: MediaFile | null;
  lightSpectrumGraphs?: (MediaFile | any)[] | null;
  photometricPolarDiagram?: MediaFile | null;
  photometricPolarDiagrams?: (MediaFile | any)[] | null;
  beamAngleDiagram?: MediaFile | null;
  beamAngleDiagrams?: (MediaFile | any)[] | null;
  lineDrawing?: MediaFile | null;
  techDocControlGear?: MediaFile | null;
  techDocContainingProduct?: MediaFile | null;
  techDocLightSource?: MediaFile | null;
  symbols?: SymbolItem[] | null;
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
  icon?: { url?: string; alt?: string; filename?: string;[key: string]: any } | string | null;
  isHighlighted?: boolean;
}

interface Block {
  blockType: string;
  id?: string;
  title?: string;
  hideTitle?: boolean;
  titleColor?: string;
  titleCustomColor?: string;
  titleSize?: string;
  titleBold?: boolean;
  subtitle?: string;
  subtitleColor?: string;
  subtitleCustomColor?: string;
  subtitleSize?: string;
  subtitleBold?: boolean;
  content?: string;
  image?: any;
  imageFit?: 'cover' | 'fit-width' | 'fit-height';
  linkText?: string;
  linkUrl?: string;
  layout?: 'grid' | 'split-left' | 'split-right';
  paddingTop?: string;
  paddingBottom?: string;
  products?: any[];
  projects?: any[];
  video?: any;
  mobileVideo?: any;
  captions?: any[];
}

export interface AccessoryItem {
  id?: string;
  modelNumber?: string;
  modelNo?: string;
  mmCode?: string;
  name?: string;
  title?: string;
  description?: string;
  colour?: string;
  color?: string;
  image?: { url: string; alt?: string; filename?: string } | string | null;
  product?: Product | string | null;
  specifications?: Record<string, unknown> | null;
}

interface Family {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  media: MediaItem[];
  products: Product[];
  accessoryProducts?: (Product | string)[];
  accessories?: AccessoryItem[];
  features?: { id?: string; feature: string }[];
  symbols?: SymbolItem[];
  layout?: Block[];
  selectedParameters?: string[];
  userManual?: MediaFile | null;
  dismantleInstructionPdf?: MediaFile | null;
  lineDrawing?: MediaFile | null;
  lightSpectrumGraph?: MediaFile | null;
  lightSpectrumGraphs?: (MediaFile | any)[] | null;
  spectrumImage?: MediaFile | null;
  photometryLdt?: MediaFile | null;
  photometryIes?: MediaFile | null;
  photometryIesFiles?: (MediaFile | any)[] | null;
  photometricPolarDiagrams?: (MediaFile | any)[] | null;
  beamAngleDiagrams?: (MediaFile | any)[] | null;
  datasheet?: {
    enabled?: boolean;
    mode?: 'editor' | 'upload' | null;
    uploadedPdf?: MediaFile | any | null;
    title?: string | null;
    subtitle?: string | null;
    headerImage?: any;
    pages?: any[];
    notes?: string | null;
  } | null;
}

interface FamilyDetailClientProps {
  family: Family;
  initialSkus?: any[];
  initialAccessorySkus?: any[];
  initialSymbols?: SymbolItem[];
}

const isPlaceholderFile = (f: any): boolean => {
  if (!f) return true;
  if (typeof f === 'string') {
    const trimmed = f.trim().toLowerCase();
    return (
      !trimmed ||
      trimmed === '/placeholder.png' ||
      trimmed === 'placeholder.png' ||
      /\/placeholder([-_.][^/]*)?\.png$/i.test(trimmed) ||
      /^placeholder[-_.].*\.png$/i.test(trimmed) ||
      /^[0-9a-f]{24}$/.test(trimmed)
    );
  }
  const fname = String(f.filename || '').trim().toLowerCase();
  const url = String(f.url || '').trim().toLowerCase();
  const alt = String(f.alt || '').trim().toLowerCase();
  if (
    fname === 'placeholder.png' ||
    /^placeholder[-_.].*\.png$/i.test(fname) ||
    url === '/placeholder.png' ||
    /\/placeholder([-_.][^/]*)?\.png$/i.test(url) ||
    alt === 'placeholder image'
  ) {
    return true;
  }
  return !Boolean(f.url || f.filename);
};

// Helper to safely resolve media and image URLs (supporting Vercel Blob CDN)
const getImageUrl = (image: any): string => {
  if (!image || isPlaceholderFile(image)) return '/placeholder.png';
  const baseUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';

  const resolveAbsoluteUrl = (rawUrl: string): string => {
    const url = rawUrl.includes('%25') ? rawUrl.replace(/%25([0-9A-Fa-f]{2})/g, '%$1') : rawUrl;
    if (url.startsWith('http') || url.startsWith('//')) {
      const isLocalhostUrl = url.includes('localhost:3000') || url.includes('127.0.0.1:3000');
      const isBaseUrlLocalhost = baseUrl.includes('localhost:3000') || baseUrl.includes('127.0.0.1:3000');
      if (isLocalhostUrl && !isBaseUrlLocalhost) {
        return url
          .replace(/^https?:\/\/localhost:3000/, baseUrl)
          .replace(/^https?:\/\/127.0.0.1:3000/, baseUrl);
      }
      return url;
    }
    return '';
  };

  if (typeof image === 'string') {
    if (image.startsWith('http') || image.startsWith('//')) {
      const resolved = resolveAbsoluteUrl(image);
      return resolved || image;
    }
    if (image.startsWith('/')) {
      return image;
    }
    if (/^[0-9a-fA-F]{24}$/.test(image)) {
      return '/placeholder.png';
    }
    const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
    return `${cleanBaseUrl}/media/${image}`;
  }

  if (image.url) {
    if (image.url.startsWith('http') || image.url.startsWith('//')) {
      return resolveAbsoluteUrl(image.url);
    }
    if (/^[0-9a-fA-F]{24}$/.test(image.url)) {
      return '/placeholder.png';
    }
    const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
    const cleanPath = image.url.startsWith('/') ? image.url : `/${image.url}`;
    return `${cleanBaseUrl}${cleanPath}`;
  }
  if (image.filename) {
    const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
    return `${cleanBaseUrl}/media/${image.filename}`;
  }
  return '/placeholder.png';
};

const getMediaUrl = (media: any): string => {
  if (!media) return '';
  const baseUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';

  const resolveAbsoluteUrl = (rawUrl: string): string => {
    const url = rawUrl.includes('%25') ? rawUrl.replace(/%25([0-9A-Fa-f]{2})/g, '%$1') : rawUrl;
    if (url.startsWith('http') || url.startsWith('//')) {
      const isLocalhostUrl = url.includes('localhost:3000') || url.includes('127.0.0.1:3000');
      const isBaseUrlLocalhost = baseUrl.includes('localhost:3000') || baseUrl.includes('127.0.0.1:3000');
      if (isLocalhostUrl && !isBaseUrlLocalhost) {
        return url
          .replace(/^https?:\/\/localhost:3000/, baseUrl)
          .replace(/^https?:\/\/127.0.0.1:3000/, baseUrl);
      }
      return url;
    }
    return '';
  };

  if (typeof media === 'string') {
    if (/^[0-9a-fA-F]{24}$/.test(media.trim())) {
      return '';
    }
    if (media.startsWith('http') || media.startsWith('//')) {
      return resolveAbsoluteUrl(media);
    }
    if (media.startsWith('/')) {
      return media;
    }
    const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
    return `${cleanBaseUrl}/media/${media}`;
  }

  if (media.url) {
    if (media.url.startsWith('http') || media.url.startsWith('//')) {
      return resolveAbsoluteUrl(media.url);
    }
    const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
    const cleanPath = media.url.startsWith('/') ? media.url : `/${media.url}`;
    return `${cleanBaseUrl}${cleanPath}`;
  }
  if (media.filename) {
    const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
    return `${cleanBaseUrl}/media/${media.filename}`;
  }
  return '';
};

// Helper to check for a valid uploaded media file (rejects unpopulated 24-char MongoDB ObjectIds and placeholder.png)
const isValidFile = (f: any): boolean => !isPlaceholderFile(f);

// Helper to clean up and deduplicate raw IP values (e.g. "IP65/IP65" -> "IP65")
const formatIpRating = (ipStr: string): string => {
  if (!ipStr || ipStr === '—' || ipStr === 'undefined' || ipStr === 'null') return '—';

  const clean = String(ipStr).trim();
  const parts = clean.split(/[\/,;]/).map(p => p.trim()).filter(Boolean);

  const normalizedParts = parts.map(p => {
    if (/^ip\d+/i.test(p)) {
      return p.toUpperCase();
    }
    return p;
  });

  const unique = Array.from(new Set(normalizedParts));
  if (unique.length === 1) {
    return unique[0];
  }

  return unique.join('/');
};

// Helper to format beam angle values and safely display legacy compound angles (e.g. "2436" -> "24/36")
const formatBeamAngle = (angleStr: unknown): string => {
  if (angleStr === null || angleStr === undefined || angleStr === '' || angleStr === '—' || angleStr === 'undefined' || angleStr === 'null') return '—';
  const clean = String(angleStr).trim();
  if (/^(2436|2445|2545)$/.test(clean)) {
    return `${clean.slice(0, 2)}/${clean.slice(2)}`;
  }
  return clean;
};

// Helper to expand lookups with database schema keys dynamically
const expandSpecNames = (specNames: string[]): string[] => {
  const expanded: string[] = [];
  for (const name of specNames) {
    const lower = name.toLowerCase();
    if (lower.includes('model') || lower.includes('item_no') || lower.includes('art_nr')) {
      expanded.push('customer_model_no_new', 'model_number', 'yk_model_no', 'customer_model_no_old', 'modelNo');
    }
    if ((lower.includes('flux') || lower.includes('lumen')) && !lower.includes('cone')) {
      expanded.push(
        'total_luminous_flux_lm',
        'useful_luminous_flux_lm',
        'light_source_useful_luminous_flux_lm',
        'total_luminous_flux',
        'useful_luminous_flux',
        'light_source_useful_luminous_flux',
        'flux',
        'lumens'
      );
    }
    if ((lower.includes('cct') || lower.includes('temp')) && !lower.includes('operat') && !lower.includes('ambient')) {
      expanded.push(
        'correlated_colour_temperature',
        'cct_k',
        'cct',
        'colourtemperature',
        'colortemperature',
        'colour_temperature',
        'color_temperature',
        'colour_temp',
        'colortemp',
        'correlated_color_temperature'
      );
    }
    if (lower.includes('operat') || lower.includes('ambient')) {
      expanded.push('operating_temperature', 'working_temperature', 'temperature_of_ambient');
    }
    if ((lower.includes('colour') || lower.includes('color')) && !lower.includes('temp') && !lower.includes('cct') && !lower.includes('rendering') && !lower.includes('consistency')) {
      expanded.push('fitting_colour', 'housing_colour', 'colour', 'color', 'luminaires_color');
    }
    if (
      (lower.includes('power') || lower.includes('watt') || lower.includes('system power')) &&
      !lower.includes('factor') &&
      !lower.includes('equivalent') &&
      !lower.includes('standby')
    ) {
      expanded.push('on_mode_power_w', 'wattage', 'power', 'on_mode_power', 'light_source_on_mode_power_w', 'energy_consumption_on_mode');
    }
    if (lower.includes('efficacy')) {
      expanded.push('total_mains_efficacy_lmw', 'luminous_efficacy', 'efficacy', 'total_efficacy_lmw', 'mains_efficacy');
    }
    if (lower.includes('ip')) {
      expanded.push('ip', 'ip_rating', 'iprating');
    }
    if (lower.includes('cri') || /(^|[^a-z])ra([^a-z]|$)/i.test(lower) || lower.includes('rendering')) {
      expanded.push('ra', 'cri', 'colour_rendering_index', 'color_rendering_index', 'cri_lower_80');
    }
    if (lower.includes('gear') || lower.includes('control') || lower.includes('connector')) {
      expanded.push('control_gear', 'driver_type', 'driver_model', 'dimming_type', 'type_terminal block');
    }
    if (lower.includes('volt')) {
      expanded.push('rated_voltage_v', 'voltage', 'input_voltage', 'operating_voltage');
    }
    if (lower.includes('beam')) {
      expanded.push('beam_angle', 'beam', 'beamAngle', 'dls_beam_angle');
    }
    if (lower.includes('base') || lower.includes('cap')) {
      expanded.push('cap_type', 'cap_base', 'lamp_holder_type', 'lamp_source', 'lampBase', 'lamp_base');
    }
    if (lower.includes('housing') || lower.includes('material')) {
      expanded.push('housing_material', 'housingMaterial');
    }
    if (lower.includes('diffuser') || lower.includes('cover')) {
      expanded.push('diffuser_material', 'cover_material', 'coverMaterial');
    }
    if (lower.includes('dimen') || lower.includes('size')) {
      expanded.push('dimensions_mm', 'dimensions', 'height_mm', 'width_mm', 'length_mm');
    }
    if (lower.includes('weight')) {
      expanded.push('net_weight_g', 'net_weight', 'weight_g', 'weight');
    }
    expanded.push(name);
  }
  return Array.from(new Set(expanded));
};

const isFieldFilled = (val: any): boolean => {
  if (val === undefined || val === null) return false;
  const str = String(val).trim();
  return str !== '' && str !== '—' && str !== '-' && str.toLowerCase() !== 'undefined' && str.toLowerCase() !== 'null' && str.toLowerCase() !== 'n/a';
};

const parseDescriptionSpecs = (desc: string): Record<string, string> => {
  const specs: Record<string, string> = {};
  if (!desc) return specs;
  const parts = desc.split('/').map(p => p.trim());
  for (const part of parts) {
    if (part.includes(':')) {
      const [key, val] = part.split(':').map(x => x.trim());
      const lowerKey = key.toLowerCase();
      if (lowerKey === 'housing material') specs['housing_material'] = val;
      else if (lowerKey === 'cover material') specs['diffuser_material'] = val;
      else if (lowerKey === 'color' || lowerKey === 'colour') specs['fitting_colour'] = val;
      else if (lowerKey === 'dimming type') {
        specs['dimming_type'] = val;
        specs['control_gear'] = val;
        specs['connector'] = val;
      }
      else if (lowerKey === 'recessed cut out') specs['recessed_cut_out'] = val;
      else if (lowerKey === 'shape') specs['shape'] = val;
    } else {
      const lowerPart = part.toLowerCase();
      if (/^ac\d+~\d+/i.test(part) || /^ac\d+-\d+/i.test(part)) {
        const v = part.replace(/^ac/i, '').replace('~', '-');
        specs['rated_voltage_v'] = `${v} VAC`;
        specs['voltage'] = `${v} VAC`;
        specs['frequency_hz'] = '50/60 Hz';
        specs['frequency'] = '50/60 Hz';
      }
      else if (/^ip\d+/i.test(part)) {
        specs['ip'] = part;
        specs['ipRating'] = part;
      }
      else if (/^cl\s+[i|v|x]+/i.test(part)) {
        specs['protection_class'] = part;
      }
      else if (lowerPart.includes('hrs') || lowerPart.includes('lifetime') || lowerPart.includes('life')) {
        specs['norminal_life_h'] = part;
        specs['nominal_life_h'] = part;
      }
      else if (/^\d+°/.test(part)) {
        specs['beam_angle'] = part;
      }
    }
  }
  return specs;
};

const isPlaceholderMmCode = (raw?: string | null): boolean => {
  if (!raw) return true;
  const trimmed = String(raw).trim();
  return !trimmed || trimmed === '?' || /^tbd:/i.test(trimmed) || /^[-–—]+$/.test(trimmed);
};

const formatMmCode = (raw?: string | null): string => {
  if (isPlaceholderMmCode(raw)) return '—';
  const trimmed = String(raw).trim();
  if (trimmed.includes('/')) {
    const afterSlash = trimmed.split('/').pop()?.trim();
    if (afterSlash && !isPlaceholderMmCode(afterSlash)) return afterSlash;
  }
  return trimmed;
};

// Extraction utility for technical parameters inside product specifications JSON (RZB Style)
// Prioritizes General Data specifications first for all parameters
const getRawProductSpec = (productObj: any, specNames: string[], defaultValue = '—'): string => {
  if (!productObj) return defaultValue;

  const targetProduct = productObj.product && typeof productObj.product === 'object' ? productObj.product : productObj;
  const expandedNames = expandSpecNames(specNames);

  // 1. MM Code check: if looking specifically for MM code
  for (const name of expandedNames) {
    if (name === 'mm_code' || name === 'sku_name' || name === 'yk_product_code') {
      if (isFieldFilled(productObj.name) && /^MM/i.test(String(productObj.name))) return String(productObj.name).trim();
      if (isFieldFilled(targetProduct.name) && /^MM/i.test(String(targetProduct.name))) return String(targetProduct.name).trim();
    }
  }

  // 2. ALL PARAMETERS COME FROM GENERAL DATA FIRST:
  const specs = (targetProduct.specifications || productObj.specifications) as Record<string, unknown> | undefined;
  if (specs) {
    for (const name of expandedNames) {
      if (isFieldFilled(specs[name])) {
        return String(specs[name]).trim();
      }
    }
  }

  // 3. Parsed description specifications from General Data description
  const generalDesc = (specs?.description as string) || targetProduct.description || productObj.description || '';
  if (generalDesc) {
    const descSpecs = parseDescriptionSpecs(generalDesc);
    for (const name of expandedNames) {
      if (isFieldFilled(descSpecs[name])) {
        return descSpecs[name];
      }
    }
  }

  // 4. Fallback to direct entry attributes on targetProduct / productObj only if not found in General Data
  for (const name of expandedNames) {
    if (name === 'customer_model_no_new' || name === 'model_number' || name === 'modelNo' || name === 'model_identifier' || name === 'customer_model_no_old') {
      if (isFieldFilled(targetProduct.name)) return String(targetProduct.name).trim();
      if (isFieldFilled(productObj.name)) return String(productObj.name).trim();
      if (isFieldFilled(productObj.modelNumber)) return String(productObj.modelNumber).trim();
    }
    if (name === 'power' || name === 'System power' || name === 'wattage' || name === 'on_mode_power_w') {
      const pwr = targetProduct.power || targetProduct.wattage || productObj.wattage || productObj.power;
      if (isFieldFilled(pwr)) return String(pwr).trim();
    }
    if (name === 'colourTemperature' || name === 'Color Temperature' || name === 'CCT' || name === 'cct_k' || name === 'correlated_colour_temperature' || name === 'colour_temperature') {
      const ct = targetProduct.colourTemperature || targetProduct.colorTemperature || productObj.colourTemperature;
      if (isFieldFilled(ct)) return String(ct).trim();
    }
    if (name === 'colour' || name === 'color' || name === 'Colour' || name === 'Color' || name === 'fitting_colour') {
      const col = targetProduct.colour || targetProduct.color || productObj.colour;
      if (isFieldFilled(col) && !/^\d{4}/.test(String(col).trim())) return String(col).trim();
    }
    if (name === 'ipRating' || name === 'IP rating' || name === 'IP Rating' || name === 'ip') {
      const ipVal = targetProduct.ip || productObj.ip;
      if (isFieldFilled(ipVal)) return String(ipVal).trim();
    }
    if (name === 'controlGear' || name === 'control_gear' || name === 'Control gear' || name === 'type_terminal block' || name === 'cap_type') {
      const gear = targetProduct.connector || productObj.connector;
      if (isFieldFilled(gear)) return String(gear).trim();
    }
  }

  return defaultValue;
};

const getProductSpec = (productObj: any, specNames: string[], defaultValue = '—'): string => {
  const raw = getRawProductSpec(productObj, specNames, defaultValue);
  return raw === defaultValue ? defaultValue : formatSpecValue(raw, specNames);
};

const findSpecInRecord = (
  record: Record<string, unknown> | undefined,
  names: string[]
): string | null => {
  if (!record) return null;
  for (const name of names) {
    if (isFieldFilled(record[name])) {
      return String(record[name]).trim();
    }
  }
  let normalizedEntries: Map<string, unknown> | null = null;
  for (const name of names) {
    const target = name.trim().toLowerCase();
    if (!normalizedEntries) {
      normalizedEntries = new Map();
      for (const [k, v] of Object.entries(record)) {
        normalizedEntries.set(k.trim().toLowerCase(), v);
      }
    }
    const val = normalizedEntries.get(target);
    if (isFieldFilled(val)) {
      return String(val).trim();
    }
  }
  return null;
};

const getRawSkuSpec = (sku: any, specNames: string[], defaultValue = ''): string => {
  if (!sku) return defaultValue;

  const parent = sku.product && typeof sku.product === 'object' ? sku.product : null;
  const expandedNames = expandSpecNames(specNames);

  // 1. MM Code & direct SKU Luminaire Colour override check
  for (const name of expandedNames) {
    if (name === 'mm_code' || name === 'sku_name' || name === 'yk_product_code') {
      if (isFieldFilled(sku.name) && !isPlaceholderMmCode(sku.name)) return String(sku.name).trim();
    }
    if (
      !sku.isFallbackProduct &&
      (name === 'colour' || name === 'color' || name === 'Colour' || name === 'Color' || name === 'fitting_colour' || name === 'housing_colour' || name === 'luminaires_color')
    ) {
      const skuCol = sku.colour || sku.color;
      if (isFieldFilled(skuCol) && String(skuCol).trim() !== '/' && !/^\d{4}/.test(String(skuCol).trim())) {
        return String(skuCol).trim();
      }
    }
  }

  // 2. ALL PARAMETERS COME FROM GENERAL DATA FIRST (specifications JSON):
  // A) Check SKU specifications JSON (holds General Data spreadsheet row linked to this SKU)
  const skuSpecs = sku.specifications as Record<string, unknown> | undefined;
  const fromSkuSpecs = findSpecInRecord(skuSpecs, expandedNames);
  if (fromSkuSpecs !== null) {
    return fromSkuSpecs;
  }

  // B) Check specProduct specifications JSON (matched by customer_model_no_new / model_number)
  const specProductSpecs = sku.specProduct?.specifications as Record<string, unknown> | undefined;
  const fromSpecProduct = findSpecInRecord(specProductSpecs, expandedNames);
  if (fromSpecProduct !== null) {
    return fromSpecProduct;
  }

  // C) Check Parent Product specifications JSON (holds General Data spreadsheet row of parent base model)
  const parentSpecs = parent?.specifications as Record<string, unknown> | undefined;
  const fromParentSpecs = findSpecInRecord(parentSpecs, expandedNames);
  if (fromParentSpecs !== null) {
    return fromParentSpecs;
  }

  // C) Check parsed description specifications from General Data description
  const generalDesc = (skuSpecs?.description as string) || (parentSpecs?.description as string) || parent?.description || sku.description || '';
  if (generalDesc) {
    const descSpecs = parseDescriptionSpecs(generalDesc);
    for (const name of expandedNames) {
      if (isFieldFilled(descSpecs[name])) {
        return descSpecs[name];
      }
    }
  }

  // 3. Fallback: Only if not found in General Data, check SKU or Parent Product direct entry fields
  for (const name of expandedNames) {
    if (name === 'customer_model_no_new' || name === 'model_number' || name === 'modelNo' || name === 'model_identifier' || name === 'customer_model_no_old') {
      if (isFieldFilled(parent?.name)) return String(parent.name).trim();
      if (isFieldFilled(sku.modelNumber)) return String(sku.modelNumber).trim();
      if (isFieldFilled(sku.name) && !isPlaceholderMmCode(sku.name)) return String(sku.name).trim();
    }
    if (name === 'colour' || name === 'color' || name === 'Colour' || name === 'Color' || name === 'fitting_colour' || name === 'luminaires_color') {
      const col = sku.colour || sku.color || parent?.colour || parent?.color;
      if (isFieldFilled(col) && !/^\d{4}/.test(String(col).trim())) return String(col).trim();
    }
    if (name === 'power' || name === 'System power' || name === 'wattage' || name === 'on_mode_power_w' || name === 'light_source_on_mode_power_w') {
      const pwr = sku.wattage || sku.power || parent?.power || parent?.wattage;
      if (isFieldFilled(pwr)) return String(pwr).trim();
    }
    if (name === 'colourTemperature' || name === 'Color Temperature' || name === 'CCT' || name === 'cct_k' || name === 'colour_temp' || name === 'colortemp' || name === 'correlated_colour_temperature' || name === 'colour_temperature') {
      const ct = sku.colourTemperature || sku.colorTemperature || parent?.colourTemperature || parent?.colorTemperature;
      if (isFieldFilled(ct)) return String(ct).trim();
    }
    if (name === 'ipRating' || name === 'IP rating' || name === 'IP Rating' || name === 'ip' || name === 'ip_rating') {
      const ipVal = sku.ip || parent?.ip;
      if (isFieldFilled(ipVal)) return String(ipVal).trim();
    }
    if (name === 'controlGear' || name === 'control_gear' || name === 'Control gear' || name === 'type_terminal block' || name === 'cap_type' || name === 'connector') {
      const gear = sku.connector || parent?.connector;
      if (isFieldFilled(gear)) return String(gear).trim();
    }
    if (name === 'voltage' || name === 'Voltage' || name === 'rated_voltage_v') {
      const volt = sku.voltage || parent?.inputVoltage;
      if (isFieldFilled(volt)) return String(volt).trim();
    }
    if (name === 'lampBase' || name === 'lamp base' || name === 'cap_type' || name === 'base') {
      const base = sku.lampBase;
      if (isFieldFilled(base)) return String(base).trim();
    }
  }

  return defaultValue;
};

const getSkuSpec = (sku: any, specNames: string[], defaultValue = ''): string => {
  const raw = getRawSkuSpec(sku, specNames, defaultValue);
  return raw === defaultValue ? defaultValue : formatSpecValue(raw, specNames);
};

const parseCcts = (cctStr: any): string[] => {
  if (!cctStr || cctStr === '—') return [];

  const clean = String(cctStr).trim();
  if (!clean || clean === '—' || clean === 'undefined' || clean === 'null') return [];

  // Check if it matches a sequence of 4-digit numbers like "300040006500"
  if (/^\d{8,16}$/.test(clean) && clean.length % 4 === 0) {
    const parts: string[] = [];
    for (let i = 0; i < clean.length; i += 4) {
      parts.push(clean.substring(i, i + 4) + 'K');
    }
    return parts;
  }

  const splitParts = clean.split(/[\/,;+]/).map(p => p.trim()).filter(Boolean);
  return splitParts.map(p => {
    let part = p;
    const num = parseInt(part);
    if (!isNaN(num) && num < 1000) {
      return ''; // Guard against invalid non-CCT numbers (e.g. CRI 80)
    }
    if (/^\d+$/.test(part)) {
      part += 'K';
    } else if (/^\d+k$/i.test(part)) {
      part = part.toUpperCase();
    }
    return part;
  }).filter(Boolean);
};

const parseFluxMap = (fluxStr: any): Record<string, string> => {
  const result: Record<string, string> = {};
  if (!fluxStr || fluxStr === '—') return result;

  const clean = String(fluxStr).trim();
  if (clean.includes('@')) {
    const regex = /([0-9\/\s+]+)\s*@\s*([0-9a-zA-Z\/\+]+)/g;
    let match;
    while ((match = regex.exec(clean)) !== null) {
      const fluxVal = match[1].trim();
      const cctCondition = match[2].trim();

      const ccts = parseCcts(cctCondition);
      for (const cct of ccts) {
        result[cct] = fluxVal;
      }
    }
  }
  return result;
};

const getFluxForCct = (fluxStr: any, targetCct: string, cctIndex: number, totalCcts: number): string => {
  if (!fluxStr || fluxStr === '—') return '—';

  const clean = String(fluxStr).trim();
  const fluxMap = parseFluxMap(clean);
  if (fluxMap[targetCct]) {
    return fluxMap[targetCct];
  }

  // If the string is formatted with '@' CCT conditions (e.g. "125 @4000K 110 @5700K"),
  // but targetCct was not matched, return '—' so fallback calculation can compute it dynamically
  // instead of leaking the raw multi-CCT string into the table cell
  if (clean.includes('@')) {
    return '—';
  }

  const fluxParts = clean.split(/[\/+]/).map(s => s.trim()).filter(Boolean);
  if (fluxParts.length === totalCcts && cctIndex < fluxParts.length) {
    return fluxParts[cctIndex];
  }

  return clean;
};

const formatCctDisplay = (rawCct: any): string => {
  if (!rawCct || rawCct === '—') return '—';
  const parsed = parseCcts(rawCct);
  if (parsed.length > 0) return parsed.join(' / ');
  return String(rawCct).trim();
};

const formatCurrent = (rawCurrent: any, powerStr: any): string => {
  if (!rawCurrent || rawCurrent === '—') return '—';
  const clean = String(rawCurrent).trim();
  if (clean.includes('/')) return clean;
  const powerParts = String(powerStr || '').split(/[\/+]/).filter(Boolean);
  if (powerParts.length > 1 && /^\d+$/.test(clean) && clean.length % powerParts.length === 0) {
    const chunkLen = clean.length / powerParts.length;
    const parts: string[] = [];
    for (let i = 0; i < clean.length; i += chunkLen) {
      parts.push(clean.substring(i, i + chunkLen));
    }
    return parts.join(' / ');
  }
  return clean;
};

const formatMultiCondition = (str: any): string => {
  if (!str || str === '—') return '—';
  const clean = String(str).trim();
  if (!clean.includes('@')) return clean;
  return clean.replace(/\s+(?=\d+(?:\/\d+)*\s*@)/g, ' | ');
};

const getRatedLife = (sku: any): string => {
  const directLife = getSkuSpec(sku, ['norminal_life_h', 'nominal_life_h', 'rated_life_h', 'rated_life', 'norminal_life_l70b50_h', 'indicative_lifetime_l70b50', 'indicative_lifetime_l80b50', 'lifetime_l70b50'], '');
  if (directLife && directLife !== '—' && directLife !== 'null') return directLife;
  const desc = String(sku?.specifications?.description || sku?.description || '');
  const match = desc.match(/(\d{1,3}(?:,\d{3})+|\d{4,6})\s*hrs?(?:\s*([A-Za-z0-9@℃°C]+))?/i);
  if (match) {
    return match[2] ? `${match[1]} (${match[2]})` : match[1];
  }
  return '—';
};

const formatOperatingTemp = (val: any): string => {
  if (!val || val === '—' || val === 'null' || val === 'undefined') return '—';
  let s = String(val).trim();
  s = s.replace(/℃/g, '°C');
  const num = parseInt(s);
  if (!isNaN(num) && (num >= 500 || num <= -100)) {
    return '—';
  }
  if (/^-?\d+$/.test(s)) {
    return `-20°C to +${s}°C`;
  }
  if (/^[-+]?\d+\s*to\s*[-+]?\d+$/i.test(s)) {
    const parts = s.split(/\s*to\s*/i);
    const from = parts[0].includes('°C') ? parts[0] : `${parts[0]}°C`;
    const to = parts[1].includes('°C') ? parts[1] : `${parts[1]}°C`;
    return `${from} to ${to}`;
  }
  return s;
};

const formatSwitchingCycles = (val: any): string => {
  if (!val || val === '—' || val === 'null' || val === 'undefined' || val === '') {
    return '100,000';
  }
  const clean = String(val).trim().replace(/[^\d]/g, '');
  const num = parseInt(clean);
  if (!isNaN(num)) {
    return num.toLocaleString();
  }
  return String(val).trim();
};

const splitParamAndUnit = (label: string): { name: string; unit?: string } => {
  if (!label) return { name: '' };
  const match = label.match(/^(.*?)\s*([([][^)\]]+[)\]])$/);
  if (match) {
    return {
      name: match[1].trim(),
      unit: match[2].trim(),
    };
  }
  return { name: label };
};

const renderParamHeader = (label: string, isCenter = false) => {
  const { name, unit } = splitParamAndUnit(label);
  if (!unit) {
    return <span>{name}</span>;
  }
  return (
    <span className={`flex flex-col leading-tight ${isCenter ? 'items-center text-center' : 'items-start text-left'}`}>
      <span>{name}</span>
      <span className="text-[10px] font-normal text-gray-500 mt-0.5 normal-case tracking-normal">
        {unit}
      </span>
    </span>
  );
};

const NUMERIC_SORT_KEYS = new Set([
  'wattage',
  'luminousFlux',
  'usefulLuminousFlux',
  'colourTemperature',
  'cri',
  'efficacy',
  'beamAngle',
  'ip',
  'ik',
  'length',
  'width',
  'height',
  'diameter',
  'recessedCutOut',
  'weight',
  'inrushCurrent',
  'inrushDuration',
  'maxNoOfLuminaire',
  'mcbB10',
  'mcbB16',
  'mcbC10',
  'mcbC16',
  'thd',
]);

const getSortValueForColumn = (sku: any, key: string): string => {
  const parent = typeof sku.product === 'object' && sku.product !== null ? sku.product : null;
  switch (key) {
    case 'mmCode':
      return formatMmCode(sku.name);
    case 'modelNo':
      return getSkuSpec(sku, ['customer_model_no_new', 'model_number', 'yk_model_no', 'modelNo'], parent?.name || sku.modelNumber || '—');
    case 'colour':
      return getSkuSpec(sku, ['fitting_colour', 'colour', 'color', 'luminaires_color'], '—');
    case 'wattage':
      return getSkuSpec(sku, ['on_mode_power_w', 'power', 'System power', 'wattage'], '—');
    case 'luminousFlux':
      return getSkuSpec(sku, ['total_luminous_flux_lm', 'useful_luminous_flux_lm', 'luminousFlux', 'Luminous flux', 'flux', 'lumens'], '—');
    case 'usefulLuminousFlux':
      return getSkuSpec(sku, ['useful_luminous_flux_90_cone', 'useful_luminous_flux_120_cone'], '—');
    case 'colourTemperature': {
      const cct = getSkuSpec(sku, ['correlated_colour_temperature', 'cct_k', 'colourTemperature', 'Color Temperature', 'CCT', 'colour_temperature'], '—');
      const allCcts = parseCcts(cct);
      return allCcts[0] || cct;
    }
    case 'cri':
      return getSkuSpec(sku, ['ra', 'cri', 'CRI', 'Colour rendering index'], '—');
    case 'efficacy': {
      let efficacy = getSkuSpec(sku, ['total_mains_efficacy_lmw', 'efficacy', 'luminous_efficacy'], '—');
      if (efficacy === '—') {
        const flux = getSkuSpec(sku, ['total_luminous_flux_lm', 'useful_luminous_flux_lm', 'luminousFlux', 'Luminous flux', 'flux', 'lumens'], '—');
        const power = getSkuSpec(sku, ['on_mode_power_w', 'power', 'System power', 'wattage'], '—');
        const numF = parseInt(flux);
        const numP = parseFloat(power);
        if (!isNaN(numF) && !isNaN(numP) && numP > 0) {
          efficacy = String(Math.round(numF / numP));
        }
      }
      return efficacy;
    }
    case 'beamAngle':
      return formatBeamAngle(getSkuSpec(sku, ['beam_angle', 'beamAngle', 'beam_angle_deg'], '—'));
    case 'ip':
      return formatIpRating(getSkuSpec(sku, ['ip', 'ipRating', 'IP rating', 'IP Rating', 'ip_rating'], '—'));
    case 'ik':
      return getSkuSpec(sku, ['ik', 'ikRating', 'ik_rating'], '—');
    case 'length':
      return getSkuSpec(sku, ['length_mm', 'length'], '—');
    case 'width':
      return getSkuSpec(sku, ['width_mm', 'width', 'width_w', 'light_source_outer_dimensions_width_mm'], '—');
    case 'height':
      return getSkuSpec(sku, ['height_mm', 'height', 'height_h', 'depth_mm', 'depth_d', 'light_source_outer_dimensions_high_mm'], '—');
    case 'diameter':
      return getSkuSpec(sku, ['diameter_mm', 'diameter'], '—');
    case 'dimensions':
      return getSkuSpec(sku, ['dimensions', 'dimension_mm'], '—');
    case 'recessedCutOut':
      return getSkuSpec(sku, ['recessed_cut_out_mm', 'recessed_cut_out', 'cut_out_mm'], '—');
    case 'weight':
      return getSkuSpec(sku, ['net_weight_g', 'weight'], '—');
    case 'connector':
      return getSkuSpec(sku, ['control_gear', 'driver_type', 'driver_model', 'dimming_type', 'type_terminal block', 'controlGear', 'connector'], '—');
    case 'lampBase':
      return getSkuSpec(sku, ['cap_type', 'lamp_holder_type', 'lamp_source', 'lampBase'], '—');
    case 'voltage':
      return getSkuSpec(sku, ['rated_voltage_v', 'voltage', 'Voltage'], '—');
    case 'inrushCurrent':
      return getRawSkuSpec(sku, ['inrush_current_a', 'inrushCurrent']) || '—';
    case 'inrushDuration':
      return getRawSkuSpec(sku, ['inrush_current_duration_uS', 'inrushDuration']) || '—';
    case 'maxNoOfLuminaire':
      return getRawSkuSpec(sku, ['max_no_lum', 'maxNoOfLuminaire']) || '—';
    case 'mcbB10':
      return getRawSkuSpec(sku, ['mcb_b10', 'mcbB10']) || '—';
    case 'mcbB16':
      return getRawSkuSpec(sku, ['mcb_b16', 'mcbB16']) || '—';
    case 'mcbC10':
      return getRawSkuSpec(sku, ['mcb_c10', 'mcbC10']) || '—';
    case 'mcbC16':
      return getRawSkuSpec(sku, ['mcb_c16', 'mcbC16']) || '—';
    case 'thd':
      return getRawSkuSpec(sku, ['thd']) || '—';
    default:
      return '—';
  }
};

export default function FamilyDetailClient({
  family,
  initialSkus,
  initialAccessorySkus,
  initialSymbols,
}: FamilyDetailClientProps) {
  const activeParams = useMemo(() => {
    const raw = family.selectedParameters || [
      'mmCode',
      'modelNo',
      'colour',
      'wattage',
      'luminousFlux',
      'colourTemperature',
      'cri',
      'efficacy',
      'ip',
      'connector',
      'symbols',
    ];
    return Array.from(new Set(raw));
  }, [family.selectedParameters]);

  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [powerFilter, setPowerFilter] = useState('All');
  const [colorTempFilter, setColorTempFilter] = useState('All');
  const [finishFilter, setFinishFilter] = useState('All');
  const [ipFilter, setIpFilter] = useState('All');
  const [baseFilter, setBaseFilter] = useState('All');
  const [voltageFilter, setVoltageFilter] = useState('All');
  const [gearFilter, setGearFilter] = useState('All');
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [activeModalTab, setActiveModalTab] = useState<'overview' | 'technical' | 'photometrics'>('overview');

  const handleSort = (key: string) => {
    setSortConfig(prev => {
      if (!prev || prev.key !== key) return { key, direction: 'asc' };
      if (prev.direction === 'asc') return { key, direction: 'desc' };
      return null;
    });
  };
  const [skus, setSkus] = useState<any[]>(() => initialSkus || []);
  const [accessorySkus, setAccessorySkus] = useState<any[]>(() => initialAccessorySkus || []);
  const [failedImageIds, setFailedImageIds] = useState<Record<string, boolean>>({});
  const [previewAccessoryImage, setPreviewAccessoryImage] = useState<{ url: string; title: string } | null>(null);
  const [accessorySearchQuery, setAccessorySearchQuery] = useState('');

  const accessoryProductIds = useMemo(() => {
    const idSet = new Set<string>();
    (family.accessoryProducts || []).forEach(p => {
      const pid = typeof p === 'object' && p?.id ? String(p.id) : String(p);
      if (pid) idSet.add(pid);
    });
    return idSet;
  }, [family.accessoryProducts]);

  // Fetch SKUs for accessory products (kept separate from main luminaire `skus` so they don't appear in Technical Configurations)
  useEffect(() => {
    async function fetchAccessorySkus() {
      if (initialAccessorySkus !== undefined) return;
      const idSet = new Set<string>();
      (family.accessoryProducts || []).forEach(p => {
        if (p && typeof p === 'object' && p.id) {
          idSet.add(String(p.id));
        } else if (typeof p === 'string' && p.trim()) {
          idSet.add(p.trim());
        }
      });
      (family.accessories || []).forEach(item => {
        if (!item?.product) return;
        if (typeof item.product === 'object' && item.product.id) {
          idSet.add(String(item.product.id));
        } else if (typeof item.product === 'string' && item.product.trim()) {
          idSet.add(item.product.trim());
        }
      });

      const productIds = Array.from(idSet);
      if (productIds.length === 0) {
        setAccessorySkus([]);
        return;
      }

      try {
        const payloadUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';
        const queryParams = productIds.map((id, idx) => `where[product][in][${idx}]=${encodeURIComponent(id)}`).join('&');
        const response = await fetch(`${payloadUrl}/api/skus?${queryParams}&limit=1000&depth=1`);
        if (response.ok) {
          const data = await response.json();
          const accProdMap = new Map<string, any>();
          [...(family.accessoryProducts || []), ...(family.products || [])].forEach((p: any) => {
            if (p && typeof p === 'object' && p.id) {
              accProdMap.set(String(p.id), p);
            }
          });
          const enrichedAccSkus = (data.docs || []).map((sku: any) => {
            const rawProdId = typeof sku.product === 'object' && sku.product !== null ? sku.product.id : sku.product;
            const populatedProd = rawProdId ? accProdMap.get(String(rawProdId)) : null;
            return populatedProd ? { ...sku, product: populatedProd } : sku;
          });
          setAccessorySkus(enrichedAccSkus);
        }
      } catch (err) {
        console.error('Error fetching accessory SKUs in FamilyDetailClient:', err);
      }
    }
    fetchAccessorySkus();
  }, [family.accessoryProducts, family.accessories]);

  // Memoized accessory items combining selected `accessoryProducts` and manual `accessories` from CMS
  const accessoriesList = useMemo<AccessoryItem[]>(() => {
    const cleanAccText = (val: any): string => {
      if (!isFieldFilled(val)) return '';
      const str = String(val).trim();
      return str === '/' ? '' : str;
    };

    const skusByProductId = new Map<string, any[]>();
    accessorySkus.forEach(sku => {
      const prodId = typeof sku.product === 'object' ? sku.product?.id : sku.product;
      if (prodId) {
        const key = String(prodId);
        const list = skusByProductId.get(key) || [];
        list.push(sku);
        skusByProductId.set(key, list);
      }
    });

    const validManualItems = Array.isArray(family.accessories)
      ? family.accessories.filter(item => {
        if (!item) return false;
        const hasProduct = Boolean(
          typeof item.product === 'object' ? item.product?.id || item.product?.name : isFieldFilled(item.product)
        );
        const hasImage = Boolean(item.image && getImageUrl(item.image) !== '/placeholder.png');
        return (
          Boolean(cleanAccText(item.modelNumber)) ||
          Boolean(cleanAccText(item.modelNo)) ||
          Boolean(cleanAccText(item.mmCode)) ||
          Boolean(cleanAccText(item.name)) ||
          Boolean(cleanAccText(item.title)) ||
          Boolean(cleanAccText(item.description)) ||
          Boolean(cleanAccText(item.colour)) ||
          Boolean(cleanAccText(item.color)) ||
          hasProduct ||
          hasImage
        );
      })
      : [];

    // Avoid duplicating a product if it is both selected in `accessoryProducts` and overridden in `accessories`
    const manualProductIds = new Set<string>();
    validManualItems.forEach(item => {
      const pid = typeof item.product === 'object' ? item.product?.id : item.product;
      if (pid && isFieldFilled(pid)) {
        manualProductIds.add(String(pid));
      }
    });

    const items: AccessoryItem[] = [];
    const seenProductIds = new Set<string>();

    // 1. Directly selected products from `family.accessoryProducts`
    (family.accessoryProducts || []).forEach(rawProd => {
      if (!rawProd || typeof rawProd !== 'object' || !rawProd.id) return;
      const prodId = String(rawProd.id);
      if (manualProductIds.has(prodId) || seenProductIds.has(prodId)) return;
      seenProductIds.add(prodId);

      const cleanAccMmCode = (val: any): string => {
        const cleaned = cleanAccText(val);
        return isPlaceholderMmCode(cleaned) ? '' : cleaned;
      };

      const specs = (rawProd.specifications || {}) as Record<string, any>;
      const prodTitle = cleanAccText(rawProd.description) || cleanAccText(specs.description);
      const prodColour = cleanAccText(rawProd.colour) || cleanAccText(specs.fitting_colour);
      const prodMmCode = cleanAccMmCode(specs.Art_Nr);
      const matchedSkus = skusByProductId.get(prodId) || [];

      if (matchedSkus.length > 0) {
        matchedSkus.forEach(sku => {
          items.push({
            id: `acc-prod-${prodId}-${sku.id || sku.name}`,
            modelNumber: cleanAccText(sku.modelNumber) || cleanAccText(rawProd.name),
            mmCode: cleanAccMmCode(sku.name) || prodMmCode,
            name: prodTitle || cleanAccText(sku.description),
            colour: cleanAccText(sku.colour) || prodColour,
            image: rawProd.images || null,
            product: rawProd,
          });
        });
      } else {
        items.push({
          id: `acc-prod-${prodId}`,
          modelNumber: cleanAccText(rawProd.name),
          mmCode: prodMmCode,
          name: prodTitle,
          colour: prodColour,
          image: rawProd.images || null,
          product: rawProd,
        });
      }
    });

    // 2. Manual entries from `family.accessories` (+ Add Accessory)
    validManualItems.forEach((item, idx) => {
      const cleanAccMmCode = (val: any): string => {
        const cleaned = cleanAccText(val);
        return isPlaceholderMmCode(cleaned) ? '' : cleaned;
      };

      const linkedProd = typeof item.product === 'object' && item.product ? item.product : null;
      const linkedSpecs = (linkedProd?.specifications || {}) as Record<string, any>;
      const matchedSkus = linkedProd?.id ? skusByProductId.get(String(linkedProd.id)) || [] : [];
      const skuMmCodes = Array.from(
        new Set(matchedSkus.map(s => cleanAccMmCode(s.name)).filter(Boolean))
      ).join(' / ');
      const skuColour = matchedSkus.map(s => cleanAccText(s.colour)).find(Boolean) || '';

      items.push({
        ...item,
        id: item.id || `acc-manual-${idx}`,
        modelNumber: cleanAccText(item.modelNumber) || cleanAccText(item.modelNo) || cleanAccText(linkedProd?.name),
        mmCode: cleanAccMmCode(item.mmCode) || skuMmCodes || cleanAccMmCode(linkedSpecs.Art_Nr),
        name: cleanAccText(item.name) || cleanAccText(item.title) || cleanAccText(linkedProd?.description) || cleanAccText(linkedSpecs.description),
        description: cleanAccText(item.description),
        colour: cleanAccText(item.colour) || cleanAccText(item.color) || cleanAccText(linkedProd?.colour) || skuColour || cleanAccText(linkedSpecs.fitting_colour),
        image: item.image || linkedProd?.images || null,
        product: linkedProd || item.product,
      });
    });

    return items;
  }, [family.accessoryProducts, family.accessories, accessorySkus]);

  // Search filter for accessories table
  const filteredAccessoriesList = useMemo(() => {
    if (!accessorySearchQuery.trim()) return accessoriesList;
    const q = accessorySearchQuery.toLowerCase().trim();
    return accessoriesList.filter(acc => {
      const mNo = (acc.modelNumber || acc.modelNo || '').toLowerCase();
      const mm = (acc.mmCode || '').toLowerCase();
      const nm = (acc.name || acc.title || '').toLowerCase();
      const desc = (acc.description || '').toLowerCase();
      return mNo.includes(q) || mm.includes(q) || nm.includes(q) || desc.includes(q);
    });
  }, [accessoriesList, accessorySearchQuery]);

  const [allSymbolsMap, setAllSymbolsMap] = useState<Record<string, SymbolItem>>(() => {
    const initialMap: Record<string, SymbolItem> = {};
    (family.symbols || []).forEach((s: any) => {
      if (s && typeof s === 'object' && s.id) {
        initialMap[String(s.id)] = s;
      }
    });
    [...(family.products || []), ...(family.accessoryProducts || [])].forEach((p: any) => {
      if (p && typeof p === 'object' && Array.isArray(p.symbols)) {
        p.symbols.forEach((s: any) => {
          if (s && typeof s === 'object' && s.id && !initialMap[String(s.id)]) {
            initialMap[String(s.id)] = s;
          }
        });
      }
    });
    // Apply depth=1 initialSymbols last so populated icon objects are never overwritten by depth=2 ObjectId refs
    (initialSymbols || []).forEach((s: any) => {
      if (s && typeof s === 'object' && s.id) {
        initialMap[String(s.id)] = s;
      }
    });
    return initialMap;
  });

  useEffect(() => {
    if (initialSymbols !== undefined) return;
    async function fetchAllSymbols() {
      try {
        const payloadUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';
        const res = await fetch(`${payloadUrl}/api/symbols?limit=1000&depth=1`);
        if (res.ok) {
          const data = await res.json();
          setAllSymbolsMap(prev => {
            const nextMap = { ...prev };
            (data.docs || []).forEach((s: any) => {
              if (s && s.id) {
                nextMap[String(s.id)] = s;
              }
            });
            return nextMap;
          });
        }
      } catch (err) {
        console.error('Error fetching symbols in FamilyDetailClient:', err);
      }
    }
    fetchAllSymbols();
  }, []);

  const resolveSymbol = useCallback((sym: any): SymbolItem | null => {
    if (!sym) return null;
    const symId = typeof sym === 'string' ? sym : (sym.id || sym._id);
    const fromMap = symId ? allSymbolsMap[String(symId)] : null;

    if (typeof sym === 'string') {
      return fromMap || { id: sym, name: sym };
    }

    const iconObj = (sym.icon && typeof sym.icon === 'object' && (sym.icon.url || sym.icon.filename))
      ? sym.icon
      : fromMap?.icon || sym.icon;

    return {
      id: String(sym.id || symId || Math.random()),
      name: sym.name || fromMap?.name || '',
      isHighlighted: sym.isHighlighted ?? fromMap?.isHighlighted ?? false,
      icon: iconObj,
    };
  }, [allSymbolsMap]);

  // Map family products by model number and ID to call back symbols according to product model number
  const productModelSymbolsMap = useMemo(() => {
    const map = new Map<string, SymbolItem[]>();
    [...(family.products || []), ...(family.accessoryProducts || [])].forEach(p => {
      if (p && typeof p === 'object') {
        const syms = (p.symbols || []) as SymbolItem[];
        if (p.name) {
          map.set(p.name.trim().toLowerCase(), syms);
        }
        if (p.id) {
          map.set(String(p.id), syms);
        }
      }
    });
    return map;
  }, [family.products, family.accessoryProducts]);

  // Helper to reliably call back symbols according to the model no. of the product
  const getSymbolsForProduct = useCallback((prodOrSku: any): SymbolItem[] => {
    if (!prodOrSku) return [];
    const model = (typeof prodOrSku.product === 'object' ? prodOrSku.product?.name : '') ||
      prodOrSku.modelNumber ||
      prodOrSku.name ||
      '';
    const prodId = typeof prodOrSku.product === 'object' ? prodOrSku.product?.id : (prodOrSku.product || prodOrSku.id);

    let matchedSymbols: any[] | undefined;
    if (model && model !== '—') {
      matchedSymbols = productModelSymbolsMap.get(model.trim().toLowerCase());
    }
    if ((!matchedSymbols || matchedSymbols.length === 0) && prodId) {
      matchedSymbols = productModelSymbolsMap.get(String(prodId));
    }
    if (!matchedSymbols || matchedSymbols.length === 0) {
      const parent = typeof prodOrSku.product === 'object' ? prodOrSku.product : null;
      matchedSymbols = parent?.symbols || prodOrSku.symbols || [];
    }

    return (matchedSymbols || [])
      .map(resolveSymbol)
      .filter((s): s is SymbolItem => Boolean(s && s.name));
  }, [productModelSymbolsMap, resolveSymbol]);

  useEffect(() => {
    if (initialSkus !== undefined) return;
    async function fetchSkus() {
      const validProducts = (family.products || []).filter(p => typeof p === 'object' && p !== null && !accessoryProductIds.has(String(p.id)));
      if (validProducts.length === 0) {
        return;
      }
      try {
        const productIds = validProducts.map(p => p.id);
        const payloadUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';
        const queryParams = productIds.map((id, idx) => `where[product][in][${idx}]=${encodeURIComponent(String(id))}`).join('&');
        const response = await fetch(`${payloadUrl}/api/skus?${queryParams}&limit=1000&depth=1`);
        if (response.ok) {
          const data = await response.json();
          const productsById = new Map<string, any>(
            validProducts.map((p: any) => [String(p.id), p])
          );
          const enrichedSkus = (data.docs || []).map((sku: any) => {
            const rawProdId = typeof sku.product === 'object' && sku.product !== null ? sku.product.id : sku.product;
            const populatedProd = rawProdId ? productsById.get(String(rawProdId)) : null;
            return populatedProd ? { ...sku, product: populatedProd } : sku;
          });
          setSkus(enrichedSkus);
        }
      } catch (err) {
        console.error('Error fetching SKUs in FamilyDetailClient:', err);
      }
    }
    fetchSkus();
  }, [family.products]);

  const highlightScrollRef = useRef<HTMLDivElement | null>(null);

  const scrollHighlight = (direction: 'left' | 'right') => {
    if (highlightScrollRef.current) {
      const scrollAmount = 380;
      highlightScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // Local state to keep product content during slide-out animation (400ms)
  const [activeDrawerProduct, setActiveDrawerProduct] = useState<any | null>(null);

  useEffect(() => {
    if (selectedProduct) {
      setActiveDrawerProduct(selectedProduct);
    } else {
      const timer = setTimeout(() => {
        setActiveDrawerProduct(null);
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [selectedProduct]);

  const handleOpenProduct = (product: Product) => {
    setSelectedProduct(product);
    setActiveModalTab('overview');
  };

  const handleDownloadFile = (fileObj: MediaFile | string | null | undefined, defaultMsg: string) => {
    const fullUrl = getMediaUrl(fileObj);
    if (fullUrl) {
      const filename = (typeof fileObj === 'object' && fileObj?.filename)
        || fullUrl.split('/').pop()?.split('?')[0]
        || 'download';

      // Fetch the file as a blob to force direct download without opening in a new tab
      fetch(fullUrl)
        .then(response => {
          if (!response.ok) throw new Error('Failed to fetch file');
          return response.blob();
        })
        .then(blob => {
          const blobUrl = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = blobUrl;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(blobUrl);
        })
        .catch(err => {
          console.warn('Direct blob download failed, falling back to direct URL target_blank', err);
          const link = document.createElement('a');
          link.href = fullUrl;
          link.download = filename;
          link.target = '_blank';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        });
    } else {
      alert(defaultMsg || 'No file is available for this product.');
    }
  };

  // On the family page, visual gallery images are retrieved from the family
  const mediaList = useMemo(() => family.media || [], [family.media]);
  const activeMedia = mediaList[activeMediaIndex];

  // Dynamically extract unique filtering parameters from products/SKUs
  const filtersData = useMemo(() => {
    const powers = new Set<string>();
    const colorTemps = new Set<string>();
    const finishes = new Set<string>();
    const ips = new Set<string>();
    const bases = new Set<string>();
    const voltages = new Set<string>();
    const gears = new Set<string>();

    const productIdsWithSkus = new Set(
      skus.map(s => {
        const prodId = typeof s.product === 'object' ? s.product?.id : s.product;
        return String(prodId);
      })
    );

    const validProducts = (family.products || []).filter(p => typeof p === 'object' && p !== null && !accessoryProductIds.has(String(p.id)));
    const productsWithoutSkus = validProducts.filter(p => !productIdsWithSkus.has(String(p.id)));
    const fallbackSkus = productsWithoutSkus.map(p => ({
      id: p.id,
      name: '—',
      colour: p.colour || getProductSpec(p, ['colour', 'color', 'Colour', 'Color', 'fitting_colour']),
      wattage: p.power || (p as any).wattage || getProductSpec(p, ['power', 'System power', 'wattage', 'on_mode_power_w']),
      colourTemperature: p.colourTemperature || (p as any).colorTemperature || getProductSpec(p, ['correlated_colour_temperature', 'cct_k', 'colourTemperature', 'Color Temperature', 'CCT', 'colour_temperature']),
      isFallbackProduct: true,
      product: p,
      modelNumber: p.name,
      specifications: p.specifications,
      description: p.description,
      symbols: p.symbols,
    }));

    const combinedSkus = [...skus, ...fallbackSkus];

    combinedSkus.forEach(item => {
      const pwr = getSkuSpec(item, ['power', 'System power', 'wattage', 'on_mode_power_w']);
      const ct = getSkuSpec(item, ['correlated_colour_temperature', 'cct_k', 'colourTemperature', 'Color Temperature', 'CCT', 'colour_temperature']);
      const col = getSkuSpec(item, ['colour', 'color', 'Colour', 'Color', 'fitting_colour']);
      const ipVal = formatIpRating(getSkuSpec(item, ['ipRating', 'IP rating', 'IP Rating', 'ip']));
      const baseVal = getSkuSpec(item, ['lampBase', 'lamp base', 'cap_type']);
      const voltVal = getSkuSpec(item, ['voltage', 'Voltage', 'rated_voltage_v']);
      const gearVal = getSkuSpec(item, ['controlGear', 'control_gear', 'Control gear', 'type_terminal block']);

      if (pwr && pwr !== '—') {
        const parts = pwr.split(/[\/+]/).map((p: string) => p.trim()).filter(Boolean);
        parts.forEach((p: string) => {
          let normalized = p;
          if (/^\d+(\.\d+)?$/.test(p)) {
            normalized = p + 'W';
          } else if (/^\d+(\.\d+)?\s*w$/i.test(p)) {
            normalized = p.toUpperCase().replace(/\s+/g, '');
          }
          powers.add(normalized);
        });
      }
      if (ct && ct !== '—') {
        const parts = parseCcts(ct);
        parts.forEach(c => colorTemps.add(c));
      }
      if (col && col !== '—') finishes.add(col);
      if (ipVal && ipVal !== '—') ips.add(ipVal);
      if (baseVal && baseVal !== '—') bases.add(baseVal);
      if (voltVal && voltVal !== '—') voltages.add(voltVal);
      if (gearVal && gearVal !== '—') gears.add(gearVal);
    });

    const sortNumeric = (arr: string[]) => {
      return arr.sort((a, b) => {
        const na = parseFloat(a.replace(/[^\d.]/g, '')) || 0;
        const nb = parseFloat(b.replace(/[^\d.]/g, '')) || 0;
        return na - nb;
      });
    };

    return {
      powers: sortNumeric(Array.from(powers)),
      colorTemps: sortNumeric(Array.from(colorTemps)),
      finishes: Array.from(finishes),
      ips: Array.from(ips),
      bases: Array.from(bases),
      voltages: Array.from(voltages),
      gears: Array.from(gears)
    };
  }, [family.products, skus]);

  // Handle SKU filtering & searching
  const filteredSkus = useMemo(() => {
    const productIdsWithSkus = new Set(
      skus.map(s => {
        const prodId = typeof s.product === 'object' ? s.product?.id : s.product;
        return String(prodId);
      })
    );

    const validProducts = (family.products || []).filter(p => typeof p === 'object' && p !== null && !accessoryProductIds.has(String(p.id)));
    const productsWithoutSkus = validProducts.filter(p => !productIdsWithSkus.has(String(p.id)));
    const fallbackSkus = productsWithoutSkus.map(p => ({
      id: p.id,
      name: '—',
      colour: p.colour || getProductSpec(p, ['colour', 'color', 'Colour', 'Color', 'fitting_colour']),
      wattage: p.power || (p as any).wattage || getProductSpec(p, ['power', 'System power', 'wattage', 'on_mode_power_w']),
      colourTemperature: p.colourTemperature || (p as any).colorTemperature || getProductSpec(p, ['correlated_colour_temperature', 'cct_k', 'colourTemperature', 'Color Temperature', 'CCT', 'colour_temperature']),
      ip: getProductSpec(p, ['ipRating', 'IP rating', 'IP Rating', 'ip']),
      connector: getProductSpec(p, ['controlGear', 'control_gear', 'Control gear', 'type_terminal block']),
      isFallbackProduct: true,
      product: p,
      modelNumber: p.name,
      specifications: p.specifications,
      description: p.description,
    }));

    const combinedSkus = [...skus, ...fallbackSkus];

    return combinedSkus.filter(sku => {
      const pwr = getSkuSpec(sku, ['power', 'System power', 'wattage', 'on_mode_power_w']);
      const ct = getSkuSpec(sku, ['correlated_colour_temperature', 'cct_k', 'colourTemperature', 'Color Temperature', 'CCT', 'colour_temperature']);
      const col = getSkuSpec(sku, ['colour', 'color', 'Colour', 'Color', 'fitting_colour']);
      const ipVal = formatIpRating(getSkuSpec(sku, ['ipRating', 'IP rating', 'IP Rating', 'ip']));
      const baseVal = getSkuSpec(sku, ['lampBase', 'lamp base', 'cap_type']);
      const voltVal = getSkuSpec(sku, ['voltage', 'Voltage', 'rated_voltage_v']);
      const gearVal = getSkuSpec(sku, ['controlGear', 'control_gear', 'Control gear', 'type_terminal block']);

      const matchesPower = powerFilter === 'All' || pwr === powerFilter || (() => {
        const powerParts = pwr.split(/[\/+]/).map((p: string) => p.trim()).filter(Boolean);
        return powerParts.some((part: string) => {
          const partNum = part.replace(/[^\d.]/g, '');
          const filterNum = powerFilter.replace(/[^\d.]/g, '');
          return partNum === filterNum;
        });
      })();

      const matchesColorTemp = colorTempFilter === 'All' || ct === colorTempFilter || (() => {
        const cctParts = parseCcts(ct);
        return cctParts.some((part: string) => {
          const partNum = part.replace(/[^\d]/g, '');
          const filterNum = colorTempFilter.replace(/[^\d]/g, '');
          return partNum === filterNum;
        });
      })();
      const matchesFinish = finishFilter === 'All' || col === finishFilter;
      const matchesIp = ipFilter === 'All' || ipVal === ipFilter;
      const matchesBase = baseFilter === 'All' || baseVal === baseFilter;
      const matchesVoltage = voltageFilter === 'All' || voltVal === voltageFilter;
      const matchesGear = gearFilter === 'All' || gearVal === gearFilter;

      const parentName = typeof sku.product === 'object' ? sku.product?.name : '';
      const matchesSearch = searchQuery === '' ||
        (sku.name && !isPlaceholderMmCode(sku.name) && sku.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (sku.modelNumber && sku.modelNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (parentName && parentName.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchesPower && matchesColorTemp && matchesFinish && matchesIp && matchesBase && matchesVoltage && matchesGear && matchesSearch;
    });
  }, [family.products, skus, powerFilter, colorTempFilter, finishFilter, ipFilter, baseFilter, voltageFilter, gearFilter, searchQuery]);

  const sortedSkus = useMemo(() => {
    if (!sortConfig) return filteredSkus;
    const { key, direction } = sortConfig;
    const multiplier = direction === 'asc' ? 1 : -1;
    const isNumericCol = NUMERIC_SORT_KEYS.has(key);
    const isEmptySortVal = (v: string) => !v || v === '—' || v === '-';

    return [...filteredSkus].sort((a, b) => {
      const valA = String(getSortValueForColumn(a, key) || '').trim();
      const valB = String(getSortValueForColumn(b, key) || '').trim();
      const emptyA = isEmptySortVal(valA);
      const emptyB = isEmptySortVal(valB);
      if (emptyA && emptyB) return 0;
      if (emptyA) return 1;
      if (emptyB) return -1;

      if (isNumericCol) {
        const matchA = valA.match(/[\d]+(?:\.[\d]+)?/);
        const matchB = valB.match(/[\d]+(?:\.[\d]+)?/);
        if (matchA && matchB) {
          const numA = parseFloat(matchA[0]);
          const numB = parseFloat(matchB[0]);
          if (numA !== numB) {
            return (numA - numB) * multiplier;
          }
        }
      }

      return valA.localeCompare(valB, undefined, { numeric: true, sensitivity: 'base' }) * multiplier;
    });
  }, [filteredSkus, sortConfig]);

  // Anchor to ?model=... (or #...) and auto-open the product drawer
  const hasAppliedModelAnchorRef = useRef(false);
  useEffect(() => {
    if (hasAppliedModelAnchorRef.current || typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);
    const rawTarget =
      params.get('model') ||
      (window.location.hash ? decodeURIComponent(window.location.hash.slice(1)) : '');

    if (!rawTarget || !rawTarget.trim()) return;

    const target = rawTarget.trim().toLowerCase();

    const matchedSku = sortedSkus.find((sku) => {
      const parent = typeof sku.product === 'object' && sku.product !== null ? sku.product : null;
      const mmCode = formatMmCode(sku.name);
      const modelNo = getSkuSpec(
        sku,
        ['customer_model_no_new', 'model_number', 'yk_model_no', 'modelNo'],
        parent?.name || sku.modelNumber || ''
      );
      const candidates = [
        modelNo,
        parent?.name,
        sku.modelNumber,
        sku.name,
        mmCode,
        sku.id,
        parent?.id,
      ]
        .filter((v): v is string => typeof v === 'string' && v.trim().length > 0 && v !== '—')
        .map((v) => v.trim().toLowerCase());

      return candidates.includes(target);
    });

    if (matchedSku) {
      hasAppliedModelAnchorRef.current = true;
      setSelectedProduct(matchedSku);
      setActiveModalTab('overview');
      requestAnimationFrame(() => {
        const rowEl = document.getElementById(`model-row-${matchedSku.id}`);
        if (rowEl) {
          rowEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
      return;
    }

    const matchedAcc = accessoriesList.find((acc) => {
      const prodObj = acc.product && typeof acc.product === 'object' ? acc.product : null;
      const candidates = [acc.modelNumber, acc.mmCode, prodObj?.name]
        .filter((v): v is string => typeof v === 'string' && v.trim().length > 0 && v !== '—')
        .map((v) => v.trim().toLowerCase());
      return candidates.includes(target);
    });

    if (matchedAcc && matchedAcc.product && typeof matchedAcc.product === 'object') {
      hasAppliedModelAnchorRef.current = true;
      const drawerItem =
        matchedAcc.mmCode && matchedAcc.mmCode !== '-'
          ? ({ ...matchedAcc.product, mmCode: matchedAcc.mmCode } as any)
          : matchedAcc.product;
      setSelectedProduct(drawerItem);
      setActiveModalTab('overview');
    }
  }, [sortedSkus, accessoriesList]);

  const hasAnyProductSymbols = useMemo(() => {
    return (family.products || []).some(p => {
      if (typeof p === 'object' && p !== null && Array.isArray((p as any).symbols) && (p as any).symbols.length > 0) {
        return true;
      }
      return false;
    }) || skus.some(s => {
      const syms = getSymbolsForProduct(s);
      return syms.length > 0;
    });
  }, [family.products, skus, getSymbolsForProduct]);

  const showSymbolsColumn = activeParams.includes('symbols') || hasAnyProductSymbols;

  const orderedTableColumns = useMemo(() => {
    const cols = [...activeParams];
    if (showSymbolsColumn && !cols.includes('symbols')) {
      cols.push('symbols');
    }
    return cols;
  }, [activeParams, showSymbolsColumn]);

  return (
    <div className="bg-[#fcfcfc] text-gray-800 min-h-screen pb-24 relative font-sans selection:bg-[#005288] selection:text-white">

      {/* Self-contained high-performance slide keyframe animation for the drawer */}
      <style>{`
        @keyframes drawerSlideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        .animate-drawer-slide {
          animation: drawerSlideIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>

      {/* Dynamic Breadcrumbs with clean gray border */}
      <nav className="border-b border-gray-200 bg-gray-50 py-5 relative">
        <div className="container mx-auto px-6 md:px-12 max-w-7xl">
          <div className="flex items-center space-x-3 text-sm font-bold tracking-wider text-gray-500">
            <Link href="/" className="hover:text-[#005288] transition-colors">Home</Link>
            <span className="text-gray-300">/</span>
            <Link href="/products" className="hover:text-[#005288] transition-colors">Products</Link>
            <span className="text-gray-300">/</span>
            <span className="text-[#005288]">{family.name} Series</span>
          </div>
        </div>
      </nav>

      {/* RZB Triona-style Hero Product Showcase (RZB Dual-Column Split Grid) */}
      <section className="py-16 bg-white relative">

        <div className="container mx-auto px-6 md:px-12 max-w-7xl relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">

            {/* Left Column: Interactive Product Gallery (Sidelite Optical Vibe) */}
            <div className="lg:col-span-7 flex flex-col space-y-6">
              <div className="relative aspect-video w-full bg-gray-50 overflow-hidden flex items-center justify-center">
                {activeMedia ? (
                  activeMedia.type === 'image' ? (
                    <Image
                      src={getImageUrl(activeMedia)}
                      alt={activeMedia.alt || family.name}
                      fill
                      sizes="(max-width: 1024px) 100vw, 60vw"
                      className="object-contain w-full h-full transition-transform duration-700 hover:scale-102"
                      priority
                    />
                  ) : (
                    <video controls className="w-full h-full object-contain">
                      <source
                        src={getMediaUrl(activeMedia)}
                        type="video/mp4"
                      />
                      Your browser does not support the video tag.
                    </video>
                  )
                ) : (
                  <div className="text-gray-300 flex flex-col items-center">
                    <FontAwesomeIcon icon={faLightbulb} className="text-5xl text-gray-300 mb-3" />
                    <span className="text-[10px] tracking-widest font-bold text-gray-400">MEGAMAN<sup>®</sup> VISUAL GALLERY</span>
                  </div>
                )}


              </div>

              {/* Optional Image Description Slot */}
              {activeMedia?.description && (
                <div className="bg-white border-l-2 border-[#005288] border-y border-r border-gray-200 p-4 shadow-sm transition-all duration-300">
                  <p className="text-xs md:text-sm text-gray-600 font-light leading-relaxed">
                    {activeMedia.description}
                  </p>
                </div>
              )}

              {/* Thumbnails grid with fine borders */}
              {mediaList.length > 1 && (
                <div className="grid grid-cols-5 gap-3">
                  {mediaList.map((media, idx) => (
                    <button
                      key={media.id}
                      onClick={() => setActiveMediaIndex(idx)}
                      title={media.description || media.alt || ''}
                      className={`relative aspect-video w-full bg-white focus:outline-none transition-all cursor-pointer ${activeMediaIndex === idx
                        ? 'ring-2 ring-[#005288]/50 bg-[#005288]/5'
                        : 'opacity-80 hover:opacity-100'
                        }`}
                    >
                      {media.type === 'image' ? (
                        <Image
                          src={getImageUrl(media)}
                          alt={media.alt || ''}
                          fill
                          sizes="150px"
                          className="object-contain w-full h-full"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-[8px] font-bold text-gray-500">
                          VIDEO
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column: RZB Toledo Series Key Information & Certifications */}
            <div className="lg:col-span-5 flex flex-col justify-between h-full">
              <div>

                <h1 className="text-4xl lg:text-5xl font-light tracking-widest text-gray-900 leading-none mb-6">
                  {family.name}
                </h1>

                {family.description ? (
                  <p className="text-gray-500 font-light text-sm md:text-base leading-relaxed whitespace-pre-line mb-8">
                    {renderInlineLinks(family.description, {
                      linkClassName: 'text-[#005288] hover:text-[#003c64] underline underline-offset-2 transition-colors pointer-events-auto relative z-30',
                    })}
                  </p>
                ) : (
                  <p className="text-gray-400 font-light text-sm md:text-base italic leading-relaxed mb-8">
                    An elegant product series featuring tool-free mounting, sleek profile design, and low glare emissions, perfectly customized for clean architectural ceilings.
                  </p>
                )}

                {/* Technical Characteristics Grid (RZB Toledo Features style) */}
                <h3 className="text-xs md:text-sm font-bold tracking-widest text-gray-400 mb-4 pb-2 border-b border-gray-150">
                  Key Features
                </h3>
                <div className="grid grid-cols-1 gap-3.5">
                  {((family.features && family.features.length > 0)
                    ? family.features.map(f => f.feature)
                    : [
                      "Excellent light uniformity through high-performance PMMA diffuser",
                      "Circadian biology support with optional Tunable White (HCL) controls",
                      "Ultra-thin recessed height, ideal for tight ceiling cutouts",
                      "Pre-wired plug & play connection for rapid installation",
                      "Spring clip system for immediate, tool-free mounting",
                      "Ingress protection class IP54/IP65 options available"
                    ]
                  ).map((feat, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <div className="w-4 h-4 rounded-full bg-[#005288]/10 flex items-center justify-center mt-0.5 flex-shrink-0">
                        <FontAwesomeIcon icon={faCheck} className="text-[#005288] text-[8px]" />
                      </div>
                      <span className="text-sm text-gray-600 leading-relaxed font-light">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* RZB Certifications Bar */}
              <div className="mt-12 pt-6 border-t border-gray-200 flex flex-wrap gap-4 items-center justify-between">
                {(() => {
                  const rawHeroSymbols = (family.symbols && family.symbols.length > 0)
                    ? family.symbols
                    : (family.products || []).flatMap((p: any) =>
                      p && typeof p === 'object' && Array.isArray(p.symbols) ? p.symbols : []
                    );
                  const seenHeroSymIds = new Set<string>();
                  const heroSymbols = rawHeroSymbols
                    .map(resolveSymbol)
                    .filter((s): s is SymbolItem => {
                      if (!s || !s.name) return false;
                      const key = String(s.id || s.name);
                      if (seenHeroSymIds.has(key)) return false;
                      seenHeroSymIds.add(key);
                      return true;
                    });

                  if (heroSymbols.length === 0) return <div />;

                  return (
                    <div className="flex flex-wrap gap-4 items-center">
                      {heroSymbols.map((symbol) => {
                        const iconUrl = symbol.icon ? getImageUrl(symbol.icon) : '';
                        const hasValidIcon = !failedImageIds[symbol.id] && iconUrl && iconUrl !== '/placeholder.png';
                        if (hasValidIcon) {
                          return (
                            <div
                              key={symbol.id}
                              className="relative h-12 w-12 md:h-14 md:w-14 flex items-center justify-center transition-transform hover:scale-105"
                              title={symbol.name}
                            >
                              <Image
                                src={iconUrl}
                                alt={symbol.name}
                                fill
                                className="object-contain"
                                unoptimized
                                onError={() => setFailedImageIds(prev => ({ ...prev, [symbol.id]: true }))}
                              />
                            </div>
                          );
                        }
                        return (
                          <span
                            key={symbol.id}
                            className={`px-3 py-1 text-xs md:text-sm font-mono tracking-wider ${symbol.isHighlighted
                              ? 'text-[#005288] bg-[#005288]/10 font-bold'
                              : 'bg-gray-100 text-gray-700 font-medium'
                              }`}
                            title={symbol.name}
                          >
                            {symbol.name}
                          </span>
                        );
                      })}
                    </div>
                  );
                })()}
                <div className="flex flex-col gap-2.5">
                  <a
                    href="#variants"
                    className="bg-[#005288] hover:bg-[#003c64] text-white text-xs font-bold tracking-wider px-6 py-3.5 transition-all duration-300 shadow-sm text-center"
                  >
                    Configure {family.products?.length || 0} Models &darr;
                  </a>
                  {accessoriesList.length > 0 && (
                    <a
                      href="#accessories"
                      className="bg-white border border-[#005288] text-[#005288] hover:bg-[#005288] hover:text-white text-xs font-bold tracking-wider px-6 py-2.5 transition-all duration-300 shadow-sm text-center inline-flex items-center justify-center gap-2"
                    >
                      <FontAwesomeIcon icon={faCogs} className="text-xs" />
                      View {accessoriesList.length} {accessoriesList.length === 1 ? 'Accessory' : 'Accessories'} &darr;
                    </a>
                  )}
                  {family.datasheet?.mode === 'upload' && isValidFile(family.datasheet?.uploadedPdf) ? (
                    <button
                      type="button"
                      onClick={() => handleDownloadFile(family.datasheet!.uploadedPdf, `${family.name} Family Datasheet`)}
                      className="bg-white border border-[#005288] text-[#005288] hover:bg-[#005288] hover:text-white text-xs font-bold tracking-wider px-6 py-2.5 transition-all duration-300 shadow-sm inline-flex items-center justify-center gap-2 text-center cursor-pointer"
                    >
                      <FontAwesomeIcon icon={faFilePdf} className="text-xs" />
                      Family Datasheet
                    </button>
                  ) : Boolean(family.datasheet?.enabled) ? (
                    <Link
                      href={`/families/${family.slug || family.id}/datasheet`}
                      target="_blank"
                      className="bg-white border border-[#005288] text-[#005288] hover:bg-[#005288] hover:text-white text-xs font-bold tracking-wider px-6 py-2.5 transition-all duration-300 shadow-sm inline-flex items-center justify-center gap-2 text-center"
                    >
                      <FontAwesomeIcon icon={faFilePdf} className="text-xs" />
                      Family Datasheet
                    </Link>
                  ) : null}
                  {Boolean(family.userManual) && (
                    <button
                      type="button"
                      onClick={() => handleDownloadFile(family.userManual, `${family.name} User Manual`)}
                      className="bg-white border border-gray-300 text-gray-700 hover:border-[#005288] hover:text-[#005288] text-xs font-bold tracking-wider px-6 py-2.5 transition-all duration-300 shadow-sm inline-flex items-center justify-center gap-2 text-center cursor-pointer"
                    >
                      <FontAwesomeIcon icon={faDownload} className="text-xs" />
                      User Manual
                    </button>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Dynamic CMS Layout Sections (Rendered above Technical Configurator) */}
      {(family.layout && family.layout.length > 0 ? family.layout : []).map((block, blockIdx) => {
        switch (block.blockType) {
          case 'scrollVideo': {
            return <ScrollVideoBlock key={`scroll-video-${blockIdx}`} block={block} />;
          }

          case 'editorial': {
            const isSplitLeft = block.layout === 'split-left';
            const isSplitRight = block.layout === 'split-right';
            const imageUrl = getImageUrl(block.image);

            const edTitleColor = resolveTitleColor(block.titleColor, block.titleCustomColor, 'text-gray-900');
            const edTitleSize = resolveTitleSize(block.titleSize, 'text-3xl');
            const edSubColor = resolveSubtitleColor(block.subtitleColor, block.subtitleCustomColor, 'text-[#005288]');
            const edSubSize = resolveSubtitleSize(block.subtitleSize, 'text-[10px]');
            const isEdExplicitColor = block.titleColor && block.titleColor !== 'default';

            const renderEditorialImage = () => {
              if (!block.image) return null;
              if (block.imageFit === 'fit-width') {
                return (
                  <div className="lg:col-span-6 w-full bg-white overflow-hidden">
                    <Image
                      src={imageUrl}
                      alt={block.title || "Editorial"}
                      width={typeof block.image === 'object' && block.image?.width ? block.image.width : 1200}
                      height={typeof block.image === 'object' && block.image?.height ? block.image.height : 800}
                      quality={95}
                      unoptimized
                      className="w-full h-auto block sharpen-media"
                    />
                  </div>
                );
              }
              if (block.imageFit === 'fit-height') {
                return (
                  <div className="lg:col-span-6 relative h-[450px] w-full bg-white overflow-hidden">
                    <Image
                      src={imageUrl}
                      alt={block.title || "Editorial"}
                      fill
                      quality={95}
                      unoptimized
                      className="object-contain p-2 sharpen-media"
                    />
                  </div>
                );
              }
              return (
                <div className="lg:col-span-6 relative h-[450px] w-full bg-gray-50 overflow-hidden">
                  <Image
                    src={imageUrl}
                    alt={block.title || "Editorial"}
                    fill
                    quality={95}
                    unoptimized
                    className="object-cover sharpen-media"
                  />
                </div>
              );
            };

            return (
              <section key={`editorial-${blockIdx}`} className={`${resolveSectionPadding(block.paddingTop, block.paddingBottom, 'pt-12', 'pb-12')} bg-white`}>
                <div className="max-w-7xl mx-auto px-6 md:px-12">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">

                    {/* Left Column (Image if split-left, otherwise text) */}
                    {isSplitLeft && renderEditorialImage()}

                    <div className={block.image ? "lg:col-span-6 space-y-6" : "lg:col-span-12 space-y-6 max-w-3xl mx-auto text-center"}>
                      {block.subtitle && (
                        <div className={`flex items-center gap-3 ${!block.image ? "justify-center" : ""}`}>
                          <span
                            className={`h-[2px] w-10 ${edSubColor.barClass || ''}`}
                            style={edSubColor.barStyle}
                          />
                          <p
                            className={`${edSubSize} tracking-[0.25em] ${resolveFontWeight(block.subtitleBold, 'font-bold')} ${edSubColor.className}`}
                            style={edSubColor.style}
                          >
                            {block.subtitle}
                          </p>
                        </div>
                      )}

                      {!block.hideTitle && block.title && (
                        <h2
                          className={`${edTitleSize} ${resolveFontWeight(block.titleBold, 'font-light')} tracking-widest leading-snug ${edTitleColor.className}`}
                          style={edTitleColor.style}
                        >
                          {block.title.split(' ').map((w, idx) => {
                            const isKeyword = w.toLowerCase() === 'technology' || w.toLowerCase() === 'precision';
                            return (
                              <span key={idx} className={isKeyword ? (isEdExplicitColor ? "font-bold" : "font-bold text-[#005288]") : ""}>
                                {w}{' '}
                              </span>
                            );
                          })}
                        </h2>
                      )}

                      {block.content && (
                        <p className="text-sm text-gray-500 font-light leading-relaxed whitespace-pre-line">
                          {renderInlineLinks(block.content, {
                            linkClassName: 'text-[#005288] hover:text-[#003c64] underline underline-offset-2 transition-colors pointer-events-auto relative z-30',
                          })}
                        </p>
                      )}

                      {block.linkUrl && block.linkText && (
                        <div className="pt-4">
                          <Link
                            href={block.linkUrl}
                            className="bg-[#005288] hover:bg-[#003c64] text-white py-3.5 px-8 text-xs font-bold tracking-widest inline-flex items-center gap-2 transition-all shadow-sm"
                          >
                            <FontAwesomeIcon icon={faProjectDiagram} />
                            {block.linkText}
                          </Link>
                        </div>
                      )}
                    </div>

                    {/* Right Column (Image if split-right) */}
                    {isSplitRight && renderEditorialImage()}

                  </div>
                </div>
              </section>
            );
          }

          case 'inspiration': {
            const projects = block.projects || [];
            if (projects.length === 0) return null;

            const insTitleColor = resolveTitleColor(block.titleColor, block.titleCustomColor, 'text-gray-900');
            const insTitleSize = resolveTitleSize(block.titleSize, 'text-3xl');
            const insSubColor = resolveSubtitleColor(block.subtitleColor, block.subtitleCustomColor, 'text-[#005288]');
            const insSubSize = resolveSubtitleSize(block.subtitleSize, 'text-[10px]');

            return (
              <section key={`inspiration-${blockIdx}`} className={`${resolveSectionPadding(block.paddingTop, block.paddingBottom, 'pt-12', 'pb-12')} px-6 md:px-12 max-w-7xl mx-auto`}>
                <div className="mb-16">
                  {block.subtitle && (
                    <span
                      className={`${insSubSize} ${resolveFontWeight(block.subtitleBold, 'font-bold')} tracking-[0.25em] mb-2 block ${insSubColor.className}`}
                      style={insSubColor.style}
                    >
                      {block.subtitle}
                    </span>
                  )}
                  {!block.hideTitle && block.title && (
                    <h2
                      className={`${insTitleSize} ${resolveFontWeight(block.titleBold, 'font-light')} tracking-widest ${insTitleColor.className}`}
                      style={insTitleColor.style}
                    >
                      {block.title.split(' ')[0]} <span className="font-bold">{block.title.split(' ').slice(1).join(' ')}</span>
                    </h2>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  {projects.map((proj, idx) => {
                    const imageUrl = getImageUrl(proj.listImage || proj.bannerImage || proj.images);

                    return (
                      <div key={proj.id || idx} className="flex flex-col gap-6 group">
                        <Link href={`/projects/${proj.slug}`} className="block">
                          <div className="relative h-[420px] w-full overflow-hidden bg-gray-50 cursor-pointer flex items-center justify-center">
                            <Image
                              src={imageUrl}
                              alt={proj.title}
                              fill
                              quality={95}
                              className="object-contain w-full h-full transition-transform duration-700 group-hover:scale-102 sharpen-media"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none"></div>
                          </div>
                        </Link>

                        <div>
                          <div className="flex gap-4 items-center font-mono">
                            <span className="text-[10px] font-bold text-[#005288] tracking-widest">PROJECT REFERENCE</span>
                            <span className="h-[1px] w-8 bg-gray-200"></span>
                            <span className="text-[9px] text-gray-400 tracking-wider">{proj.location || 'GLOBAL'}</span>
                          </div>
                          <Link href={`/projects/${proj.slug}`}>
                            <h3 className="text-xl tracking-widest font-bold text-gray-900 mt-2 mb-3 hover:text-[#005288] transition-colors cursor-pointer">{proj.title}</h3>
                          </Link>
                          <p className="text-xs text-gray-500 font-light leading-relaxed whitespace-pre-line">
                            {renderInlineLinks(proj.description, {
                              linkClassName: 'text-[#005288] hover:text-[#003c64] underline underline-offset-2 transition-colors pointer-events-auto relative z-30',
                            })}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          }

          case 'highlightProducts': {
            const products = block.products || [];
            if (products.length === 0) return null;

            const hpTitleColor = resolveTitleColor(block.titleColor, block.titleCustomColor, 'text-gray-900');
            const hpTitleSize = resolveTitleSize(block.titleSize, 'text-3xl');
            const hpSubColor = resolveSubtitleColor(block.subtitleColor, block.subtitleCustomColor, 'text-[#005288]');
            const hpSubSize = resolveSubtitleSize(block.subtitleSize, 'text-[10px]');

            return (
              <section key={`highlights-${blockIdx}`} className={`${resolveSectionPadding(block.paddingTop, block.paddingBottom, 'pt-12', 'pb-12')} px-6 md:px-12 max-w-7xl mx-auto bg-[#fafafa]/50`}>
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
                  <div>
                    {block.subtitle && (
                      <span
                        className={`${hpSubSize} ${resolveFontWeight(block.subtitleBold, 'font-bold')} tracking-[0.25em] mb-2 block ${hpSubColor.className}`}
                        style={hpSubColor.style}
                      >
                        {block.subtitle}
                      </span>
                    )}
                    {!block.hideTitle && block.title && (
                      <h2
                        className={`${hpTitleSize} ${resolveFontWeight(block.titleBold, 'font-light')} tracking-widest ${hpTitleColor.className}`}
                        style={hpTitleColor.style}
                      >
                        {block.title.split(' ')[0]} <span className="font-bold">{block.title.split(' ').slice(1).join(' ')}</span>
                      </h2>
                    )}
                  </div>
                  {/* Navigation Buttons for Horizontal Scroll */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => scrollHighlight('left')}
                      className="w-10 h-10 border border-gray-200 hover:border-gray-400 bg-white text-gray-500 hover:text-[#005288] flex items-center justify-center transition-all cursor-pointer focus:outline-none shadow-sm"
                      aria-label="Scroll left"
                    >
                      <FontAwesomeIcon icon={faChevronLeft} className="text-xs" />
                    </button>
                    <button
                      onClick={() => scrollHighlight('right')}
                      className="w-10 h-10 border border-gray-200 hover:border-gray-400 bg-white text-gray-500 hover:text-[#005288] flex items-center justify-center transition-all cursor-pointer focus:outline-none shadow-sm"
                      aria-label="Scroll right"
                    >
                      <FontAwesomeIcon icon={faChevronRight} className="text-xs" />
                    </button>
                  </div>
                </div>

                <div
                  ref={highlightScrollRef}
                  className="flex overflow-x-auto gap-8 pb-6 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent snap-x snap-mandatory scroll-smooth no-scrollbar"
                >
                  {products.map((p, idx) => {
                    const firstFamilyShot = (family.media || []).find((m: any) => {
                      if (!m) return false;
                      if (m.type === 'video') return false;
                      if (m.mimeType && typeof m.mimeType === 'string' && !m.mimeType.startsWith('image/')) return false;
                      return Boolean(m.url || m.filename || (typeof m === 'string' && m.trim().length > 0));
                    }) || (family.media && family.media.length > 0 ? family.media[0] : null);

                    const imageItem = p.images || firstFamilyShot;
                    let imageUrl = getImageUrl(imageItem);
                    if (!imageUrl || imageUrl === '/placeholder.png') {
                      if (firstFamilyShot) {
                        imageUrl = getImageUrl(firstFamilyShot);
                      }
                    }
                    const familyId = p.families?.slug || p.families?.id || p.families;

                    return (
                      <div
                        key={p.id || idx}
                        className="bg-white border border-gray-200 rounded-none overflow-hidden hover:shadow-md transition-shadow flex flex-col justify-between flex-shrink-0 w-[290px] md:w-[340px] snap-start"
                      >
                        <div className="relative aspect-square w-full bg-gray-50 flex items-center justify-center overflow-hidden">
                          {imageUrl && imageUrl !== '/placeholder.png' ? (
                            <Image
                              src={imageUrl}
                              alt={p.name}
                              fill
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                              className="object-contain w-full h-full sharpen-media"
                            />
                          ) : (
                            <div className="text-gray-300 font-mono text-xs tracking-widest">MEGAMAN<sup>®</sup> Optic</div>
                          )}
                        </div>

                        <div className="p-6 flex-grow flex flex-col justify-between">
                          <div>
                            <h3 className="text-base font-bold text-gray-900 tracking-wider mb-2">{p.name}</h3>
                            {p.description && (
                              <p className="text-xs text-gray-500 font-light line-clamp-3 mb-4 leading-relaxed">
                                {p.description}
                              </p>
                            )}
                          </div>

                          <div className="border-t border-gray-100 pt-4 mt-4 font-mono text-[10px] text-gray-400">
                            {p.specifications?.model_identifier && (
                              <div className="flex justify-between mb-1.5">
                                <span>MODEL IDENTIFIER</span>
                                <span className="text-gray-700 font-semibold">{p.specifications.model_identifier}</span>
                              </div>
                            )}
                            {p.power && (
                              <div className="flex justify-between mb-1.5">
                                <span>ON-MODE POWER</span>
                                <span className="text-gray-700 font-semibold">{p.power} W</span>
                              </div>
                            )}
                            {p.colour && (
                              <div className="flex justify-between">
                                <span>FITTING COLOR</span>
                                <span className="text-[#005288] font-semibold">{p.colour}</span>
                              </div>
                            )}

                            {familyId && (
                              <Link
                                href={`/families/${familyId}`}
                                className="mt-6 w-full bg-gray-50 border border-gray-200 text-gray-700 hover:text-white hover:bg-[#005288] hover:border-[#005288] py-2.5 text-[9px] font-bold tracking-widest flex items-center justify-center gap-2 transition-all"
                              >
                                View Series Range &rarr;
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          }

          default:
            return null;
        }
      })}

      {/* SECTION: Technical Configurator (RZB Toledo Configurator Spreadsheet) */}
      <section id="variants" className="container mx-auto px-6 md:px-12 max-w-7xl mt-16">
        <div className="bg-white border border-gray-200 p-6 md:p-8 relative shadow-sm">

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8 pb-6 border-b border-gray-200">
            <div>
              <h2 className="text-xl tracking-widest text-gray-900 font-light">TECHNICAL CONFIGURATIONS</h2>
              <p className="text-[11px] text-gray-500 mt-1 tracking-wider">Configure specific technical MM Code variants of the {family.name} series.</p>
            </div>

            {/* Filter controls */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Search */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search MM codes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-white border border-gray-300 text-gray-800 text-xs pl-8 pr-4 py-2.5 focus:outline-none focus:border-[#005288] focus:ring-1 focus:ring-[#005288] transition-all placeholder:text-gray-400 font-mono shadow-inner"
                />
                <FontAwesomeIcon icon={faSearch} className="absolute left-3 top-3.5 text-gray-400 text-xs" />
              </div>

              {activeParams.map((paramKey) => {
                switch (paramKey) {
                  case 'wattage':
                    if (filtersData.powers.length === 0) return null;
                    return (
                      <select
                        key={paramKey}
                        value={powerFilter}
                        onChange={(e) => setPowerFilter(e.target.value)}
                        className="bg-white border border-gray-300 text-gray-700 text-xs px-3 py-2.5 focus:outline-none focus:border-[#005288] transition-all cursor-pointer font-mono shadow-sm"
                      >
                        <option value="All">All Power (W)</option>
                        {filtersData.powers.map(p => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                    );
                  case 'colourTemperature':
                    if (filtersData.colorTemps.length === 0) return null;
                    return (
                      <select
                        key={paramKey}
                        value={colorTempFilter}
                        onChange={(e) => setColorTempFilter(e.target.value)}
                        className="bg-white border border-gray-300 text-gray-700 text-xs px-3 py-2.5 focus:outline-none focus:border-[#005288] transition-all cursor-pointer font-mono shadow-sm"
                      >
                        <option value="All">All CCT (K)</option>
                        {filtersData.colorTemps.map(ct => (
                          <option key={ct} value={ct}>{ct}</option>
                        ))}
                      </select>
                    );
                  case 'colour':
                    if (filtersData.finishes.length === 0) return null;
                    return (
                      <select
                        key={paramKey}
                        value={finishFilter}
                        onChange={(e) => setFinishFilter(e.target.value)}
                        className="bg-white border border-gray-300 text-gray-700 text-xs px-3 py-2.5 focus:outline-none focus:border-[#005288] transition-all cursor-pointer font-mono shadow-sm"
                      >
                        <option value="All">All Finishes</option>
                        {filtersData.finishes.map(col => (
                          <option key={col} value={col}>{col}</option>
                        ))}
                      </select>
                    );
                  case 'ip':
                    if (filtersData.ips.length === 0) return null;
                    return (
                      <select
                        key={paramKey}
                        value={ipFilter}
                        onChange={(e) => setIpFilter(e.target.value)}
                        className="bg-white border border-gray-300 text-gray-700 text-xs px-3 py-2.5 focus:outline-none focus:border-[#005288] transition-all cursor-pointer font-mono shadow-sm"
                      >
                        <option value="All">All IP Ratings</option>
                        {filtersData.ips.map(ipVal => (
                          <option key={ipVal} value={ipVal}>{ipVal}</option>
                        ))}
                      </select>
                    );
                  case 'lampBase':
                    if (filtersData.bases.length === 0) return null;
                    return (
                      <select
                        key={paramKey}
                        value={baseFilter}
                        onChange={(e) => setBaseFilter(e.target.value)}
                        className="bg-white border border-gray-300 text-gray-700 text-xs px-3 py-2.5 focus:outline-none focus:border-[#005288] transition-all cursor-pointer font-mono shadow-sm"
                      >
                        <option value="All">All Bases</option>
                        {filtersData.bases.map(baseVal => (
                          <option key={baseVal} value={baseVal}>{baseVal}</option>
                        ))}
                      </select>
                    );
                  case 'voltage':
                    if (filtersData.voltages.length === 0) return null;
                    return (
                      <select
                        key={paramKey}
                        value={voltageFilter}
                        onChange={(e) => setVoltageFilter(e.target.value)}
                        className="bg-white border border-gray-300 text-gray-700 text-xs px-3 py-2.5 focus:outline-none focus:border-[#005288] transition-all cursor-pointer font-mono shadow-sm"
                      >
                        <option value="All">All Voltages (V)</option>
                        {filtersData.voltages.map(voltVal => (
                          <option key={voltVal} value={voltVal}>{voltVal}</option>
                        ))}
                      </select>
                    );
                  case 'connector':
                    if (filtersData.gears.length === 0) return null;
                    return (
                      <select
                        key={paramKey}
                        value={gearFilter}
                        onChange={(e) => setGearFilter(e.target.value)}
                        className="bg-white border border-gray-300 text-gray-700 text-xs px-3 py-2.5 focus:outline-none focus:border-[#005288] transition-all cursor-pointer font-mono shadow-sm"
                      >
                        <option value="All">All Control Gear</option>
                        {filtersData.gears.map(gearVal => (
                          <option key={gearVal} value={gearVal}>{gearVal}</option>
                        ))}
                      </select>
                    );
                  default:
                    return null;
                }
              })}
            </div>
          </div>

          {/* RZB-style SpreadSheet Table */}
          {filteredSkus.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <FontAwesomeIcon icon={faSlidersH} className="text-gray-300 text-3xl mb-3" />
              <p className="text-xs tracking-widest font-mono">No models matching the filters found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto lg:overflow-visible">
              <table className="w-full text-left border-collapse font-mono">
                <thead className="lg:sticky lg:top-[76px] lg:z-30 bg-gray-100 shadow-md">
                  <tr className="border-b border-gray-300 bg-gray-100 text-xs font-bold text-gray-700 tracking-wider">
                    {(() => {
                      const renderSortableHeaderCell = (paramKey: string, label: string, isCenter = false) => {
                        const isActive = sortConfig?.key === paramKey;
                        const ariaSort: 'ascending' | 'descending' | 'none' = isActive
                          ? (sortConfig.direction === 'asc' ? 'ascending' : 'descending')
                          : 'none';
                        const sortIcon = isActive
                          ? (sortConfig.direction === 'asc' ? faSortUp : faSortDown)
                          : faSort;

                        return (
                          <th
                            key={paramKey}
                            onClick={() => handleSort(paramKey)}
                            aria-sort={ariaSort}
                            title={`Sort by ${label}`}
                            className={`lg:sticky lg:top-[76px] lg:z-30 bg-gray-100 py-3 px-4 border-b border-gray-300 shadow-sm whitespace-nowrap align-bottom cursor-pointer select-none hover:bg-gray-200/70 transition-colors group ${isCenter ? 'text-center' : ''} ${isActive ? 'text-[#005288]' : ''}`}
                          >
                            <div className={`inline-flex items-end gap-1.5 ${isCenter ? 'justify-center' : 'justify-start'}`}>
                              {renderParamHeader(label, isCenter)}
                              <FontAwesomeIcon
                                icon={sortIcon}
                                className={`text-[11px] mb-0.5 transition-opacity ${isActive ? 'text-[#005288] opacity-100' : 'text-gray-400 opacity-40 group-hover:opacity-90'}`}
                              />
                            </div>
                          </th>
                        );
                      };

                      const TABLE_COLUMN_HEADERS: Record<string, { label: string; isCenter?: boolean }> = {
                        mmCode: { label: 'MM Code', isCenter: false },
                        modelNo: { label: 'Model No.', isCenter: false },
                        colour: { label: 'Finish / Colour', isCenter: false },
                        wattage: { label: 'Power (W)', isCenter: true },
                        luminousFlux: { label: 'Luminous Flux (lm)', isCenter: true },
                        usefulLuminousFlux: { label: 'Useful Luminous Flux (lm)', isCenter: true },
                        colourTemperature: { label: 'CCT (K)', isCenter: true },
                        cri: { label: 'CRI (Ra)', isCenter: true },
                        efficacy: { label: 'Efficacy (lm/W)', isCenter: true },
                        beamAngle: { label: 'Beam Angle (°)', isCenter: true },
                        ip: { label: 'IP', isCenter: true },
                        ik: { label: 'IK Rating', isCenter: true },
                        length: { label: 'Length (mm)', isCenter: true },
                        width: { label: 'Width (mm)', isCenter: true },
                        height: { label: 'Height (mm)', isCenter: true },
                        diameter: { label: 'Diameter (mm)', isCenter: true },
                        dimensions: { label: 'Dimensions (mm)', isCenter: true },
                        recessedCutOut: { label: 'Cut-out (mm)', isCenter: true },
                        weight: { label: 'Weight (g)', isCenter: true },
                        connector: { label: 'Control Gear', isCenter: true },
                        lampBase: { label: 'Lamp Base', isCenter: true },
                        voltage: { label: 'Voltage (V)', isCenter: true },
                        inrushCurrent: { label: 'Inrush Current (A)', isCenter: true },
                        inrushDuration: { label: 'Inrush Duration (µs)', isCenter: true },
                        maxNoOfLuminaire: { label: 'Max. Luminaires on MCB', isCenter: true },
                        mcbB10: { label: 'MCB B10', isCenter: true },
                        mcbB16: { label: 'MCB B16', isCenter: true },
                        mcbC10: { label: 'MCB C10', isCenter: true },
                        mcbC16: { label: 'MCB C16', isCenter: true },
                        thd: { label: 'THD (%)', isCenter: true },
                      };

                      return orderedTableColumns.map((paramKey) => {
                        if (paramKey === 'symbols') {
                          if (!showSymbolsColumn) return null;
                          return (
                            <th
                              key="symbols"
                              className="lg:sticky lg:top-[76px] lg:z-30 bg-gray-100 py-3 px-4 text-center border-b border-gray-300 shadow-sm whitespace-nowrap align-bottom"
                            >
                              {renderParamHeader('Features', true)}
                            </th>
                          );
                        }
                        const col = TABLE_COLUMN_HEADERS[paramKey];
                        if (!col) return null;
                        return renderSortableHeaderCell(paramKey, col.label, col.isCenter);
                      });
                    })()}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200/70 text-black font-normal">
                  {sortedSkus.map((sku, modelIndex) => {
                    const parent = typeof sku.product === 'object' && sku.product !== null ? sku.product : null;
                    const mmCode = formatMmCode(sku.name);
                    const modelNo = getSkuSpec(sku, ['customer_model_no_new', 'model_number', 'yk_model_no', 'modelNo'], parent?.name || sku.modelNumber || '—');
                    // Call back symbols according to the model no. of the product
                    const productSymbols = getSymbolsForProduct(sku);

                    const isEvenModel = modelIndex % 2 === 0;
                    const modelBgClass = isEvenModel ? 'bg-white' : 'bg-[#f4f8fc]';
                    const modelHoverClass = isEvenModel ? 'hover:bg-blue-50/50' : 'hover:bg-blue-100/40';

                    const color = getSkuSpec(sku, ['fitting_colour', 'colour', 'color', 'luminaires_color'], '—');
                    const power = getSkuSpec(sku, ['on_mode_power_w', 'power', 'System power', 'wattage'], '—');
                    const flux = getSkuSpec(sku, ['total_luminous_flux_lm', 'useful_luminous_flux_lm', 'luminousFlux', 'Luminous flux', 'flux', 'lumens'], '—');
                    const cct = getSkuSpec(sku, ['correlated_colour_temperature', 'cct_k', 'colourTemperature', 'Color Temperature', 'CCT', 'colour_temperature'], '—');
                    const cri = getSkuSpec(sku, ['ra', 'cri', 'CRI', 'Colour rendering index'], '—');
                    const ip = formatIpRating(getSkuSpec(sku, ['ip', 'ipRating', 'IP rating', 'IP Rating', 'ip_rating'], '—'));
                    const control = getSkuSpec(sku, ['control_gear', 'driver_type', 'driver_model', 'dimming_type', 'type_terminal block', 'controlGear', 'connector'], '—');

                    const allCcts = parseCcts(cct);
                    const cctsToRender = allCcts.filter(part => {
                      if (colorTempFilter === 'All') return true;
                      const partNum = part.replace(/[^\d]/g, '');
                      const filterNum = colorTempFilter.replace(/[^\d]/g, '');
                      return partNum === filterNum;
                    });

                    const displayCcts = cctsToRender.length > 0 ? cctsToRender : (allCcts.length > 0 ? allCcts : ['—']);
                    const N = displayCcts.length;

                    return (
                      <Fragment key={sku.id}>
                        {displayCcts.map((subCct, i) => {
                          const originalIndex = allCcts.indexOf(subCct);
                          const cctIndex = originalIndex >= 0 ? originalIndex : 0;
                          const subFlux = getFluxForCct(flux, subCct, cctIndex, allCcts.length);

                          const fluxParts = subFlux.split(/[\/+]/).map(s => s.trim()).filter(Boolean);
                          const powerParts = power.split(/[\/+]/).map(s => s.trim()).filter(Boolean);

                          let efficacy = getSkuSpec(sku, ['total_mains_efficacy_lmw', 'efficacy', 'luminous_efficacy'], '—');
                          if (efficacy !== '—' && efficacy.includes('@')) {
                            efficacy = getFluxForCct(efficacy, subCct, cctIndex, allCcts.length);
                          }

                          if (efficacy === '—' && fluxParts.length > 0 && powerParts.length > 0) {
                            const efficacies = fluxParts.map((f, idx) => {
                              const p = powerParts[idx] || powerParts[0];
                              const numF = parseInt(f);
                              const numP = parseFloat(p);
                              return (!isNaN(numF) && !isNaN(numP) && numP > 0) ? Math.round(numF / numP) : null;
                            }).filter(val => val !== null) as number[];

                            if (efficacies.length > 1) {
                              const uniqueEff = Array.from(new Set(efficacies));
                              efficacy = uniqueEff.length === 1 ? `${uniqueEff[0]}` : efficacies.join('/');
                            } else if (efficacies.length === 1) {
                              efficacy = `${efficacies[0]}`;
                            }
                          }
                          if (efficacy !== '—') {
                            efficacy = efficacy.replace(/\s*(?:lm\/w|lmw)\b/gi, '').trim();
                          }
                          efficacy = roundEfficacyToWholeNumber(efficacy);

                          const isFirst = i === 0;

                          return (
                            <tr
                              key={`${sku.id}-sub-${subCct}`}
                              id={isFirst ? `model-row-${sku.id}` : undefined}
                              onClick={() => handleOpenProduct(sku)}
                              className={`text-xs md:text-sm font-normal text-black ${modelBgClass} ${modelHoverClass} cursor-pointer transition-all duration-150 border-b border-gray-200/70`}
                            >
                              {orderedTableColumns.map((paramKey) => {
                                switch (paramKey) {
                                  case 'mmCode':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 font-normal text-black align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {mmCode}
                                      </td>
                                    ) : null;
                                  case 'modelNo':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 font-sans font-normal text-black align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {modelNo}
                                      </td>
                                    ) : null;
                                  case 'colour':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 font-normal text-black align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {color}
                                      </td>
                                    ) : null;
                                  case 'wattage':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 text-center font-normal text-black align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {power}
                                      </td>
                                    ) : null;
                                  case 'luminousFlux':
                                    return (
                                      <td key={paramKey} className="py-2.5 px-4 text-center font-normal text-black whitespace-nowrap">
                                        {subFlux}
                                      </td>
                                    );
                                  case 'usefulLuminousFlux': {
                                    const rawUsefulCone = getSkuSpec(sku, ['useful_luminous_flux_90_cone', 'useful_luminous_flux_120_cone'], '—');
                                    const displayUsefulCone = rawUsefulCone !== '—' && rawUsefulCone.includes('@')
                                      ? getFluxForCct(rawUsefulCone, subCct, cctIndex, allCcts.length)
                                      : rawUsefulCone;
                                    return (
                                      <td key={paramKey} className="py-2.5 px-4 text-center font-normal text-black whitespace-nowrap">
                                        {displayUsefulCone}
                                      </td>
                                    );
                                  }
                                  case 'colourTemperature':
                                    return (
                                      <td key={paramKey} className="py-2.5 px-4 text-center font-normal text-black whitespace-nowrap">
                                        {subCct}
                                      </td>
                                    );
                                  case 'cri':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 text-center font-normal text-black align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {cri}
                                      </td>
                                    ) : null;
                                  case 'efficacy':
                                    return (
                                      <td key={paramKey} className="py-2.5 px-4 text-center font-normal text-black whitespace-nowrap">
                                        {efficacy}
                                      </td>
                                    );
                                  case 'beamAngle':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 text-center font-normal text-black font-sans align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {formatBeamAngle(getSkuSpec(sku, ['beam_angle', 'beamAngle', 'beam_angle_deg'], '—'))}
                                      </td>
                                    ) : null;
                                  case 'ip':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 text-center font-normal text-black align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {ip}
                                      </td>
                                    ) : null;
                                  case 'ik':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 text-center font-normal text-black font-sans align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {getSkuSpec(sku, ['ik', 'ikRating', 'ik_rating'], '—')}
                                      </td>
                                    ) : null;
                                  case 'length':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 text-center font-normal text-black font-sans align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {getSkuSpec(sku, ['length_mm', 'length'], '—').replace(/\s*\(?mm\)?\b/gi, '').trim()}
                                      </td>
                                    ) : null;
                                  case 'width':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 text-center font-normal text-black font-sans align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {getSkuSpec(sku, ['width_mm', 'width', 'width_w', 'light_source_outer_dimensions_width_mm'], '—').replace(/\s*\(?mm\)?\b/gi, '').trim()}
                                      </td>
                                    ) : null;
                                  case 'height':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 text-center font-normal text-black font-sans align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {getSkuSpec(sku, ['height_mm', 'height', 'height_h', 'depth_mm', 'depth_d', 'light_source_outer_dimensions_high_mm'], '—').replace(/\s*\(?mm\)?\b/gi, '').trim()}
                                      </td>
                                    ) : null;
                                  case 'diameter':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 text-center font-normal text-black font-sans align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {getSkuSpec(sku, ['diameter_mm', 'diameter'], '—').replace(/\s*\(?mm\)?\b/gi, '').trim()}
                                      </td>
                                    ) : null;
                                  case 'dimensions':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 text-center font-normal text-black font-sans align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {getSkuSpec(sku, ['dimensions', 'dimension_mm'], '—').replace(/\s*\(?mm\)?\b/gi, '').trim()}
                                      </td>
                                    ) : null;
                                  case 'recessedCutOut':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 text-center font-normal text-black font-sans align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {getSkuSpec(sku, ['recessed_cut_out_mm', 'recessed_cut_out', 'cut_out_mm'], '—').replace(/\s*mm\b/gi, '').trim()}
                                      </td>
                                    ) : null;
                                  case 'weight':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 text-center font-normal text-black font-sans align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {getSkuSpec(sku, ['net_weight_g', 'weight'], '—').replace(/\s*g\b/gi, '').trim()}
                                      </td>
                                    ) : null;
                                  case 'connector':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 text-center font-normal text-black font-sans align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {control}
                                      </td>
                                    ) : null;
                                  case 'lampBase':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 text-center font-normal text-black font-sans align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {getSkuSpec(sku, ['cap_type', 'lamp_holder_type', 'lamp_source', 'lampBase'], '—')}
                                      </td>
                                    ) : null;
                                  case 'voltage':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 text-center font-normal text-black font-sans align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {getSkuSpec(sku, ['rated_voltage_v', 'voltage', 'Voltage'], '—')}
                                      </td>
                                    ) : null;
                                  case 'inrushCurrent':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 text-center font-normal text-black font-sans align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {getRawSkuSpec(sku, ['inrush_current_a', 'inrushCurrent']) ? `${getRawSkuSpec(sku, ['inrush_current_a', 'inrushCurrent'])} A` : '—'}
                                      </td>
                                    ) : null;
                                  case 'inrushDuration':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 text-center font-normal text-black font-sans align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {getRawSkuSpec(sku, ['inrush_current_duration_uS', 'inrushDuration']) ? `${getRawSkuSpec(sku, ['inrush_current_duration_uS', 'inrushDuration'])} μs` : '—'}
                                      </td>
                                    ) : null;
                                  case 'maxNoOfLuminaire':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 text-center font-normal text-black font-sans align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {getRawSkuSpec(sku, ['max_no_lum', 'maxNoOfLuminaire']) || '—'}
                                      </td>
                                    ) : null;
                                  case 'mcbB10':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 text-center font-normal text-black font-sans align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {getRawSkuSpec(sku, ['mcb_b10', 'mcbB10']) || '—'}
                                      </td>
                                    ) : null;
                                  case 'mcbB16':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 text-center font-normal text-black font-sans align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {getRawSkuSpec(sku, ['mcb_b16', 'mcbB16']) || '—'}
                                      </td>
                                    ) : null;
                                  case 'mcbC10':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 text-center font-normal text-black font-sans align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {getRawSkuSpec(sku, ['mcb_c10', 'mcbC10']) || '—'}
                                      </td>
                                    ) : null;
                                  case 'mcbC16':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 text-center font-normal text-black font-sans align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {getRawSkuSpec(sku, ['mcb_c16', 'mcbC16']) || '—'}
                                      </td>
                                    ) : null;
                                  case 'thd':
                                    return isFirst ? (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 text-center font-normal text-black font-sans align-middle ${modelBgClass} whitespace-nowrap`}>
                                        {getRawSkuSpec(sku, ['thd']) ? (getRawSkuSpec(sku, ['thd']).includes('%') ? getRawSkuSpec(sku, ['thd']) : `${getRawSkuSpec(sku, ['thd'])}%`) : '—'}
                                      </td>
                                    ) : null;
                                  case 'symbols':
                                    if (!showSymbolsColumn || !isFirst) return null;
                                    return (
                                      <td key={paramKey} rowSpan={N} className={`py-2.5 px-4 text-center font-normal text-black align-middle ${modelBgClass}`}>
                                        {productSymbols && productSymbols.length > 0 ? (
                                          <div className="flex flex-wrap items-center justify-center gap-1.5 min-w-[70px]">
                                            {productSymbols.map((symbol) => {
                                              const iconUrl = symbol.icon ? getImageUrl(symbol.icon) : '';
                                              const hasValidIcon = !failedImageIds[symbol.id] && iconUrl && iconUrl !== '/placeholder.png';
                                              if (hasValidIcon) {
                                                return (
                                                  <div
                                                    key={symbol.id}
                                                    className="relative h-6 w-10 bg-white flex items-center justify-center p-0.5 transition-colors"
                                                    title={symbol.name}
                                                  >
                                                    <Image
                                                      src={iconUrl}
                                                      alt={symbol.name}
                                                      fill
                                                      className="object-contain"
                                                      unoptimized
                                                      onError={() => setFailedImageIds(prev => ({ ...prev, [symbol.id]: true }))}
                                                    />
                                                  </div>
                                                );
                                              }
                                              return (
                                                <span
                                                  key={symbol.id}
                                                  className={`border px-1.5 py-0.5 text-[9px] font-mono leading-tight whitespace-nowrap rounded font-normal text-black ${symbol.isHighlighted
                                                    ? 'border-[#005288]/30 bg-[#005288]/5'
                                                    : 'border-gray-200 bg-gray-50'
                                                    }`}
                                                  title={symbol.name}
                                                >
                                                  {symbol.name}
                                                </span>
                                              );
                                            })}
                                          </div>
                                        ) : (
                                          <span className="text-black font-normal">—</span>
                                        )}
                                      </td>
                                    );
                                  default:
                                    return null;
                                }
                              })}
                            </tr>
                          );
                        })}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Table disclaimer / footnote */}
          <p className="mt-4 text-xs text-gray-500 font-sans">
            Rated values are based on average performance, individual products will vary.
          </p>
        </div>
      </section>

      {/* SECTION: Dedicated Accessories & Optional Parts Table (Separate Standalone Table) */}
      {accessoriesList.length > 0 && (
        <section id="accessories" className="container mx-auto px-6 md:px-12 max-w-7xl mt-12 mb-20 scroll-mt-24">
          <div className="bg-white border border-gray-200 p-6 md:p-8 relative shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-gray-200">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2 h-2 rounded-full bg-[#005288]"></span>
                  <span className="text-[10px] font-mono tracking-widest text-[#005288] font-bold">Compatible Optional Parts</span>
                </div>
                <h2 className="text-xl tracking-widest text-gray-900 font-light flex items-center gap-2.5">
                  ACCESSORIES &amp; OPTIONAL PARTS
                </h2>
                <p className="text-[11px] text-gray-500 mt-1 tracking-wider">
                  Optional and compatible accessories, mounts, sensors, and optics for the {family.name} series.
                </p>
              </div>
              <div className="flex items-center gap-3 self-start sm:self-auto">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded text-[11px] font-mono text-gray-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#005288]"></span>
                  <span className="font-semibold text-[#005288]">{accessoriesList.length}</span>
                  <span>{accessoriesList.length === 1 ? 'Accessory Item' : 'Accessory Items'}</span>
                </div>
              </div>
            </div>

            {/* Accessories Search (when more than 3 items) */}
            {accessoriesList.length > 3 && (
              <div className="mb-6 flex justify-end">
                <div className="relative w-full sm:w-72">
                  <input
                    type="text"
                    placeholder="Search accessories (model, code, name)..."
                    value={accessorySearchQuery}
                    onChange={(e) => setAccessorySearchQuery(e.target.value)}
                    className="w-full bg-white border border-gray-300 text-gray-800 text-xs pl-8 pr-4 py-2 focus:outline-none focus:border-[#005288] focus:ring-1 focus:ring-[#005288] transition-all placeholder:text-gray-400 font-mono shadow-inner"
                  />
                  <FontAwesomeIcon icon={faSearch} className="absolute left-3 top-3 text-gray-400 text-xs" />
                </div>
              </div>
            )}

            {filteredAccessoriesList.length === 0 ? (
              <div className="text-center py-12 text-gray-400 font-mono text-xs">
                No accessories found matching &ldquo;{accessorySearchQuery}&rdquo;.
              </div>
            ) : (
              <div className="overflow-x-auto border border-gray-200 shadow-xs bg-white">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="bg-gray-50/90 border-b border-gray-200 text-gray-700 font-sans font-semibold text-[11px] tracking-wider">
                      <th className="py-3 px-4 w-20 text-center">Image</th>
                      <th className="py-3 px-4 min-w-[140px]">Model No.</th>
                      <th className="py-3 px-4 min-w-[120px]">MM Code</th>
                      <th className="py-3 px-6 min-w-[240px]">Description</th>
                      <th className="py-3 px-4 w-28 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {filteredAccessoriesList.map((acc, index) => {
                      const modelNo = acc.modelNumber || acc.modelNo || (typeof acc.product === 'object' ? acc.product?.name : '') || '-';
                      const mmCode = !isPlaceholderMmCode(acc.mmCode) ? String(acc.mmCode).trim() : '-';
                      const title = acc.name || acc.title || (typeof acc.product === 'object' ? acc.product?.description : '') || '-';
                      const description = acc.description || '';

                      const rawImage = acc.image || (typeof acc.product === 'object' ? acc.product?.images : null);
                      const imgUrl = rawImage ? getImageUrl(rawImage) : '';
                      const hasValidImg = Boolean(imgUrl && imgUrl !== '/placeholder.png');

                      const linkedProduct = typeof acc.product === 'object' && acc.product ? acc.product : null;

                      return (
                        <tr
                          key={acc.id || `acc-${index}-${modelNo}`}
                          className="hover:bg-blue-50/40 transition-colors duration-150 group"
                        >
                          {/* Image Thumbnail */}
                          <td className="py-3 px-4 text-center align-middle">
                            {hasValidImg ? (
                              <button
                                type="button"
                                onClick={() => setPreviewAccessoryImage({ url: imgUrl, title: `${modelNo} ${title !== '-' ? `- ${title}` : ''}` })}
                                className="relative w-12 h-12 mx-auto bg-gray-50 p-1 overflow-hidden transition-all hover:scale-105 cursor-zoom-in block"
                                title="Click to view full image"
                              >
                                <Image
                                  src={imgUrl}
                                  alt={title || modelNo}
                                  fill
                                  sizes="48px"
                                  className="object-contain p-0.5"
                                />
                              </button>
                            ) : (
                              <div className="w-12 h-12 mx-auto bg-gray-50 flex items-center justify-center text-gray-400 group-hover:text-[#005288] transition-colors">
                                <FontAwesomeIcon icon={faCogs} className="text-sm opacity-60" />
                              </div>
                            )}
                          </td>

                          {/* Model No. */}
                          <td className="py-3 px-4 font-mono font-semibold text-gray-900 align-middle whitespace-nowrap">
                            <span className="tracking-tight">{modelNo}</span>
                          </td>

                          {/* MM Code */}
                          <td className="py-3 px-4 font-mono text-gray-700 align-middle whitespace-nowrap">
                            {mmCode !== '-' ? (
                              <span className="px-2 py-0.5 bg-gray-100 text-gray-800 rounded text-[11px] font-mono border border-gray-200/60">
                                {mmCode}
                              </span>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </td>

                          {/* Description */}
                          <td className="py-3 px-6 font-sans text-gray-800 align-middle">
                            <div className="font-medium text-[13px] leading-snug">{title}</div>
                            {description && (
                              <div className="text-[11px] text-gray-500 mt-0.5 line-clamp-2 leading-relaxed">
                                {description}
                              </div>
                            )}
                          </td>

                          {/* Actions */}
                          <td className="py-3 px-4 text-center align-middle whitespace-nowrap">
                            {linkedProduct ? (
                              <button
                                type="button"
                                onClick={() => handleOpenProduct(mmCode !== '-' ? ({ ...linkedProduct, mmCode } as any) : linkedProduct)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#005288] hover:bg-[#003e66] text-white text-[11px] font-sans font-medium rounded transition-all shadow-xs"
                              >
                                <span>Details</span>
                                <FontAwesomeIcon icon={faChevronRight} className="text-[9px]" />
                              </button>
                            ) : hasValidImg ? (
                              <button
                                type="button"
                                onClick={() => setPreviewAccessoryImage({ url: imgUrl, title: `${modelNo} ${title !== '-' ? `- ${title}` : ''}` })}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white hover:bg-gray-50 text-gray-700 text-[11px] font-sans border border-gray-300 rounded transition-all"
                              >
                                <FontAwesomeIcon icon={faSearch} className="text-[10px] text-gray-500" />
                                <span>Preview</span>
                              </button>
                            ) : (
                              <span className="text-gray-400 text-xs">-</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}

      {/* RZB-Style Technical Drawer Overlay Container (Fully Accessible and Clickable Fix) */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex justify-end">

          {/* Dark Backdrop Overlay */}
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300 ease-in-out cursor-pointer"
            onClick={() => setSelectedProduct(null)}
          />

          {/* Right sliding detail panel drawer (Light Re-Themed) */}
          <div className="relative h-full w-full max-w-2xl bg-white border-l border-gray-200 shadow-2xl flex flex-col justify-between animate-drawer-slide z-10 text-gray-800">

            {activeDrawerProduct && (
              <>
                {/* Drawer Content Scroll Wrapper */}
                <div className="flex-grow flex flex-col h-[calc(100vh-80px)] overflow-y-auto">

                  {/* Header */}
                  <div className="px-8 py-6 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-gray-50 to-transparent">
                    {(() => {
                      const parent = typeof activeDrawerProduct.product === 'object' ? activeDrawerProduct.product : null;
                      const formattedActiveName = formatMmCode(activeDrawerProduct.name);
                      const isMmCode = /^MM\d+/i.test(formattedActiveName);
                      const mmCode = isMmCode ? formattedActiveName : (activeDrawerProduct.isFallbackProduct ? '—' : formatMmCode(activeDrawerProduct.mmCode));
                      const modelNo = getSkuSpec(activeDrawerProduct, ['customer_model_no_new', 'model_number', 'yk_model_no', 'modelNo'], parent?.name || activeDrawerProduct.modelNumber || (!isMmCode ? activeDrawerProduct.name : '—'));

                      return (
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                            {mmCode && mmCode !== '—' && (
                              <span className="text-[10px] font-mono font-bold bg-[#005288]/10 text-[#005288] px-2 py-0.5 rounded tracking-wider">
                                MM CODE: {mmCode}
                              </span>
                            )}
                          </div>
                          <h3 className="text-xl tracking-widest font-light text-gray-900 font-sans">
                            {modelNo && modelNo !== '—' ? modelNo : activeDrawerProduct.name}
                          </h3>
                        </div>
                      );
                    })()}

                    <button
                      onClick={() => setSelectedProduct(null)}
                      className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-800 flex items-center justify-center transition-all cursor-pointer focus:outline-none"
                    >
                      <FontAwesomeIcon icon={faTimes} className="text-sm" />
                    </button>
                  </div>

                  {/* Technical Drawer Tabs Bar (RZB Style Light Re-Themed) */}
                  <div className="flex border-b border-gray-200 bg-gray-50 px-8 text-xs font-bold tracking-widest font-sans">
                    <button
                      onClick={() => setActiveModalTab('overview')}
                      className={`py-4 px-6 border-b-2 transition-all cursor-pointer flex items-center gap-2 ${activeModalTab === 'overview'
                        ? 'border-[#005288] text-[#005288]'
                        : 'border-transparent text-gray-400 hover:text-gray-600'
                        }`}
                    >
                      <FontAwesomeIcon icon={faInfoCircle} />
                      Overview
                    </button>
                    <button
                      onClick={() => setActiveModalTab('technical')}
                      className={`py-4 px-6 border-b-2 transition-all cursor-pointer flex items-center gap-2 ${activeModalTab === 'technical'
                        ? 'border-[#005288] text-[#005288]'
                        : 'border-transparent text-gray-400 hover:text-gray-600'
                        }`}
                    >
                      <FontAwesomeIcon icon={faCogs} />
                      Technical Data
                    </button>
                    <button
                      onClick={() => setActiveModalTab('photometrics')}
                      className={`py-4 px-6 border-b-2 transition-all cursor-pointer flex items-center gap-2 ${activeModalTab === 'photometrics'
                        ? 'border-[#005288] text-[#005288]'
                        : 'border-transparent text-gray-400 hover:text-gray-600'
                        }`}
                    >
                      <FontAwesomeIcon icon={faDownload} />
                      Download
                    </button>
                  </div>

                  {/* Tab Contents Area */}
                  <div className="p-8 flex-grow">

                    {/* TAB 1: OVERVIEW */}
                    {activeModalTab === 'overview' && (
                      <div className="space-y-6 animate-fade-in">
                        {(() => {
                          const parent = typeof activeDrawerProduct.product === 'object' ? activeDrawerProduct.product : null;

                          // 1. Take images on the product level first (SKU or product model)
                          const productLevelImage = (isValidFile(activeDrawerProduct.images) ? activeDrawerProduct.images : null)
                            || (isValidFile(parent?.images) ? parent.images : null);

                          // 2. If no valid image on the product model, use the first valid image of the product family
                          const firstFamilyProductShot = (family.media || []).find((m: any) => {
                            if (!m || !isValidFile(m)) return false;
                            if (m.type === 'video') return false;
                            if (m.mimeType && typeof m.mimeType === 'string' && !m.mimeType.startsWith('image/')) return false;
                            return true;
                          }) || (family.media || []).find((m: any) => isValidFile(m)) || null;

                          const candidateImage = productLevelImage || firstFamilyProductShot;
                          const candidateUrl = candidateImage ? getImageUrl(candidateImage) : '';
                          const finalImageUrl = (candidateUrl && candidateUrl !== '/placeholder.png') ? candidateUrl : '';
                          const hasValidImage = Boolean(finalImageUrl);

                          return (
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                              <div className="md:col-span-5 flex flex-col space-y-4">
                                <div className="relative aspect-square w-full bg-gray-50 rounded-none overflow-hidden flex items-center justify-center">
                                  {hasValidImage ? (
                                    <Image
                                      src={finalImageUrl}
                                      alt={activeDrawerProduct.name || family.name}
                                      fill
                                      sizes="(max-width: 768px) 100vw, 400px"
                                      className="object-contain w-full h-full"
                                    />
                                  ) : (
                                    <FontAwesomeIcon icon={faLightbulb} className="text-gray-300 text-4xl" />
                                  )}
                                </div>
                                {/* Line Drawing / Dimensional Outline Box (Hidden if no file uploaded) */}
                                {(() => {
                                  // Line drawing: product level first, if no files on product level use family level
                                  const productLineDrawing = (isValidFile(activeDrawerProduct.lineDrawing) ? activeDrawerProduct.lineDrawing : null)
                                    || (isValidFile(parent?.lineDrawing) ? parent.lineDrawing : null);
                                  const rawLineDrawing = productLineDrawing || family?.lineDrawing;
                                  const lineDrawingFile = isValidFile(rawLineDrawing) ? rawLineDrawing : null;
                                  if (!lineDrawingFile) return null;

                                  return (
                                    <div className="bg-gray-50 border border-gray-200 p-3 flex flex-col items-center justify-center shadow-sm relative group overflow-hidden">
                                      <div className="w-full flex items-center justify-between border-b border-gray-200/80 pb-1.5 mb-2">
                                        <span className="text-[9px] font-bold tracking-widest text-[#005288] font-sans">
                                          Dimensional Line Drawing
                                        </span>
                                        <span className="text-[8px] font-mono text-gray-400">
                                          CAD Outline
                                        </span>
                                      </div>

                                      <div className="relative aspect-[4/3] w-full bg-white flex items-center justify-center p-2 overflow-hidden">
                                        <img
                                          src={getImageUrl(lineDrawingFile)}
                                          alt="Line Drawing"
                                          className="max-h-full max-w-full object-contain"
                                        />
                                      </div>

                                      <div className="w-full flex items-center justify-between mt-2 text-[8px] font-mono text-gray-400">
                                        <span>{lineDrawingFile.filename || 'Uploaded File'}</span>
                                        <button
                                          onClick={() => handleDownloadFile(lineDrawingFile, 'Line Drawing')}
                                          className="inline-flex items-center gap-1 font-bold text-[#005288] hover:underline cursor-pointer"
                                        >
                                          <FontAwesomeIcon icon={faDownload} className="text-[8px]" />
                                          <span>Download</span>
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })()}
                              </div>

                              <div className="md:col-span-7 space-y-4">
                                <h4 className="text-xs font-bold tracking-widest text-[#005288] pb-2 border-b border-gray-200 font-sans">
                                  Key Specifications
                                </h4>
                                {(() => {
                                  const sku = activeDrawerProduct;
                                  const cleanUnit = (val: string, unitRe: RegExp) => val.replace(unitRe, '').trim();
                                  const rawPower = getSkuSpec(sku, ['on_mode_power_w', 'power', 'System power', 'wattage'], '');
                                  const rawFlux = getSkuSpec(sku, ['total_luminous_flux_lm', 'useful_luminous_flux_lm', 'luminousFlux', 'Luminous flux', 'flux', 'lumens'], '');
                                  const rawCct = getSkuSpec(sku, ['correlated_colour_temperature', 'cct_k', 'colourTemperature', 'Color Temperature', 'CCT', 'colour_temperature'], '');
                                  const parsedCcts = rawCct ? parseCcts(rawCct) : [];
                                  const formattedCct = parsedCcts.length > 0 ? parsedCcts.join(' / ') : rawCct;

                                  let formattedEfficacy = getSkuSpec(sku, ['total_mains_efficacy_lmw', 'efficacy', 'luminous_efficacy'], '');
                                  if (!formattedEfficacy && rawFlux && rawPower) {
                                    const fluxParts = rawFlux.split(/[\/+]/).map(s => s.trim()).filter(Boolean);
                                    const powerParts = rawPower.split(/[\/+]/).map(s => s.trim()).filter(Boolean);
                                    const efficacies = fluxParts.map((f, idx) => {
                                      const p = powerParts[idx] || powerParts[0];
                                      const numF = parseInt(f);
                                      const numP = parseFloat(p);
                                      return (!isNaN(numF) && !isNaN(numP) && numP > 0) ? Math.round(numF / numP) : null;
                                    }).filter((v): v is number => v !== null);
                                    if (efficacies.length > 1) {
                                      const uniqueEff = Array.from(new Set(efficacies));
                                      formattedEfficacy = uniqueEff.length === 1 ? `${uniqueEff[0]}` : efficacies.join('/');
                                    } else if (efficacies.length === 1) {
                                      formattedEfficacy = `${efficacies[0]}`;
                                    }
                                  }
                                  if (formattedEfficacy) {
                                    formattedEfficacy = roundEfficacyToWholeNumber(
                                      formattedEfficacy.replace(/\s*(?:lm\/w|lmw)\b/gi, '').trim()
                                    );
                                  }

                                  const rawThd = getRawSkuSpec(sku, ['thd']);
                                  const specDefs: Array<{ key: string; label: string; value: string }> = [
                                    { key: 'colour', label: 'Finish / Colour', value: getSkuSpec(sku, ['fitting_colour', 'colour', 'color', 'luminaires_color'], '') },
                                    { key: 'wattage', label: 'Power (W)', value: rawPower },
                                    { key: 'luminousFlux', label: 'Luminous Flux (lm)', value: rawFlux },
                                    { key: 'usefulLuminousFlux', label: 'Useful Luminous Flux (lm)', value: getSkuSpec(sku, ['useful_luminous_flux_90_cone', 'useful_luminous_flux_120_cone'], '') },
                                    { key: 'colourTemperature', label: 'CCT (K)', value: formattedCct },
                                    { key: 'cri', label: 'CRI (Ra)', value: getSkuSpec(sku, ['ra', 'cri', 'CRI', 'Colour rendering index'], '') },
                                    { key: 'efficacy', label: 'Efficacy (lm/W)', value: formattedEfficacy },
                                    { key: 'beamAngle', label: 'Beam Angle (°)', value: formatBeamAngle(getSkuSpec(sku, ['beam_angle', 'beamAngle', 'beam_angle_deg'], '')) },
                                    { key: 'ip', label: 'IP', value: formatIpRating(getSkuSpec(sku, ['ip', 'ipRating', 'IP rating', 'IP Rating', 'ip_rating'], '')) },
                                    { key: 'ik', label: 'IK Rating', value: getSkuSpec(sku, ['ik', 'ikRating', 'ik_rating'], '') },
                                    { key: 'length', label: 'Length (mm)', value: cleanUnit(getSkuSpec(sku, ['length_mm', 'length'], ''), /\s*\(?mm\)?\b/gi) },
                                    { key: 'width', label: 'Width (mm)', value: cleanUnit(getSkuSpec(sku, ['width_mm', 'width', 'width_w', 'light_source_outer_dimensions_width_mm'], ''), /\s*\(?mm\)?\b/gi) },
                                    { key: 'height', label: 'Height (mm)', value: cleanUnit(getSkuSpec(sku, ['height_mm', 'height', 'height_h', 'depth_mm', 'depth_d', 'light_source_outer_dimensions_high_mm'], ''), /\s*\(?mm\)?\b/gi) },
                                    { key: 'diameter', label: 'Diameter (mm)', value: cleanUnit(getSkuSpec(sku, ['diameter_mm', 'diameter'], ''), /\s*\(?mm\)?\b/gi) },
                                    { key: 'dimensions', label: 'Dimensions (mm)', value: cleanUnit(getSkuSpec(sku, ['dimensions', 'dimension_mm'], ''), /\s*\(?mm\)?\b/gi) },
                                    { key: 'recessedCutOut', label: 'Cut-out (mm)', value: cleanUnit(getSkuSpec(sku, ['recessed_cut_out_mm', 'recessed_cut_out', 'cut_out_mm'], ''), /\s*mm\b/gi) },
                                    { key: 'weight', label: 'Weight (g)', value: cleanUnit(getSkuSpec(sku, ['net_weight_g', 'weight'], ''), /\s*g\b/gi) },
                                    { key: 'connector', label: 'Control Gear', value: getSkuSpec(sku, ['control_gear', 'driver_type', 'driver_model', 'dimming_type', 'type_terminal block', 'controlGear', 'connector'], '') },
                                    { key: 'lampBase', label: 'Lamp Base', value: getSkuSpec(sku, ['cap_type', 'lamp_holder_type', 'lamp_source', 'lampBase'], '') },
                                    { key: 'voltage', label: 'Voltage (V)', value: getSkuSpec(sku, ['rated_voltage_v', 'voltage', 'Voltage'], '') },
                                    { key: 'inrushCurrent', label: 'Inrush Current (A)', value: getRawSkuSpec(sku, ['inrush_current_a', 'inrushCurrent']) },
                                    { key: 'inrushDuration', label: 'Inrush Duration (µs)', value: getRawSkuSpec(sku, ['inrush_current_duration_uS', 'inrushDuration']) },
                                    { key: 'maxNoOfLuminaire', label: 'Max. Luminaires on MCB', value: getRawSkuSpec(sku, ['max_no_lum', 'maxNoOfLuminaire']) },
                                    { key: 'mcbB10', label: 'MCB B10', value: getRawSkuSpec(sku, ['mcb_b10', 'mcbB10']) },
                                    { key: 'mcbB16', label: 'MCB B16', value: getRawSkuSpec(sku, ['mcb_b16', 'mcbB16']) },
                                    { key: 'mcbC10', label: 'MCB C10', value: getRawSkuSpec(sku, ['mcb_c10', 'mcbC10']) },
                                    { key: 'mcbC16', label: 'MCB C16', value: getRawSkuSpec(sku, ['mcb_c16', 'mcbC16']) },
                                    { key: 'thd', label: 'THD (%)', value: rawThd ? cleanUnit(rawThd, /\s*%/g) : '' },
                                  ];

                                  const specMap = new Map(specDefs.map((item) => [item.key, item]));
                                  const keySpecs = activeParams
                                    .map((key) => specMap.get(key))
                                    .filter((item): item is { key: string; label: string; value: string } => {
                                      if (!item) return false;
                                      const trimmed = String(item.value || '').trim();
                                      return Boolean(trimmed && trimmed !== '—' && trimmed !== '-' && trimmed !== '/');
                                    });

                                  if (keySpecs.length === 0) {
                                    return (
                                      <p className="text-sm text-gray-500 font-light">
                                        No specifications available.
                                      </p>
                                    );
                                  }

                                  return (
                                    <div className="divide-y divide-gray-200/70 border border-gray-200 bg-white">
                                      {keySpecs.map((spec) => (
                                        <div
                                          key={spec.key}
                                          className="flex items-center justify-between gap-4 px-3.5 py-2.5"
                                        >
                                          <span className="text-xs text-gray-500 font-medium">
                                            {spec.label}
                                          </span>
                                          <span className="text-sm text-gray-900 font-semibold text-right">
                                            {spec.value}
                                          </span>
                                        </div>
                                      ))}
                                    </div>
                                  );
                                })()}

                                {/* SKU / Product Feature Symbols */}
                                {(() => {
                                  const seenSymIds = new Set<string>();
                                  const drawerSymbols = getSymbolsForProduct(activeDrawerProduct).filter((s) => {
                                    const key = String(s.id || s.name);
                                    if (seenSymIds.has(key)) return false;
                                    seenSymIds.add(key);
                                    return true;
                                  });
                                  if (drawerSymbols.length === 0) return null;
                                  return (
                                    <div className="pt-4 border-t border-gray-200 space-y-2">
                                      <h4 className="text-[10px] font-bold tracking-widest text-[#005288] font-sans">
                                        Certifications & Features
                                      </h4>
                                      <div className="flex flex-wrap gap-3 items-center">
                                        {drawerSymbols.map((symbol) => {
                                          const iconUrl = symbol.icon ? getImageUrl(symbol.icon) : '';
                                          const hasValidIcon = !failedImageIds[symbol.id] && iconUrl && iconUrl !== '/placeholder.png';
                                          if (hasValidIcon) {
                                            return (
                                              <div
                                                key={symbol.id}
                                                className="relative h-10 w-10 md:h-11 md:w-11 flex items-center justify-center transition-transform hover:scale-105"
                                                title={symbol.name}
                                              >
                                                <Image
                                                  src={iconUrl}
                                                  alt={symbol.name}
                                                  fill
                                                  className="object-contain"
                                                  unoptimized
                                                  onError={() => setFailedImageIds(prev => ({ ...prev, [symbol.id]: true }))}
                                                />
                                              </div>
                                            );
                                          }
                                          return (
                                            <span
                                              key={symbol.id}
                                              className={`px-3 py-1 text-xs font-mono tracking-wider ${symbol.isHighlighted
                                                ? 'text-[#005288] bg-[#005288]/10 font-bold'
                                                : 'bg-gray-100 text-gray-700 font-medium'
                                                }`}
                                              title={symbol.name}
                                            >
                                              {symbol.name}
                                            </span>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  );
                                })()}
                              </div>
                            </div>
                          );
                        })()}

                      </div>
                    )}

                    {/* TAB 2: TECHNICAL DATA (Detailed parameters) */}
                    {activeModalTab === 'technical' && (
                      <div className="space-y-6 animate-fade-in font-mono text-[11px] text-gray-700">
                        {(() => {
                          const parent = typeof activeDrawerProduct.product === 'object' ? activeDrawerProduct.product : null;
                          const formattedActiveName = formatMmCode(activeDrawerProduct.name);
                          const isMmCode = /^MM\d+/i.test(formattedActiveName);
                          const mmCode = isMmCode ? formattedActiveName : (activeDrawerProduct.isFallbackProduct ? '—' : formatMmCode(activeDrawerProduct.mmCode));
                          const modelNo = getSkuSpec(activeDrawerProduct, ['customer_model_no_new', 'model_number', 'yk_model_no', 'modelNo'], parent?.name || activeDrawerProduct.modelNumber || (!isMmCode ? activeDrawerProduct.name : '—'));
                          const rawPower = getSkuSpec(activeDrawerProduct, ['power', 'wattage', 'on_mode_power_w', 'light_source_on_mode_power_w'], '—');
                          const rawCurrent = getSkuSpec(activeDrawerProduct, ['input_current_ma', 'input_current', 'light_source_input_current_ma'], '—');
                          const formattedCurrent = formatCurrent(rawCurrent, rawPower);

                          const rawCct = getSkuSpec(activeDrawerProduct, ['correlated_colour_temperature', 'cct_k', 'colourTemperature', 'Color Temperature', 'CCT', 'colour_temperature'], '—');
                          const formattedCct = formatCctDisplay(rawCct);

                          const rawFlux = getSkuSpec(activeDrawerProduct, ['total_luminous_flux_lm', 'total_luminous_flux', 'useful_luminous_flux_lm', 'useful_luminous_flux', 'flux', 'lumens', 'light_source_useful_luminous_flux_lm'], '—');
                          const formattedFlux = formatMultiCondition(rawFlux);

                          const rawEfficacy = getSkuSpec(activeDrawerProduct, ['total_mains_efficacy_lmw', 'efficacy', 'luminous_efficacy'], '');
                          let efficacyVal = rawEfficacy;
                          if (!efficacyVal || efficacyVal === '—') {
                            const numFlux = parseInt(rawFlux);
                            const numPower = parseFloat(rawPower);
                            if (!isNaN(numFlux) && !isNaN(numPower) && numPower > 0) {
                              efficacyVal = `${Math.round(numFlux / numPower)}`;
                            } else {
                              efficacyVal = '—';
                            }
                          } else {
                            efficacyVal = efficacyVal.replace(/\s*(?:lm\/w|lmw)\b/gi, '').trim();
                            efficacyVal = roundEfficacyToWholeNumber(efficacyVal);
                            efficacyVal = formatMultiCondition(efficacyVal);
                          }

                          const diamVal = getSkuSpec(activeDrawerProduct, ['diameter_mm', 'diameter', 'diameter_d'], '—');
                          const widthVal = getSkuSpec(activeDrawerProduct, ['width_mm', 'width', 'width_w'], '—');
                          const heightVal = getSkuSpec(activeDrawerProduct, ['height_mm', 'height', 'height_h', 'depth_mm'], '—');
                          const lengthVal = getSkuSpec(activeDrawerProduct, ['length_mm', 'length', 'length_l'], '—');
                          const depthVal = getSkuSpec(activeDrawerProduct, ['depth_d'], '—');
                          const cutOutVal = getSkuSpec(activeDrawerProduct, ['recessed_cut_out_mm', 'recessed_cut_out', 'cut_out_mm'], '—');

                          const dimensionRows = [
                            ...(diamVal !== '—' ? [{ label: 'Diameter (mm)', value: diamVal }] : []),
                            ...(lengthVal !== '—' ? [{ label: 'Length (mm)', value: lengthVal }] : []),
                            ...(widthVal !== '—' ? [{ label: 'Width (mm)', value: widthVal }] : []),
                            ...(depthVal !== '—' ? [{ label: 'Depth (mm)', value: depthVal }] : []),
                            ...(heightVal !== '—' ? [{ label: 'Height (mm)', value: heightVal }] : []),
                            ...(cutOutVal !== '—' ? [{ label: 'Cut-out (mm)', value: cutOutVal }] : [])
                          ];
                          if (dimensionRows.length === 0) {
                            dimensionRows.push(
                              { label: 'Diameter (mm)', value: diamVal },
                              { label: 'Width (mm)', value: widthVal },
                              { label: 'Height (mm)', value: heightVal }
                            );
                          }

                          const drawerSymbols = getSymbolsForProduct(activeDrawerProduct);
                          const ipRatingVal = formatIpRating(getSkuSpec(activeDrawerProduct, ['ip', 'ipRating', 'IP rating', 'IP Rating', 'ip_rating'], '—'));
                          const ikRatingVal = getSkuSpec(activeDrawerProduct, ['ik', 'ikRating', 'ik_rating'], '—');
                          const startingTimeVal = getSkuSpec(activeDrawerProduct, ['starting_time_sec', 'starting_time', 'start_time'], '—');
                          const warmUpTimeVal = getSkuSpec(activeDrawerProduct, ['warm_up_time_sec', 'warm_up_time', 'warmup_time', 'warm_up_time_60_of_full_light', 'warm_up_time_up_to_60_of_the_full_light_output_sec'], '—');
                          const applicationVal = getSkuSpec(activeDrawerProduct, ['application', 'applications', 'intended_use'], '—');

                          return (
                            <>
                              {/* Table 1: Electrical Data */}
                              <div className="space-y-2">
                                <h4 className="text-[10px] font-bold tracking-widest text-[#005288] pb-1 border-b border-gray-200 font-sans">
                                  Electrical Data
                                </h4>
                                <div className="border border-gray-250 overflow-hidden shadow-sm">
                                  <table className="w-full text-left border-collapse">
                                    <tbody className="divide-y divide-gray-150 bg-white">
                                      {[
                                        { label: 'Voltage (V)', value: getSkuSpec(activeDrawerProduct, ['rated_voltage_v', 'light_source_rated_voltage_v', 'voltage', 'Input Voltage'], '—') },
                                        { label: 'Frequency (Hz)', value: getSkuSpec(activeDrawerProduct, ['frequency_hz', 'frequency', 'mains_frequency_hz'], '—') },
                                        { label: 'Current (mA)', value: formattedCurrent },
                                        { label: 'Power Factor (λ)', value: getSkuSpec(activeDrawerProduct, ['power_factor', 'displacement_factor_cos_1', 'displacement_factor'], '—') },
                                        ...(startingTimeVal && startingTimeVal !== '—' ? [{ label: 'Starting Time (sec)', value: startingTimeVal }] : []),
                                        ...(warmUpTimeVal && warmUpTimeVal !== '—' ? [{ label: 'Warm-up Time Up to 60% of the Full Light Output (sec)', value: warmUpTimeVal }] : [])
                                      ].map((row, index) => (
                                        <tr key={index} className={index % 2 === 0 ? 'bg-gray-50/50' : 'bg-white'}>
                                          <td className="py-2 px-4 font-bold text-gray-500 w-1/2">{row.label}</td>
                                          <td className="py-2 px-4 text-gray-900 font-medium">{row.value}</td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>

                              {/* Table 2: Product Data */}
                              <div className="space-y-2">
                                <h4 className="text-[10px] font-bold tracking-widest text-[#005288] pb-1 border-b border-gray-200 font-sans">
                                  Product Data
                                </h4>
                                <div className="border border-gray-250 overflow-hidden shadow-sm">
                                  <table className="w-full text-left border-collapse">
                                    <tbody className="divide-y divide-gray-150 bg-white">
                                      {[
                                        { label: 'Model No.', value: modelNo },
                                        { label: 'MM Code', value: mmCode },
                                        { label: 'Product Wattage (W)', value: rawPower },
                                        { label: 'Lamp Base / Light Source', value: getSkuSpec(activeDrawerProduct, ['cap_type', 'cap_base', 'lamp_holder_type', 'lamp_source', 'lampBase', 'lamp_base', 'luminaire_category', 'base'], '—') },
                                        { label: 'Equivalent Wattage (W)', value: getSkuSpec(activeDrawerProduct, ['equivalent_power_w', 'equivalent_power', 'equivalent_wattage'], '—') },
                                        { label: 'Colour Temperature (K)', value: formattedCct },
                                        { label: 'Colour Render Index (Ra)', value: getSkuSpec(activeDrawerProduct, ['cri', 'CRI', 'ra', 'colour_rendering_index', 'color_rendering_index'], '—') },
                                        { label: 'Colour Consistency (SDCM)', value: getSkuSpec(activeDrawerProduct, ['colour_consistency', 'color_consistency', 'sdcm'], '—') },
                                        { label: 'Beam Angle (°)', value: formatBeamAngle(getSkuSpec(activeDrawerProduct, ['beam_angle', 'beamAngle', 'beam_angle_deg', 'illumination_angle'], '—')) },
                                        ...(ipRatingVal && ipRatingVal !== '—' ? [{ label: 'IP Rating', value: ipRatingVal }] : []),
                                        ...(ikRatingVal && ikRatingVal !== '—' ? [{ label: 'IK Rating', value: ikRatingVal }] : []),
                                        { label: 'Control Gear', value: getSkuSpec(activeDrawerProduct, ['control_gear', 'driver_type', 'driver_model', 'dimming_type', 'type_terminal block', 'controlGear', 'connector'], '—') },
                                        { label: 'Dimmable', value: getSkuSpec(activeDrawerProduct, ['dimmable', 'light_source_dimmable'], '—') },
                                        { label: 'Operating Temperature (°C)', value: formatOperatingTemp(getSkuSpec(activeDrawerProduct, ['operating_temperature', 'working_temperature', 'ambient_temperature', 'operating_temp', 'temperature_of_ambient', 'ta'], '—')) },
                                        { label: 'Switching Cycles (times)', value: formatSwitchingCycles(getSkuSpec(activeDrawerProduct, ['switching_cycles', 'switching_Cycles', 'number_of_switching_cycles'], '')) },
                                        { label: 'Weight (g)', value: getSkuSpec(activeDrawerProduct, ['net_weight_g', 'net_weight', 'weight'], '—').replace(/\s*g\b/gi, '').trim() },
                                        ...(applicationVal && applicationVal !== '—' ? [{ label: 'Application', value: applicationVal }] : [])
                                      ].map((row, index) => (
                                        <tr key={index} className={index % 2 === 0 ? 'bg-gray-50/50' : 'bg-white'}>
                                          <td className="py-2 px-4 font-bold text-gray-500 w-1/2">{row.label}</td>
                                          <td className="py-2 px-4 text-gray-900 font-medium">{row.value}</td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>

                              {/* Symbols & Certifications */}
                              {drawerSymbols && drawerSymbols.length > 0 && (
                                <div className="space-y-2">
                                  <h4 className="text-[10px] font-bold tracking-widest text-[#005288] pb-1 border-b border-gray-200 font-sans">
                                    Features & Certifications
                                  </h4>
                                  <div className="py-2 flex flex-wrap items-center gap-3">
                                    {drawerSymbols.map(symbol => {
                                      const iconUrl = symbol.icon ? getImageUrl(symbol.icon) : '';
                                      const hasValidIcon = !failedImageIds[symbol.id] && iconUrl && iconUrl !== '/placeholder.png';
                                      if (hasValidIcon) {
                                        return (
                                          <div key={symbol.id} className="relative h-9 w-9 md:h-10 md:w-10 flex items-center justify-center transition-transform hover:scale-105" title={symbol.name}>
                                            <Image src={iconUrl} alt={symbol.name} fill className="object-contain" unoptimized onError={() => setFailedImageIds(prev => ({ ...prev, [symbol.id]: true }))} />
                                          </div>
                                        );
                                      }
                                      return (
                                        <span key={symbol.id} className={`px-2.5 py-1 text-xs font-mono tracking-wider ${symbol.isHighlighted ? 'text-[#005288] bg-[#005288]/10 font-bold' : 'bg-gray-100 text-gray-700 font-medium'}`} title={symbol.name}>
                                          {symbol.name}
                                        </span>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}

                              {/* Table 3: Performance Data */}
                              <div className="space-y-2">
                                <h4 className="text-[10px] font-bold tracking-widest text-[#005288] pb-1 border-b border-gray-200 font-sans">
                                  Performance Data
                                </h4>
                                <div className="border border-gray-250 overflow-hidden shadow-sm">
                                  <table className="w-full text-left border-collapse">
                                    <tbody className="divide-y divide-gray-150 bg-white">
                                      {(() => {
                                        const usefulConeFlux = getSkuSpec(
                                          activeDrawerProduct,
                                          ['useful_luminous_flux_90_cone', 'useful_luminous_flux_120_cone'],
                                          '—'
                                        );
                                        const peakIntensity = getSkuSpec(
                                          activeDrawerProduct,
                                          ['peak_luminous_intensity', 'max_luminous_intensity', 'luminous_intensity'],
                                          '—'
                                        );
                                        return [
                                          { label: 'Total Luminous Flux (lm)', value: formattedFlux },
                                          ...(usefulConeFlux && usefulConeFlux !== '—'
                                            ? [{ label: 'Useful Luminous Flux (lm)', value: formatMultiCondition(usefulConeFlux) }]
                                            : []),
                                          ...(peakIntensity && peakIntensity !== '—'
                                            ? [{ label: 'Max. Luminous Intensity (cd)', value: formatMultiCondition(peakIntensity) }]
                                            : []),
                                          { label: 'Luminous Efficacy (lm/W)', value: efficacyVal },
                                          { label: 'Rated Life (hrs)', value: getRatedLife(activeDrawerProduct) }
                                        ];
                                      })().map((row, index) => (
                                        <tr key={index} className={index % 2 === 0 ? 'bg-gray-50/50' : 'bg-white'}>
                                          <td className="py-2 px-4 font-bold text-gray-500 w-1/2">{row.label}</td>
                                          <td className="py-2 px-4 text-gray-900 font-medium">{row.value}</td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>

                              {/* Table 4: Product Dimensions */}
                              <div className="space-y-2">
                                <h4 className="text-[10px] font-bold tracking-widest text-[#005288] pb-1 border-b border-gray-200 font-sans">
                                  Product Dimensions
                                </h4>
                                <div className="border border-gray-250 overflow-hidden shadow-sm">
                                  <table className="w-full text-left border-collapse">
                                    <tbody className="divide-y divide-gray-150 bg-white">
                                      {dimensionRows.map((row, index) => (
                                        <tr key={index} className={index % 2 === 0 ? 'bg-gray-50/50' : 'bg-white'}>
                                          <td className="py-2 px-4 font-bold text-gray-500 w-1/2">{row.label}</td>
                                          <td className="py-2 px-4 text-gray-900 font-medium">{row.value}</td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    )}

                    {/* TAB 3: PHOTOMETRICS (Vector light curves & CADs) */}
                    {activeModalTab === 'photometrics' && (
                      <div className="space-y-8 animate-fade-in">

                        {/* Section 1 & Section 2: Photometrics, CAD, and Technical Documents */}
                        {(() => {
                          const parent = typeof activeDrawerProduct.product === 'object' ? activeDrawerProduct.product : null;

                          // Collect unique media files across SKU -> Parent Product -> Family fallback chain
                          const collectUniqueFiles = (
                            sources: any[],
                            arrayKeys: string[],
                            singleKeys: string[]
                          ): any[] => {
                            const collected: any[] = [];
                            for (const source of sources) {
                              if (!source) continue;
                              for (const key of arrayKeys) {
                                const arr = source[key];
                                if (Array.isArray(arr)) {
                                  arr.forEach((item: any) => {
                                    if (isValidFile(item)) collected.push(item);
                                  });
                                }
                              }
                              for (const key of singleKeys) {
                                const val = source[key];
                                if (isValidFile(val)) collected.push(val);
                              }
                              if (collected.length > 0) break;
                            }
                            const seenKeys = new Set<string>();
                            return collected.filter((f) => {
                              const key = f?.id || f?.url || f?.filename || (typeof f === 'string' ? f : '');
                              if (!key || seenKeys.has(key)) return false;
                              seenKeys.add(key);
                              return true;
                            });
                          };

                          const getDiagramTag = (file: any, fallbackTag: string): string => {
                            const descText = typeof file?.description === 'string' ? file.description.trim() : '';
                            if (descText) return descText;
                            const combined = `${file?.filename || ''} ${file?.alt || ''}`;
                            const cctOrBeam = combined.match(/\b(2700K|3000K|3500K|4000K|5000K|5700K|6500K|\d{4}K|\d{1,3}(?:°|deg))\b/i);
                            return cctOrBeam ? cctOrBeam[1].toUpperCase() : fallbackTag;
                          };

                          const fallbackSources = [activeDrawerProduct, parent, family];

                          const spectrumFiles = collectUniqueFiles(
                            fallbackSources,
                            ['lightSpectrumGraphs', 'spectrumImages'],
                            ['lightSpectrumGraph', 'spectrumImage']
                          );
                          const polarFiles = collectUniqueFiles(
                            fallbackSources,
                            ['photometricPolarDiagrams'],
                            ['photometricPolarDiagram']
                          );
                          const beamFiles = collectUniqueFiles(
                            fallbackSources,
                            ['beamAngleDiagrams'],
                            ['beamAngleDiagram']
                          );

                          const hasAnyDiagram = Boolean(spectrumFiles.length > 0 || polarFiles.length > 0 || beamFiles.length > 0);

                          // CAD / Databases files: product level first, if none use family level
                          const productLdt = (isValidFile(activeDrawerProduct.photometryLdt) ? activeDrawerProduct.photometryLdt : null)
                            || (isValidFile((activeDrawerProduct as any)?.photometryLdtZip) ? (activeDrawerProduct as any)?.photometryLdtZip : null)
                            || (isValidFile(parent?.photometryLdt) ? parent.photometryLdt : null)
                            || (isValidFile((parent as any)?.photometryLdtZip) ? (parent as any)?.photometryLdtZip : null);
                          const rawLdt = productLdt || family?.photometryLdt || (family as any)?.photometryLdtZip;
                          const ldtFile = isValidFile(rawLdt) ? rawLdt : null;

                          const iesFiles = collectUniqueFiles(
                            fallbackSources,
                            ['photometryIesFiles'],
                            ['photometryIes', 'photometryIesZip']
                          );

                          const productLineDrawing = (isValidFile(activeDrawerProduct.lineDrawing) ? activeDrawerProduct.lineDrawing : null)
                            || (isValidFile(parent?.lineDrawing) ? parent.lineDrawing : null);
                          const rawLineDrawing = productLineDrawing || family?.lineDrawing;
                          const lineDrawingFile = isValidFile(rawLineDrawing) ? rawLineDrawing : null;

                          const hasCadFiles = Boolean(lineDrawingFile || ldtFile || iesFiles.length > 0);

                          const famObj = family || (parent && typeof parent.families === 'object' ? parent.families : null);
                          const familyDi = famObj?.dismantleInstructionPdf || null;

                          // User Manual: Product level first, if none use family default manual
                          const productManual = (isValidFile(activeDrawerProduct.userManual) ? activeDrawerProduct.userManual : null)
                            || (isValidFile((activeDrawerProduct as any)?.userManualPdf) ? (activeDrawerProduct as any)?.userManualPdf : null)
                            || (isValidFile(parent?.userManual) ? parent.userManual : null)
                            || (isValidFile((parent as any)?.userManualPdf) ? (parent as any)?.userManualPdf : null);
                          const rawUserManual = productManual
                            || famObj?.userManual
                            || (famObj as any)?.userManualPdf
                            || family?.userManual
                            || (family as any)?.userManualPdf;
                          const userManualFile = isValidFile(rawUserManual) ? rawUserManual : null;
                          const isFamilyDefaultManual = !Boolean(productManual) && Boolean(userManualFile);

                          const specs = (activeDrawerProduct.specifications || parent?.specifications || {}) as Record<string, any>;

                          const isValidDriverModel = (val: any) => {
                            if (val === null || val === undefined) return false;
                            const str = String(val).trim().toLowerCase();
                            if (!str) return false;
                            return !(str === 'undefined' || str === 'null' || str === 'n/a' || str === 'n.a.' || str === 'na' || str === 'none' || str === '-' || str === '—');
                          };

                          const hasDriverModel = isValidDriverModel(specs.driver_model) || isValidDriverModel(specs.scg_driver_model_no);
                          const showControlGearDoc = hasDriverModel || Boolean(activeDrawerProduct.techDocControlGear || parent?.techDocControlGear);
                          const hasContainingProductSpecs = isValidDriverModel(specs.customer_model_no_new) || isValidDriverModel(specs.model_identifier) || isValidDriverModel(specs.replacable_light_source) || isValidDriverModel(specs.replaceble_control_gear);
                          const showContainingProductDoc = hasContainingProductSpecs || Boolean(activeDrawerProduct.techDocContainingProduct || parent?.techDocContainingProduct) || Boolean(familyDi);
                          const techDocLightSourceFile = activeDrawerProduct.techDocLightSource || parent?.techDocLightSource;
                          const showLightSourceDoc = Boolean(techDocLightSourceFile) || Boolean(familyDi) || isValidDriverModel(specs.model_identifier) || Boolean(parent);
                          const showUserManualDoc = Boolean(userManualFile);

                          const hasTechDocs = Boolean(showControlGearDoc || showContainingProductDoc || showLightSourceDoc || showUserManualDoc);

                          const parentId = activeDrawerProduct.isFallbackProduct || !activeDrawerProduct.product
                            ? activeDrawerProduct.id
                            : (typeof activeDrawerProduct.product === 'object' ? activeDrawerProduct.product.id : activeDrawerProduct.product);
                          const skuQuery = activeDrawerProduct.isFallbackProduct || !activeDrawerProduct.product
                            ? ''
                            : `?sku=${activeDrawerProduct.name}`;

                          // If no diagrams, no CAD/LDT/IES files, and no technical documents are available
                          if (!hasAnyDiagram && !hasCadFiles && !hasTechDocs) {
                            return (
                              <div className="py-16 text-center border border-dashed border-gray-200 rounded-lg bg-gray-50/50">
                                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3 text-gray-400">
                                  <FontAwesomeIcon icon={faInfoCircle} className="text-xl" />
                                </div>
                                <h5 className="text-xs font-bold tracking-wider text-gray-600 font-sans">
                                  No Photometrics or CAD Files Available
                                </h5>
                                <p className="text-[11px] text-gray-400 mt-1 max-w-sm mx-auto">
                                  Photometric diagrams, CAD line drawings, and data files have not been uploaded for this model.
                                </p>
                              </div>
                            );
                          }

                          const activeDiagramCount = spectrumFiles.length + polarFiles.length + beamFiles.length;

                          return (
                            <>
                              {/* Section 1: Photometric & Technical Diagrams Grid */}
                              {hasAnyDiagram && (
                                <div className="space-y-4">
                                  <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                                    <h4 className="text-xs font-bold tracking-widest text-[#005288] font-sans">
                                      Photometric & Technical Diagrams
                                    </h4>
                                    <span className="text-[10px] font-mono text-gray-400 tracking-wider">
                                      Optical Specs & Distribution
                                    </span>
                                  </div>

                                  <div className={`grid grid-cols-1 ${activeDiagramCount === 1
                                    ? 'max-w-md'
                                    : activeDiagramCount === 2
                                      ? 'md:grid-cols-2'
                                      : 'md:grid-cols-2 lg:grid-cols-3'
                                    } gap-4`}>

                                    {/* 1. Light Spectrum Graph(s) (Supports Multi-CCT) */}
                                    {spectrumFiles.map((specFile, specIdx) => {
                                      const filename = specFile.filename || '';
                                      const altText = specFile.alt || '';
                                      const descText = typeof specFile.description === 'string' ? specFile.description.trim() : '';
                                      const combinedText = (filename + ' ' + altText + ' ' + descText).toUpperCase();
                                      const cctMatch = combinedText.match(/\b(2700K|3000K|3500K|4000K|5000K|5700K|6500K|\d{4}K)\b/);
                                      const cctTag = descText || (cctMatch ? cctMatch[1] : 'SPD');

                                      return (
                                        <div key={specFile.id || `spectrum-${specIdx}-${filename}`} className="border border-gray-200 bg-white p-4 flex flex-col justify-between shadow-sm hover:border-[#005288]/40 transition-all group">
                                          <div>
                                            <div className="flex items-center justify-between gap-2 mb-2">
                                              <span className="text-[10px] font-bold tracking-wider text-gray-800 font-sans">
                                                Light Spectrum Graph
                                              </span>
                                              <span className="text-[8px] font-mono bg-blue-50 text-[#005288] px-1.5 py-0.5 rounded border border-blue-100 font-bold whitespace-nowrap shrink-0">
                                                {cctTag}
                                              </span>
                                            </div>
                                            <p className="text-[9px] text-gray-400 font-mono mb-3">Visible Wavelength Spectrum (380 - 780nm)</p>

                                            <div className="relative aspect-[4/3] w-full bg-gray-50/80 flex items-center justify-center p-2 overflow-hidden">
                                              <img
                                                src={getImageUrl(specFile)}
                                                alt={`Light Spectrum Graph ${cctTag}`}
                                                className="max-h-full max-w-full object-contain"
                                              />
                                            </div>
                                          </div>

                                          <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between">
                                            <span className="text-[8px] font-mono text-gray-400 truncate max-w-[160px]" title={specFile.filename || ''}>
                                              {specFile.filename || 'Uploaded File'}
                                            </span>
                                            <button
                                              onClick={() => handleDownloadFile(specFile, `Light Spectrum Graph ${cctTag}`)}
                                              className="inline-flex items-center gap-1 text-[10px] font-bold text-[#005288] hover:underline cursor-pointer"
                                            >
                                              <FontAwesomeIcon icon={faDownload} className="text-[9px]" />
                                              <span>Download</span>
                                            </button>
                                          </div>
                                        </div>
                                      );
                                    })}

                                    {/* 2. Photometric Polar Diagram(s) */}
                                    {polarFiles.map((polarFile, polarIdx) => {
                                      const polarTag = getDiagramTag(polarFile, 'POLAR');
                                      return (
                                        <div key={polarFile.id || `polar-${polarIdx}-${polarFile.filename || ''}`} className="border border-gray-200 bg-white p-4 flex flex-col justify-between shadow-sm hover:border-[#005288]/40 transition-all group">
                                          <div>
                                            <div className="flex items-center justify-between gap-2 mb-2">
                                              <span className="text-[10px] font-bold tracking-wider text-gray-800 font-sans">
                                                Photometric Polar Diagram
                                              </span>
                                              <span className="text-[8px] font-mono bg-blue-50 text-[#005288] px-1.5 py-0.5 rounded border border-blue-100 font-bold whitespace-nowrap shrink-0">
                                                {polarTag}
                                              </span>
                                            </div>
                                            <p className="text-[9px] text-gray-400 font-mono mb-3">Luminous Intensity (cd/klm)</p>

                                            <div className="relative aspect-[4/3] w-full bg-gray-50/80 flex items-center justify-center p-2 overflow-hidden">
                                              <img
                                                src={getImageUrl(polarFile)}
                                                alt={`Photometric Polar Diagram ${polarTag}`}
                                                className="max-h-full max-w-full object-contain"
                                              />
                                            </div>
                                          </div>

                                          <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between">
                                            <span className="text-[8px] font-mono text-gray-400 truncate max-w-[160px]" title={polarFile.filename || ''}>
                                              {polarFile.filename || 'Uploaded File'}
                                            </span>
                                            <button
                                              onClick={() => handleDownloadFile(polarFile, `Photometric Polar Diagram ${polarTag}`)}
                                              className="inline-flex items-center gap-1 text-[10px] font-bold text-[#005288] hover:underline cursor-pointer"
                                            >
                                              <FontAwesomeIcon icon={faDownload} className="text-[9px]" />
                                              <span>Download</span>
                                            </button>
                                          </div>
                                        </div>
                                      );
                                    })}

                                    {/* 3. Beam Angle Diagram(s) */}
                                    {beamFiles.map((beamFile, beamIdx) => {
                                      const beamTag = getDiagramTag(beamFile, 'CONE');
                                      return (
                                        <div key={beamFile.id || `beam-${beamIdx}-${beamFile.filename || ''}`} className="border border-gray-200 bg-white p-4 flex flex-col justify-between shadow-sm hover:border-[#005288]/40 transition-all group">
                                          <div>
                                            <div className="flex items-center justify-between gap-2 mb-2">
                                              <span className="text-[10px] font-bold tracking-wider text-gray-800 font-sans">
                                                Beam Angle Diagram
                                              </span>
                                              <span className="text-[8px] font-mono bg-blue-50 text-[#005288] px-1.5 py-0.5 rounded border border-blue-100 font-bold whitespace-nowrap shrink-0">
                                                {beamTag}
                                              </span>
                                            </div>
                                            <p className="text-[9px] text-gray-400 font-mono mb-3">Illuminance Cone & Distance</p>

                                            <div className="relative aspect-[4/3] w-full bg-gray-50/80 flex items-center justify-center p-2 overflow-hidden">
                                              <img
                                                src={getImageUrl(beamFile)}
                                                alt={`Beam Angle Diagram ${beamTag}`}
                                                className="max-h-full max-w-full object-contain"
                                              />
                                            </div>
                                          </div>

                                          <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between">
                                            <span className="text-[8px] font-mono text-gray-400 truncate max-w-[160px]" title={beamFile.filename || ''}>
                                              {beamFile.filename || 'Uploaded File'}
                                            </span>
                                            <button
                                              onClick={() => handleDownloadFile(beamFile, `Beam Angle Diagram ${beamTag}`)}
                                              className="inline-flex items-center gap-1 text-[10px] font-bold text-[#005288] hover:underline cursor-pointer"
                                            >
                                              <FontAwesomeIcon icon={faDownload} className="text-[9px]" />
                                              <span>Download</span>
                                            </button>
                                          </div>
                                        </div>
                                      );
                                    })}

                                  </div>
                                </div>
                              )}

                              {/* Section 2: CAD & Architectural Databases + Technical Documents */}
                              {(hasCadFiles || hasTechDocs) && (
                                <div className={`grid grid-cols-1 ${hasCadFiles && hasTechDocs ? 'md:grid-cols-2' : ''} gap-8 ${hasAnyDiagram ? 'border-t border-gray-200 pt-6' : ''}`}>

                                  {/* CAD & Architectural Databases */}
                                  {hasCadFiles && (
                                    <div className="space-y-4">
                                      <h4 className="text-xs font-bold tracking-widest text-[#005288] pb-2 border-b border-gray-200 font-sans">
                                        CAD & Architectural Databases
                                      </h4>

                                      <div className="grid grid-cols-1 gap-2 text-xs">
                                        {lineDrawingFile && (
                                          <button
                                            onClick={() => handleDownloadFile(lineDrawingFile, 'Dimensional Line Drawing')}
                                            className="w-full flex justify-between items-center p-3 border border-gray-200 bg-white hover:border-[#005288] hover:text-[#005288] transition-all text-left font-mono cursor-pointer shadow-sm"
                                          >
                                            <span>DIMENSIONAL LINE DRAWING [CAD]</span>
                                            <FontAwesomeIcon icon={faDownload} />
                                          </button>
                                        )}
                                        {ldtFile && (
                                          <button
                                            onClick={() => handleDownloadFile(ldtFile, 'Dialux Photometric (LDT)')}
                                            className="w-full flex justify-between items-center p-3 border border-gray-200 bg-white hover:border-[#005288] hover:text-[#005288] transition-all text-left font-mono cursor-pointer shadow-sm"
                                          >
                                            <span>DIALUX PHOTOMETRIC [LDT]{((typeof ldtFile === 'object' && ldtFile?.filename?.toLowerCase().endsWith('.zip')) || (typeof ldtFile === 'string' && ldtFile.toLowerCase().endsWith('.zip'))) ? ' [.ZIP]' : ''}</span>
                                            <FontAwesomeIcon icon={faDownload} />
                                          </button>
                                        )}
                                        {iesFiles.map((iesFile, iesIdx) => {
                                          const isZip = (typeof iesFile === 'object' && iesFile?.filename?.toLowerCase().endsWith('.zip')) || (typeof iesFile === 'string' && iesFile.toLowerCase().endsWith('.zip'));
                                          const iesLabel = typeof iesFile === 'object' && iesFile
                                            ? (iesFile.description?.trim() || iesFile.alt?.trim() || iesFile.filename?.trim() || `File ${iesIdx + 1}`)
                                            : `File ${iesIdx + 1}`;
                                          return (
                                            <button
                                              key={iesFile?.id || `ies-${iesIdx}-${iesFile?.filename || ''}`}
                                              onClick={() => handleDownloadFile(iesFile, `IES Data Sheet Calculations (${iesLabel})`)}
                                              className="w-full flex justify-between items-center p-3 border border-gray-200 bg-white hover:border-[#005288] hover:text-[#005288] transition-all text-left font-mono cursor-pointer shadow-sm"
                                            >
                                              <span className="truncate pr-2">
                                                IES DATA SHEET CALCULATIONS [IES]{isZip ? ' [.ZIP]' : ''}
                                                {iesFiles.length > 1 ? ` — ${iesLabel}` : ''}
                                              </span>
                                              <FontAwesomeIcon icon={faDownload} className="shrink-0" />
                                            </button>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  )}

                                  {/* Technical Documents */}
                                  {hasTechDocs && (
                                    <div className="space-y-4">
                                      <h4 className="text-xs font-bold tracking-widest text-[#005288] pb-2 border-b border-gray-200 font-sans">
                                        Technical Documents
                                      </h4>
                                      <div className="grid grid-cols-1 gap-2 text-xs">
                                        {showUserManualDoc && (
                                          <button
                                            type="button"
                                            onClick={() => handleDownloadFile(userManualFile, `${activeDrawerProduct.name} User Manual`)}
                                            className="w-full flex justify-between items-center p-3 border border-gray-200 bg-white hover:border-[#005288] hover:text-[#005288] transition-all text-left font-mono cursor-pointer shadow-sm"
                                          >
                                            <span className="flex items-center gap-2">
                                              <FontAwesomeIcon icon={faFilePdf} className="text-[#005288]" />
                                              <span>USER MANUAL / INSTALLATION GUIDE</span>
                                              {isFamilyDefaultManual && (
                                                <span className="text-[10px] text-gray-500 font-sans normal-case bg-gray-100 px-1.5 py-0.5 rounded">
                                                  (Family Default)
                                                </span>
                                              )}
                                            </span>
                                            <FontAwesomeIcon icon={faDownload} />
                                          </button>
                                        )}
                                        {showLightSourceDoc && (
                                          <Link
                                            href={`/products/${parentId}/eprel-light-source${skuQuery}`}
                                            target="_blank"
                                            className="w-full flex justify-between items-center p-3 border border-gray-200 bg-white hover:border-[#005288] hover:text-[#005288] transition-all text-left font-mono cursor-pointer shadow-sm"
                                          >
                                            <span>TECHNICAL DOCUMENT - LIGHT SOURCE</span>
                                            <FontAwesomeIcon icon={faExternalLinkAlt} />
                                          </Link>
                                        )}
                                        {showControlGearDoc && (
                                          <Link
                                            href={`/products/${parentId}/control-gear${skuQuery}`}
                                            target="_blank"
                                            className="w-full flex justify-between items-center p-3 border border-gray-200 bg-white hover:border-[#005288] hover:text-[#005288] transition-all text-left font-mono cursor-pointer shadow-sm"
                                          >
                                            <span>TECHNICAL DOCUMENT - CONTROL GEAR</span>
                                            <FontAwesomeIcon icon={faExternalLinkAlt} />
                                          </Link>
                                        )}
                                        {showContainingProductDoc && (
                                          <Link
                                            href={`/products/${parentId}/containing-product${skuQuery}`}
                                            target="_blank"
                                            className="w-full flex justify-between items-center p-3 border border-gray-200 bg-white hover:border-[#005288] hover:text-[#005288] transition-all text-left font-mono cursor-pointer shadow-sm"
                                          >
                                            <span>TECHNICAL DOCUMENT - CONTAINING PRODUCT</span>
                                            <FontAwesomeIcon icon={faExternalLinkAlt} />
                                          </Link>
                                        )}
                                      </div>
                                    </div>
                                  )}

                                </div>
                              )}
                            </>
                          );
                        })()}

                      </div>
                    )}

                  </div>
                </div>

                {/* Persistent Footer Action Buttons inside Drawer (Light Re-Themed) */}
                <div className="h-20 border-t border-gray-200 px-8 bg-gray-50 flex items-center justify-end gap-4 relative z-20 shadow-[0_-4px_12px_-5px_rgba(0,0,0,0.05)]">
                  <div className="flex gap-3">
                    {(() => {
                      const parent = typeof activeDrawerProduct.product === 'object' ? activeDrawerProduct.product : null;
                      const parentId = activeDrawerProduct.isFallbackProduct || !activeDrawerProduct.product
                        ? activeDrawerProduct.id
                        : (typeof activeDrawerProduct.product === 'object' ? activeDrawerProduct.product.id : activeDrawerProduct.product);
                      const skuQuery = activeDrawerProduct.isFallbackProduct || !activeDrawerProduct.product
                        ? ''
                        : `?sku=${activeDrawerProduct.name}`;
                      const pdfLink = `/products/${parentId}/datasheet${skuQuery}`;
                      const pdfFile = activeDrawerProduct.datasheetPdf || parent?.datasheetPdf;

                      const famObj = family || (parent && typeof parent.families === 'object' ? parent.families : null);
                      const productManual = (isValidFile(activeDrawerProduct.userManual) ? activeDrawerProduct.userManual : null)
                        || (isValidFile((activeDrawerProduct as any)?.userManualPdf) ? (activeDrawerProduct as any)?.userManualPdf : null)
                        || (isValidFile(parent?.userManual) ? parent.userManual : null)
                        || (isValidFile((parent as any)?.userManualPdf) ? (parent as any)?.userManualPdf : null);
                      const rawUserManual = productManual
                        || famObj?.userManual
                        || (famObj as any)?.userManualPdf
                        || family?.userManual
                        || (family as any)?.userManualPdf;
                      const userManualFile = isValidFile(rawUserManual) ? rawUserManual : null;

                      return (
                        <>
                          {userManualFile && (
                            <button
                              onClick={() => handleDownloadFile(userManualFile, `${activeDrawerProduct.name} User Manual`)}
                              className="bg-white border border-gray-300 hover:border-gray-400 text-gray-700 text-xs font-bold tracking-widest px-4 py-2.5 rounded-none transition-all cursor-pointer font-sans shadow-sm inline-flex items-center"
                            >
                              <FontAwesomeIcon icon={faDownload} className="mr-2 text-gray-500" />
                              DOWNLOAD MANUAL
                            </button>
                          )}
                          {pdfFile ? (
                            <button
                              onClick={() => handleDownloadFile(pdfFile, '')}
                              className="bg-white border border-gray-300 hover:border-gray-400 text-gray-700 text-xs font-bold tracking-widest px-4 py-2.5 rounded-none transition-all cursor-pointer font-sans shadow-sm"
                            >
                              <FontAwesomeIcon icon={faFilePdf} className="mr-2 text-gray-500" />
                              DOWNLOAD DATASHEET
                            </button>
                          ) : (
                            <Link
                              href={pdfLink}
                              target="_blank"
                              className="bg-white border border-gray-300 hover:border-gray-400 text-gray-700 text-xs font-bold tracking-widest px-4 py-2.5 rounded-none transition-all cursor-pointer font-sans shadow-sm inline-flex items-center justify-center"
                            >
                              <FontAwesomeIcon icon={faFilePdf} className="mr-2 text-gray-500" />
                              DOWNLOAD DATASHEET
                            </Link>
                          )}
                        </>
                      );
                    })()}
                  </div>
                </div>
              </>
            )}

          </div>
        </div>
      )}

      {/* Accessory Image Lightbox Modal */}
      {previewAccessoryImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm"
          onClick={() => setPreviewAccessoryImage(null)}
        >
          <div
            className="relative bg-white rounded-lg shadow-2xl max-w-2xl w-full p-6 border border-gray-200 flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between pb-3 mb-4 border-b border-gray-200">
              <h4 className="text-sm font-semibold text-gray-900 tracking-wider font-mono">
                {previewAccessoryImage.title}
              </h4>
              <button
                type="button"
                onClick={() => setPreviewAccessoryImage(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
              >
                <FontAwesomeIcon icon={faTimes} className="text-base" />
              </button>
            </div>
            <div className="relative w-full h-80 sm:h-96 bg-gray-50 flex items-center justify-center overflow-hidden p-4">
              <Image
                src={previewAccessoryImage.url}
                alt={previewAccessoryImage.title}
                fill
                sizes="(max-width: 768px) 100vw, 600px"
                className="object-contain"
              />
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
