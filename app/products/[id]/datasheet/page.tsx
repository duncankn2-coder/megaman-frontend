/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars, @next/next/no-img-element */
import { Metadata } from 'next';
import Image from 'next/image';
import PrintController from './PrintController';
import { renderWithSup } from '../../../utils/text';
import { formatSpecValue, roundToTwoDecimals, roundEfficacyToWholeNumber } from '../../../utils/formatDecimals';

interface Product {
  id: string;
  name: string; // Model Number
  description?: string;
  colour?: string;
  power?: string;
  colourTemperature?: string;
  images?: { url: string; alt?: string; filename?: string } | string | null;
  lineDrawing?: { url: string; alt?: string; filename?: string } | string | null;
  userManual?: { url: string; filename?: string } | string | null;
  specifications?: Record<string, any> | null;
  families?: {
    id: string;
    name: string;
    description?: string;
    features?: { id?: string; feature: string }[];
    applications?: { id?: string; application: string }[];
    media?: { url: string; alt?: string; filename?: string }[];
    lineDrawing?: { url: string; alt?: string; filename?: string } | string | null;
    userManual?: {
      url: string;
      filename?: string;
    } | string | null;
    dismantleInstructionPdf?: {
      url: string;
      filename: string;
    } | string | null;
  } | null;
}

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ sku?: string }>;
}

interface SKU {
  id: string;
  name: string; // MM Code
  modelNumber?: string;
  colour?: string;
  specialFeatures?: string;
  wattage?: string;
  lampBase?: string;
  colourTemperature?: string;
  voltage?: string;
  connector?: string;
  ip?: string;
  eanBarcode?: string;
  innerBoxItf?: string;
  outerBoxItf?: string;
  packingMethod?: string;
  remark?: string;
  optionCode?: string;
  images?: any;
  lineDrawing?: { url: string; alt?: string; filename?: string } | string | null;
  specifications?: Record<string, any> | null;
}

async function getProductSKUs(productId: string): Promise<SKU[]> {
  try {
    const payloadUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';
    const response = await fetch(`${payloadUrl}/api/skus?where[product][equals]=${productId}&depth=2&limit=100`, {
      next: { revalidate: 60 },
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch SKUs: ${response.status}`);
    }
    const data = await response.json();
    return data.docs || [];
  } catch (error) {
    console.error('Error fetching product SKUs:', error);
    return [];
  }
}


async function getProduct(id: string): Promise<Product | null> {
  try {
    const payloadUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';
    const response = await fetch(`${payloadUrl}/api/products/${id}?depth=2`, {
      next: { revalidate: 60 },
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch product: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching product for datasheet:', error);
    return null;
  }
}

async function getProductFamily(productId: string): Promise<Product['families'] | null> {
  try {
    const payloadUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';
    const response = await fetch(
      `${payloadUrl}/api/families?where[or][0][products][contains]=${encodeURIComponent(productId)}&where[or][1][accessoryProducts][contains]=${encodeURIComponent(productId)}&depth=2&limit=1`,
      { next: { revalidate: 60 } }
    );
    if (!response.ok) return null;
    const data = await response.json();
    return data.docs?.[0] || null;
  } catch (error) {
    console.error('Error fetching product family for datasheet:', error);
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const product = await getProduct(resolvedParams.id);
  return {
    title: product ? `Datasheet - ${product.name} | MEGAMAN®` : 'Datasheet | MEGAMAN®',
  };
}

// Global A4 Page Wrapper for strict print formatting
const A4Page = ({ children, pageNumber, totalPages }: { children: React.ReactNode; pageNumber: number; totalPages: number }) => {
  return (
    <div className="relative border border-gray-300 shadow-lg mx-auto bg-white mb-8 overflow-hidden print:shadow-none print:border-none print:m-0 print:mb-0" 
         style={{ 
           width: '210mm', 
           height: '296.5mm', 
           breakAfter: pageNumber < totalPages ? 'page' : 'auto',
           pageBreakAfter: pageNumber < totalPages ? 'always' : 'auto', 
           boxSizing: 'border-box',
           paddingTop: '9mm',
           paddingLeft: '15mm',
           paddingRight: '15mm',
           paddingBottom: '9mm'
         }}>
      
      {/* Content Area with bottom margin to prevent collision with footer */}
      <div className="h-[238mm] overflow-hidden">
        {children}
      </div>

      {/* Global Footer (absolutely positioned inside the page container) */}
      <footer 
        className="absolute text-[8px] text-gray-400 font-mono border-t border-gray-200 pt-4 z-50"
        style={{
          bottom: '9mm',
          left: '15mm',
          right: '15mm'
        }}
      >
        <div className="grid grid-cols-3 items-end">
          {/* Left: Links & Copyright */}
          <div className="flex flex-col space-y-0.5 text-left">
            <a href="https://www.megaman.cc" target="_blank" rel="noreferrer" className="hover:underline text-[9px] font-semibold text-gray-500 font-sans">www.megaman.cc</a>
            <a href="mailto:info@megaman.cc" className="hover:underline text-[9px] font-semibold text-gray-500 font-sans">info@megaman.cc</a>
            <span className="text-gray-400 mt-1">© Copyright 2026. All rights reserved by MEGAMAN.</span>
          </div>

          {/* Center: Pagination */}
          <div className="text-center">
            <span className="font-bold text-gray-600 text-[10px]">Page {pageNumber} of {totalPages}</span>
          </div>

          {/* Right: Revision controls */}
          <div className="text-right flex flex-col space-y-0.5">
            <span>{new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
            <span>Version 1.0</span>
            <span className="italic text-[7.5px]">Data subject to change</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

// Global Document Header component matching layout profile
const DatasheetHeader = ({ familyName, typeName, refCode, specSummaryStr }: { familyName: string; typeName: string; refCode: string; specSummaryStr?: string }) => {
  return (
    <div className="border-b border-[#009fe3] pb-4 mb-6 flex justify-between items-end">
      <div className="flex flex-col text-left">
        <span className="font-bold text-2xl tracking-wide text-[#009fe3] leading-none mb-1 font-sans whitespace-nowrap">{renderWithSup(familyName)}</span>
        <span className="text-gray-800 text-xs font-medium font-sans mb-1">{typeName}</span>
        <span className="text-[#009fe3] font-mono text-[10px] tracking-wider">{refCode}</span>
      </div>
      <div className="text-right flex flex-col items-end">
        {/* MEGAMAN logo image */}
        <img 
          src="/MEGAMAN_Logo.png" 
          alt="MEGAMAN®" 
          className="h-7 object-contain mb-1" 
          style={{ maxHeight: '28px' }}
        />
        <span className="text-[9px] font-mono tracking-[0.15em] text-gray-500 font-bold block mb-1">
          PRODUCT DATASHEET
        </span>
      </div>
    </div>
  );
};

// Section Divider for specifications tables (Strict Two-Column Grid)
const TechSection = ({ title, specs }: { title: string; specs: { label: string; value: string }[] }) => {
  if (specs.length === 0) return null;
  return (
    <div className="mb-5 print-break-inside-avoid text-left">
      <h4 className="text-[10px] font-bold tracking-wider text-[#009fe3] border-b border-gray-250 pb-1 mb-2 font-sans">
        {title}
      </h4>
      <div className="flex flex-col text-[8.5px] font-sans">
        {specs.map((row, idx) => (
          <div key={idx} className="grid grid-cols-[55%_45%] py-1 border-b border-gray-100 items-baseline">
            <span className="text-gray-500 font-semibold">{row.label}</span>
            <span className="text-gray-900 font-bold text-left pl-2">{renderWithSup(row.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default async function ProductDatasheetPage({ params, searchParams }: PageProps) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const [product, skus, fetchedFamily] = await Promise.all([
    getProduct(resolvedParams.id),
    getProductSKUs(resolvedParams.id),
    getProductFamily(resolvedParams.id),
  ]);

  if (!product) {
    return (
      <div className="p-12 text-center text-red-500 font-mono">
        <h1>Product not found</h1>
        <p>The requested product specifications could not be loaded.</p>
      </div>
    );
  }

  const resolvedFamily = (product.families && typeof product.families === 'object') ? product.families : fetchedFamily;

  // Determine the selected SKU (defaults to first SKU, or matches search param)
  const selectedSku = resolvedSearchParams.sku 
    ? skus.find(s => s.name === resolvedSearchParams.sku) || skus[0]
    : skus[0];

  const payloadUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';

  // Resolve URLs and fields safely
  const getImageUrl = (image: any): string => {
    if (!image) return '/placeholder.png';
    const baseUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';
    if (typeof image === 'string') {
      if (image.startsWith('http') || image.startsWith('//')) return image;
      return `${baseUrl}/media/${image}`;
    }
    if (image.url) {
      if (image.url.startsWith('http') || image.url.startsWith('//')) return image.url;
      return `${baseUrl}${image.url.startsWith('/') ? image.url : '/' + image.url}`;
    }
    return '/placeholder.png';
  };

  const isFilled = (val: any): boolean => {
    if (val === undefined || val === null) return false;
    const s = String(val).trim();
    return s !== '' && s !== '—' && !/^[-–—]+$/.test(s) && !/^tbd:/i.test(s) && s.toLowerCase() !== 'undefined' && s.toLowerCase() !== 'null' && s.toLowerCase() !== 'n/a';
  };

  const getRawSpec = (specName: string, defaultValue = '—'): string => {
    // 1. Try to fetch from SKU direct attributes (entry fields) first if filled
    if (specName === 'model_identifier' && selectedSku?.name && isFilled(selectedSku.name)) return selectedSku.name;
    if (specName === 'customer_model_no_new' && selectedSku?.modelNumber && isFilled(selectedSku.modelNumber)) return selectedSku.modelNumber;
    if ((specName === 'fitting_colour' || specName === 'housing_colour' || specName === 'colour' || specName === 'color') && selectedSku?.colour && isFilled(selectedSku.colour)) return selectedSku.colour;
    if ((specName === 'colourTemp' || specName === 'colourTemperature' || specName === 'Color Temperature' || specName === 'CCT') && selectedSku?.colourTemperature && isFilled(selectedSku.colourTemperature)) return selectedSku.colourTemperature;
    if (specName === 'cct_k' && selectedSku?.colourTemperature && isFilled(selectedSku.colourTemperature)) return selectedSku.colourTemperature.replace(/[^\d]/g, '');
    if ((specName === 'on_mode_power_w' || specName === 'power' || specName === 'wattage') && selectedSku?.wattage && isFilled(selectedSku.wattage)) return selectedSku.wattage;
    if ((specName === 'mounting' || specName === 'lampBase') && selectedSku?.lampBase && isFilled(selectedSku.lampBase)) return selectedSku.lampBase;
    if (specName === 'ean' && selectedSku?.eanBarcode && isFilled(selectedSku.eanBarcode)) return selectedSku.eanBarcode;
    if (specName === 'inner_itf' && selectedSku?.innerBoxItf && isFilled(selectedSku.innerBoxItf)) return selectedSku.innerBoxItf;
    if (specName === 'outer_itf' && selectedSku?.outerBoxItf && isFilled(selectedSku.outerBoxItf)) return selectedSku.outerBoxItf;
    if (specName === 'packaging' && selectedSku?.packingMethod && isFilled(selectedSku.packingMethod)) return selectedSku.packingMethod;

    // 2. Fallback to SKU specifications JSON (General Data) if skipped in entry field
    if (selectedSku?.specifications && selectedSku.specifications[specName] !== undefined && selectedSku.specifications[specName] !== null) {
      const val = String(selectedSku.specifications[specName]).trim();
      if (isFilled(val)) return val;
    }

    // 3. Fallback to product specifications JSON (General Data)
    if (product.specifications && product.specifications[specName] !== undefined && product.specifications[specName] !== null) {
      const val = String(product.specifications[specName]).trim();
      if (isFilled(val)) return val;
    }
    if ((specName === 'power' || specName === 'wattage' || specName === 'on_mode_power_w') && product.power && isFilled(product.power)) return product.power;
    if ((specName === 'colourTemperature' || specName === 'cct_k' || specName === 'colourTemp' || specName === 'correlated_colour_temperature' || specName === 'colour_temperature') && product.colourTemperature && isFilled(product.colourTemperature)) return product.colourTemperature;
    if ((specName === 'colour' || specName === 'fitting_colour') && product.colour && isFilled(product.colour)) return product.colour;
    return defaultValue;
  };

  const getSpec = (specName: string, defaultValue = '—'): string => {
    const raw = getRawSpec(specName, defaultValue);
    return raw === defaultValue ? defaultValue : formatSpecValue(raw, specName);
  };

  // Header tracking variables
  const familyName = resolvedFamily?.name || getSpec('series_name') || 'MEGAMAN® SERIES';
  const typeName = getSpec('product_type') || 'LED Luminaire';
  const refCode = product.name || selectedSku?.modelNumber || getSpec('customer_model_no_new') || getSpec('yk_product_code');

  const isImageMedia = (item: any): boolean => {
    if (!item || typeof item !== 'object') return false;
    return item.type !== 'video' && !String(item.mimeType || '').startsWith('video/');
  };

  const resolveFirstImage = (imgField: any): string => {
    if (!imgField) return '';
    const candidate = Array.isArray(imgField) ? imgField.find(isImageMedia) || imgField[0] : imgField;
    const url = candidate ? getImageUrl(candidate) : '';
    return url && url !== '/placeholder.png' ? url : '';
  };

  // Resolve packshot image URL: SKU image first, then Product model image, else family first non-video image, else placeholder
  const skuShot = resolveFirstImage(selectedSku?.images);
  const productShot = resolveFirstImage(product.images);
  const familyMediaList = Array.isArray(resolvedFamily?.media) ? resolvedFamily.media : [];
  const familyImageItem = familyMediaList.find(isImageMedia) || familyMediaList[0];
  const familyShot = familyImageItem ? getImageUrl(familyImageItem) : '';
  const packshotImageUrl =
    skuShot ||
    productShot ||
    (familyShot && familyShot !== '/placeholder.png' ? familyShot : '/placeholder.png');

  // Helper to validate whether a media upload is valid
  const isValidFile = (fileObj: any): boolean => {
    if (!fileObj) return false;
    if (typeof fileObj === 'string') return fileObj.trim().length > 0 && fileObj !== '/placeholder.png';
    if (typeof fileObj === 'object') return Boolean(fileObj.url || fileObj.filename);
    return false;
  };

  // Resolve dimensional line drawing (SKU -> Product model -> Family)
  const rawLineDrawing = (selectedSku && isValidFile(selectedSku.lineDrawing))
    ? selectedSku.lineDrawing
    : (isValidFile(product.lineDrawing)
      ? product.lineDrawing
      : (resolvedFamily && isValidFile(resolvedFamily.lineDrawing) ? resolvedFamily.lineDrawing : null));
  const lineDrawingUrl = rawLineDrawing ? getImageUrl(rawLineDrawing) : '';
  const hasLineDrawing = Boolean(lineDrawingUrl && lineDrawingUrl !== '/placeholder.png');

  // Dynamic Features List
  const features = (resolvedFamily?.features && resolvedFamily.features.length > 0)
    ? resolvedFamily.features.map(f => f.feature)
    : [
        "Modular structural design optimized for rapid ceiling mount installations.",
        "Uniform, low-glare visual distribution using dynamic casing optics.",
        "Circadian rhythm and energy-saving controls ready.",
        "Ingress protection class IP ratings suited for heavy service environments.",
        "Vandal-resistant construction with high IK impact protection.",
        "Pre-wired plug-and-play terminals supporting direct daisy-chain wiring."
      ];

  // Dynamic Applications List
  const hasCustomApps = !!(resolvedFamily?.applications && resolvedFamily.applications.length > 0);
  const applications = hasCustomApps
    ? resolvedFamily!.applications!.map(a => a.application)
    : [];

  const filterSpecs = (specsList: { label: string; value: string }[]) => {
    return specsList.filter(s => s.value && s.value !== '—' && s.value !== 'N/A' && s.value !== 'undefined' && s.value.trim() !== '');
  };

  const getMultiSpec = (keys: string[], defaultValue = '—'): string => {
    for (const key of keys) {
      const val = getSpec(key);
      if (val && val !== '—' && val.toLowerCase() !== 'n/a' && val !== 'undefined') {
        return val;
      }
    }
    return defaultValue;
  };

  const stripUnit = (val: string, unitPattern: RegExp): string => {
    if (!val || val === '—') return val;
    return val.replace(unitPattern, '').trim();
  };

  const formatCctDisplay = (rawCct: string): string => {
    if (!rawCct || rawCct === '—' || rawCct === 'null' || rawCct === 'undefined') return '—';
    const clean = String(rawCct).trim();
    const digitsOnly = clean.replace(/[kK\s]+$/g, '');
    if (/^\d{8,16}$/.test(digitsOnly) && digitsOnly.length % 4 === 0) {
      const parts: string[] = [];
      for (let i = 0; i < digitsOnly.length; i += 4) {
        parts.push(`${digitsOnly.substring(i, i + 4)}K`);
      }
      return parts.join(' / ');
    }
    const splitParts = clean
      .split(/[\/,;+]/)
      .map(p => p.trim())
      .filter(Boolean)
      .map(p => {
        const num = parseInt(p, 10);
        if (!isNaN(num) && num < 1000) return '';
        if (/^\d+$/.test(p)) return `${p}K`;
        if (/^\d+k$/i.test(p)) return p.toUpperCase();
        return p;
      })
      .filter(Boolean);
    return splitParts.length > 0 ? splitParts.join(' / ') : clean;
  };

  const formatOperatingTemp = (val: string): string => {
    if (!val || val === '—' || val === 'null' || val === 'undefined') return '—';
    const s = String(val).trim().replace(/℃/g, '°C');
    const rangeMatch = s.match(/^([-+]?\d+(?:\.\d+)?)\s*(?:°\s*C)?\s*(?:to|~|–|—|-)\s*([-+]?\d+(?:\.\d+)?)\s*(?:°\s*C)?$/i);
    if (rangeMatch) {
      const low = rangeMatch[1];
      const rawHigh = rangeMatch[2];
      const high = !rawHigh.startsWith('-') && !rawHigh.startsWith('+') ? `+${rawHigh}` : rawHigh;
      return `${low}°C to ${high}°C`;
    }
    if (/^-?\d+$/.test(s)) {
      const num = parseInt(s, 10);
      if (num >= 500 || num <= -100) return '—';
      const high = num > 0 && !s.startsWith('+') ? `+${s}` : s;
      return `-20°C to ${high}°C`;
    }
    return s;
  };

  const formatMultiCurrent = (rawVal: string, powerStr: string): string => {
    if (!rawVal || rawVal === '—') return '—';
    const clean = String(rawVal).trim();
    if (clean.includes('/')) {
      return clean.split('/').map(p => p.trim()).filter(Boolean).join(' / ');
    }
    const powerParts = String(powerStr || '').split(/[\/+]/).map(s => s.trim()).filter(Boolean);
    if (powerParts.length > 1 && /^\d+$/.test(clean)) {
      const n = powerParts.length;
      if (clean.length >= n * 2 && clean.length % n === 0) {
        const chunkLen = clean.length / n;
        const parts: string[] = [];
        for (let i = 0; i < clean.length; i += chunkLen) {
          parts.push(clean.substring(i, i + chunkLen));
        }
        return parts.join(' / ');
      }
      const powerNums = powerParts.map(p => parseFloat(p));
      const allValid = powerNums.every(p => !isNaN(p));
      const isAsc = allValid && powerNums.every((v, idx) => idx === 0 || v > powerNums[idx - 1]);
      const isDesc = allValid && powerNums.every((v, idx) => idx === 0 || v < powerNums[idx - 1]);
      if ((isAsc || isDesc) && clean.length >= n * 2) {
        const baseLen = Math.floor(clean.length / n);
        const rem = clean.length % n;
        const lengths = Array.from({ length: n }, (_, idx) => {
          if (isAsc) return idx >= n - rem ? baseLen + 1 : baseLen;
          return idx < rem ? baseLen + 1 : baseLen;
        });
        const chunks: string[] = [];
        let cursor = 0;
        for (const len of lengths) {
          chunks.push(clean.substring(cursor, cursor + len));
          cursor += len;
        }
        const chunkNums = chunks.map(c => parseInt(c, 10));
        const monotonicMatch = isAsc
          ? chunkNums.every((v, idx) => idx === 0 || v > chunkNums[idx - 1])
          : chunkNums.every((v, idx) => idx === 0 || v < chunkNums[idx - 1]);
        if (monotonicMatch) {
          return chunks.join(' / ');
        }
      }
    }
    return clean;
  };

  const totalFlux = getMultiSpec(['total_luminous_flux_lm', 'total_luminous_flux', 'useful_luminous_flux_lm', 'useful_luminous_flux', 'flux', 'lumens', 'light_source_useful_luminous_flux_lm'], '—');
  const rawEfficacy = getMultiSpec(['total_mains_efficacy_lmw', 'efficacy', 'luminous_efficacy'], '');
  const rawPower = getMultiSpec(['power', 'wattage', 'on_mode_power_w'], '');
  
  let efficacyVal = rawEfficacy;
  if (!efficacyVal && totalFlux !== '—') {
    const numFlux = parseInt(totalFlux);
    const numPower = parseFloat(rawPower);
    if (!isNaN(numFlux) && !isNaN(numPower) && numPower > 0) {
      efficacyVal = `${Math.round(numFlux / numPower)}`;
    } else {
      efficacyVal = '—';
    }
  } else if (efficacyVal) {
    efficacyVal = stripUnit(efficacyVal, /\s*(?:lm\/w|lmw)\b/gi);
  } else {
    efficacyVal = '—';
  }
  efficacyVal = roundEfficacyToWholeNumber(efficacyVal);

  // Compute dynamic spec summary string for right header
  const specSummaryParts = [];
  const equivW = getMultiSpec(['equivalent_power_w']);
  const actualW = getMultiSpec(['power', 'wattage', 'on_mode_power_w']);
  if (equivW && actualW) specSummaryParts.push(`${equivW}W/${actualW}W`);
  else if (actualW) specSummaryParts.push(`${actualW}W`);
  
  const capBase = getMultiSpec(['lampBase', 'lamp_base', 'cap_type', 'cap_base']);
  if (capBase) specSummaryParts.push(capBase);
  
  if (totalFlux !== '—') specSummaryParts.push(`${totalFlux}lm`);
  
  const cctVal = getMultiSpec(['correlated_colour_temperature', 'cct_k', 'colour_temperature', 'colourTemperature', 'Color Temperature', 'CCT']);
  if (cctVal && cctVal !== '—') specSummaryParts.push(formatCctDisplay(cctVal));
  
  const criVal = getMultiSpec(['cri', 'CRI', 'ra', 'colour_rendering_index', 'color_rendering_index']);
  if (criVal) specSummaryParts.push(`Ra${criVal}`);
  
  const dimmingStatus = getMultiSpec(['dimmable', 'light_source_dimmable']);
  if (dimmingStatus) {
    if (dimmingStatus.toLowerCase().includes('dim')) {
      specSummaryParts.push(dimmingStatus);
    } else if (dimmingStatus.toLowerCase() === 'yes') {
      specSummaryParts.push('Dimmable');
    }
  }
  const specSummaryStr = specSummaryParts.join(' ');

  // Check if this product is a light source (lamp) or a luminaire.
  const isLuminaire = false;

  // -------------------------------------------------------------
  // LUMINAIRE SPECIFICATION LISTS (RESTORED ORIGINAL LAYOUT)
  // -------------------------------------------------------------
  const luminaireProductInfoSpecs = filterSpecs([
    { label: 'Model Number', value: product.name || selectedSku?.modelNumber || getSpec('customer_model_no_new') || getSpec('customer_model_no_old') },
    { label: 'Product Code', value: selectedSku?.optionCode || getSpec('option_code') || getSpec('yk_product_code') || '—' },
    { label: 'MM Code', value: (selectedSku?.name && isFilled(selectedSku.name) ? selectedSku.name : '') || getSpec('model_identifier') || '—' },
    { label: 'Housing Colour', value: getSpec('fitting_colour') },
    { label: 'IP Rating', value: getSpec('ip') },
    { label: 'Series', value: familyName },
  ]);

  const luminaireElectricalSpecs = filterSpecs([
    { label: 'Input Voltage (V)', value: stripUnit(getSpec('rated_voltage_v'), /\s*(?:vac|vdc|v)\b/gi) },
    { label: 'Frequency (Hz)', value: stripUnit(getSpec('frequency_hz'), /\s*hz\b/gi) },
    { label: 'Input Current (mA)', value: formatMultiCurrent(stripUnit(getSpec('input_current_ma'), /\s*ma\b/gi), rawPower) },
    { label: 'Power (W)', value: stripUnit(getSpec('on_mode_power_w'), /\s*w\b/gi) },
    { label: 'Power Factor', value: getSpec('power_factor') !== '—' ? (Number(getSpec('power_factor')) > 0 && Number(getSpec('power_factor')) < 1 ? `>${getSpec('power_factor')}` : getSpec('power_factor')) : '' },
    { label: 'Total harmonic distortion (%)', value: stripUnit(getSpec('thd'), /\s*%/g) },
    { label: 'Surge Protection (V)', value: getSpec('surge_voltage_l_n_v') !== '—' ? getSpec('surge_voltage_l_n_v').replace(/(\d)\s*v\b/gi, '$1').trim() : '—' },
    { label: 'Inrush Current (A)', value: stripUnit(getSpec('inrush_current_a'), /\s*a\b/gi) },
    { label: 'Inrush Duration (µs)', value: stripUnit(getSpec('inrush_current_duration_uS'), /\s*(?:μs|us|µs)\b/gi) },
  ]);

  const luminaireDimmingSpecs = filterSpecs([
    { label: 'Dimmability status', value: getSpec('dimmable') },
    { label: 'Dimming Type', value: getSpec('dimming_type') },
    { label: 'Dimming Range', value: getSpec('dimming_range') },
  ]);

  const luminairePhotometricalSpecs = filterSpecs([
    { label: 'Luminous Flux (lm)', value: stripUnit(getSpec('useful_luminous_flux_lm') !== '—' ? getSpec('useful_luminous_flux_lm') : getSpec('total_luminous_flux_lm'), /\s*lm\b/gi) },
    { label: 'Luminous Efficacy (lm/W)', value: roundEfficacyToWholeNumber(stripUnit(getMultiSpec(['total_mains_efficacy_lmw', 'efficacy', 'luminous_efficacy']), /\s*(?:lm\/w|lmw)\b/gi)) },
    { label: 'Colour Temp (K)', value: formatCctDisplay(getMultiSpec(['correlated_colour_temperature', 'cct_k', 'colour_temperature', 'colourTemperature', 'Color Temperature', 'CCT'])) },
    { label: 'CRI (Ra)', value: stripUnit(getSpec('ra'), /^ra\s*/i) },
    { label: 'Beam Angle (°)', value: stripUnit(getSpec('beam_angle'), /°|\s*deg\b/gi) },
    { label: 'Colour Consistency', value: getSpec('colour_consistency') },
    { label: 'Flickering', value: getSpec('flickering') },
    { label: 'SVM', value: getSpec('svm') },
    { label: 'Pst LM', value: getSpec('flicker_metric') },
  ]);

  const luminaireLifeSpecs = filterSpecs([
    { label: 'Lifetime (h)', value: stripUnit(getSpec('norminal_life_h') !== '—' ? getSpec('norminal_life_h') : getSpec('norminal_life_h '), /\s*(?:hrs?|hours?|h)\s*$/i) },
    { label: 'Number of Switching Cycles', value: getSpec('switching_Cycles') !== '—' ? getSpec('switching_Cycles') : getSpec('switching_cycles') },
  ]);

  const luminaireStandardsSpecs = filterSpecs([
    { label: 'IK', value: getSpec('ik') },
    { label: 'Protection Class', value: getSpec('protection_class') },
    { label: 'Glow Wire (°C)', value: stripUnit(getSpec('glow_wire'), /\s*(?:°\s*c|℃|°|degc)\b/gi) },
    { label: 'Photobiological Safety Group', value: getSpec('photobiological_risk_group') },
    { label: 'Energy Class', value: getSpec('energy_efficiency_class') },
    { label: 'Standards Compliance', value: getSpec('standards') },
  ]);

  const luminaireInstallationSpecs = filterSpecs([
    { label: 'Installation', value: getSpec('mounting') },
    { label: 'B10', value: getSpec('mcb_b10') },
    { label: 'B16', value: getSpec('mcb_b16') },
    { label: 'C10', value: getSpec('mcb_c10') },
    { label: 'C16', value: getSpec('mcb_c16') },
  ]);

  const luminaireMechanicalSpecs = filterSpecs([
    { label: 'Optics Material', value: getSpec('diffuser_material') },
    { label: 'Housing Material', value: getSpec('housing_material') },
    { label: 'Housing Colour', value: getSpec('fitting_colour') },
    { label: 'Diameter (mm)', value: stripUnit(getSpec('diameter_mm'), /\s*\(?mm\)?\b/gi) },
    { label: 'Height (mm)', value: stripUnit(getSpec('height_mm'), /\s*\(?mm\)?\b/gi) },
    { label: 'Weight (g)', value: stripUnit(getSpec('net_weight_g'), /\s*g\b/gi) },
  ]);

  // -------------------------------------------------------------
  // LIGHT SOURCE (LAMP) SPECIFICATION LISTS (ERP LAYOUT)
  // -------------------------------------------------------------
  const lightSourceGeneralSpecs = filterSpecs([
    { label: 'Model Number', value: getMultiSpec(['new_erp_model_no', 'model_identifier', 'customer_model_no_new']) },
    { label: 'Product Code', value: getMultiSpec(['yk_product_code', 'customer_model_no_new', 'yk_model_no']) },
    { label: 'Cap Base', value: getMultiSpec(['lampBase', 'lamp_base', 'cap_type', 'cap_base', 'base', 'lamp_holder_type']) },
    { label: 'Dimmable', value: getMultiSpec(['dimmable', 'light_source_dimmable']) },
    { label: 'Warm Up Time 60% of Full Light (s)', value: stripUnit(getMultiSpec(['warm_up_time_sec', 'warmup_time', 'warm_up_time_up_to_60_of_the_full_light_output_sec']), /\s*(?:sec(?:onds?)?|s)\b/gi) },
    { label: 'Starting Time (s)', value: stripUnit(getMultiSpec(['starting_time_sec', 'starting_time', 'start_time']), /\s*(?:sec(?:onds?)?|s)\b/gi) },
    { label: 'Working Temperature (°C)', value: formatOperatingTemp(getMultiSpec(['operating_temperature', 'working_temperature', 'temperature_of_ambient'])) },
    { label: 'Housing Colour', value: getMultiSpec(['fitting_colour', 'colour', 'color']) },
    { label: 'Cover Design', value: getMultiSpec(['diffuser_material', 'cover_design']) },
    { label: 'Flammability of Plastic Component', value: getMultiSpec(['glow_wire', 'flammability_of_plastic_component']) },
    { label: 'Series', value: familyName },
  ]);

  // Format Lifetime (L70 B50) value nicely
  let lightSourceLifetime = stripUnit(
    getMultiSpec(['norminal_life_h', 'nominal_life_h', 'rated_life_h', 'rated_life', 'indicative_lifetime_l70b50']),
    /\s*(?:hrs?|hours?|h)\s*$/i
  );
  if (lightSourceLifetime && /^\d+$/.test(lightSourceLifetime)) {
    lightSourceLifetime = Number(lightSourceLifetime).toLocaleString();
  }

  // Format Surge Protection value
  let lightSourceSurge = getMultiSpec(['surge_voltage_l_n_v', 'surge_protection']);
  if (lightSourceSurge && lightSourceSurge !== '—') {
    lightSourceSurge = lightSourceSurge.replace(/(\d)\s*v\b/gi, '$1').trim();
  }

  // Format Weighted Energy Consumption
  const lightSourceEnergyConsumption = stripUnit(
    getMultiSpec(['energy_consumption_on_mode', 'weighted_energy_consumption']),
    /\s*kwh\s*\/\s*1000\s*h\b/gi
  );

  const lightSourceLifeSpecs = filterSpecs([
    { label: 'Lifetime (L70 B50) (h)', value: lightSourceLifetime },
    { label: 'Number of Switching Cycles', value: getMultiSpec(['switching_cycles', 'switching_Cycles', 'number_of_switching_cycles']) },
  ]);

  const lightSourceElectricalSpecs = filterSpecs([
    { label: 'Input Voltage (V)', value: stripUnit(getMultiSpec(['rated_voltage_v', 'light_source_rated_voltage_v', 'voltage', 'Input Voltage', 'input_voltage']), /\s*(?:vac|vdc|v)\b/gi) },
    { label: 'Frequency (Hz)', value: stripUnit(getMultiSpec(['frequency_hz', 'frequency', 'mains_frequency_hz']), /\s*hz\b/gi) },
    { label: 'Power Factor', value: getMultiSpec(['power_factor', 'displacement_factor']) },
    { label: 'Displacement Factor', value: getMultiSpec(['displacement_factor', 'displacement_factor_cos_1']) },
    { label: 'Equivalent Wattage (W)', value: stripUnit(getMultiSpec(['equivalent_power_w', 'equivalent_power', 'equivalent_wattage']), /\s*w\b/gi) },
    { label: 'Input Current (mA)', value: formatMultiCurrent(stripUnit(getMultiSpec(['input_current_ma', 'input_current', 'light_source_input_current_ma']), /\s*ma\b/gi), rawPower) },
    { label: 'Surge Protection (V)', value: lightSourceSurge },
  ]);

  const lightSourcePhotometricalSpecs = filterSpecs([
    { label: 'Luminous Flux (lm)', value: stripUnit(getMultiSpec(['total_luminous_flux_lm', 'total_luminous_flux', 'useful_luminous_flux_lm', 'useful_luminous_flux', 'flux', 'lumens', 'light_source_useful_luminous_flux_lm']), /\s*lm\b/gi) },
    { label: 'Luminous Efficacy (lm/W)', value: efficacyVal },
    { label: 'Colour Temperature (K)', value: formatCctDisplay(getMultiSpec(['correlated_colour_temperature', 'cct_k', 'colour_temperature', 'colourTemperature', 'Color Temperature', 'CCT'])) },
    { label: 'Colour Consistency (SDCM)', value: stripUnit(getMultiSpec(['colour_consistency', 'color_consistency', 'sdcm']), /\s*sdcm\b/gi) },
    { label: 'CRI (Ra)', value: stripUnit(getMultiSpec(['cri', 'CRI', 'ra', 'colour_rendering_index', 'color_rendering_index']), /^ra\s*/i) },
    { label: 'SVM', value: getMultiSpec(['svm', 'stroboscopic_effect_metric_svm']) },
    { label: 'Pst LM', value: getMultiSpec(['flicker_metric', 'flicker_metric_pstlm']) },
    { label: 'Chromaticity Coordinates (x and y)', value: (getMultiSpec(['chromaticity_coordinates_x']) !== '—' && getMultiSpec(['chromaticity_coordinates_y']) !== '—') ? `${getMultiSpec(['chromaticity_coordinates_x'])}, ${getMultiSpec(['chromaticity_coordinates_y'])}` : (getMultiSpec(['chromaticity_coordinates_x_and_y']) !== '—' ? getMultiSpec(['chromaticity_coordinates_x_and_y']).replace(/\s+/g, ', ') : '—') },
  ]);

  const lightSourceCertificatesSpecs = filterSpecs([
    { label: 'Weighted Energy Consumption (kWh/1000h)', value: lightSourceEnergyConsumption },
    { label: 'Energy Class', value: getMultiSpec(['energy_efficiency_class', 'energy_class']) },
    { label: 'Photobiological Safety Group', value: getMultiSpec(['photobiological_risk_group', 'photobiological_safety_group']) },
    { label: 'Lamp Cap Twist Safe', value: getMultiSpec(['lamp_cap_twist_safe']) },
    { label: 'Approvals', value: getMultiSpec(['approvals', 'standards']) },
    { label: 'Standards Compliance', value: getMultiSpec(['standards', 'standards_compliance']) },
  ]);

  const sceneImageUrl = familyShot && familyShot !== '/placeholder.png'
    ? familyShot
    : '/placeholder.png';

  return (
    <div className="bg-slate-100 min-h-screen py-8 print:bg-white print:p-0">
      
      {/* Styles for print formatting */}
      <style>{`
        body > header {
          display: none !important;
        }
        @media print {
          @page {
            size: A4;
            margin: 0;
          }
          body {
            background: white;
            color: black;
            font-size: 10pt;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .no-print {
            display: none !important;
          }
          .print-break-inside-avoid {
            break-inside: avoid;
          }
        }
      `}</style>
 
      {/* Interactive print control bar (hidden in prints) */}
      <PrintController 
        documentTitle={`${refCode || product.name} Datasheet`}
      />

      {/* PAGE 1: FEATURES & MARKETING OVERVIEW */}
      <A4Page pageNumber={1} totalPages={3}>
        <DatasheetHeader familyName={familyName} typeName={typeName} refCode={refCode} specSummaryStr={specSummaryStr} />

        {isLuminaire ? (
          <div className="flex justify-between items-start gap-4 mb-6">
            {/* Bulb Image (Left) */}
            <div className="w-[30%] relative h-[45mm] border border-gray-150 bg-white flex items-center justify-center p-2">
              <Image 
                src={packshotImageUrl} 
                alt={product.name}
                fill
                className="object-contain p-2"
                priority
                unoptimized
              />
            </div>

            {/* Applications list (Middle) */}
            <div className="w-[30%] h-[45mm] flex flex-col justify-start text-left pl-2">
              <span className="text-[10px] font-bold text-[#009fe3] tracking-wider mb-2 font-sans">APPLICATIONS</span>
              <ul className="text-[8px] text-gray-600 font-light leading-relaxed font-sans space-y-1">
                {(applications.length > 0 ? applications : ['Commercial Areas', 'Hospitality Installations', 'Residential Lightings', 'Retail shops', 'Social Areas']).map((app, idx) => (
                  <li key={idx} className="flex items-center gap-1">
                    <span className="text-[#009fe3]">•</span>
                    <span>{app}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Scene image (Right) */}
            <div className="w-[40%] relative h-[45mm] border border-gray-150 bg-gray-50 overflow-hidden">
              <Image 
                src={sceneImageUrl} 
                alt="Application Scene"
                fill
                className="object-cover"
                unoptimized
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-[45%_50%] gap-[5%] items-start mb-6">
            {/* Product Image (Left) */}
            <div className="relative h-[90mm] border border-gray-150 bg-white flex items-center justify-center p-4 rounded">
              <img 
                src={packshotImageUrl} 
                alt={product.name}
                className="max-w-full max-h-full object-contain"
              />
            </div>

            {/* Product features & applications of the family (Right) */}
            <div className="flex flex-col justify-start text-left">
              <div className="mb-4">
                <span className="text-[10px] font-bold text-[#009fe3] tracking-wider mb-2 font-sans block">
                  PRODUCT FEATURES
                </span>
                <ul className="text-[9.5px] text-gray-600 font-light leading-relaxed font-sans space-y-1.5">
                  {features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-[#009fe3] mt-0.5">•</span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <span className="text-[10px] font-bold text-[#009fe3] tracking-wider mb-2 font-sans block">
                  APPLICATIONS
                </span>
                <ul className="text-[9.5px] text-gray-600 font-light leading-relaxed font-sans space-y-1">
                  {(applications.length > 0 ? applications : ['Commercial Areas', 'Hospitality Installations', 'Residential Lightings', 'Retail shops', 'Social Areas']).map((app, idx) => (
                    <li key={idx} className="flex items-center gap-1.5">
                      <span className="text-[#009fe3]">•</span>
                      <span>{app}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* General Information Table */}
        {isLuminaire ? null : <TechSection title="GENERAL INFORMATION" specs={lightSourceGeneralSpecs} />}
      </A4Page>

      {/* PAGE 2: TECHNICAL SPECIFICATIONS */}
      <A4Page pageNumber={2} totalPages={3}>
        <DatasheetHeader familyName={familyName} typeName={typeName} refCode={refCode} specSummaryStr={specSummaryStr} />
        
        <div className="flex flex-col space-y-2">
          {isLuminaire ? (
            <>
              <TechSection title="Table 1: PRODUCT" specs={[
                { label: 'Model Number', value: '' },
                { label: 'Product Code', value: 'FBH71500v0-ds/sc+830+840+865+BK12' },
                { label: 'MM Code', value: '' },
              ]} />
              <TechSection title="Table 2: ELECTRICAL INFORMATION" specs={[
                { label: 'Input Voltage (V)', value: '220-240 VAC' },
                { label: 'Frequency (Hz)', value: '50/60' },
                { label: 'Input Current (mA)', value: '90/70/50' },
                { label: 'Power (W)', value: '20/15/10' },
                { label: 'Power Factor', value: '0.9' },
                { label: 'Total harmonic distortion (%)', value: '20' },
                { label: 'Surge Protection (V)', value: '1000' },
                { label: 'Inrush Current (A)', value: '4.64' },
                { label: 'Inrush Duration (µs)', value: '22.40' },
              ]} />
              <TechSection title="Table 3: DIMMING AND CONTROLS" specs={[
                { label: 'Dimmability', value: 'No' },
              ]} />
              <TechSection title="Table 4: PHOTOMETRICAL INFORMATION" specs={[
                { label: 'Luminous Flux (lm)', value: '1880/1400/930 @3000K, 2000/1500/1000 @4000K, 2000/1500/1000 @6500K' },
                { label: 'Luminous Efficacy (lm/W)', value: '94/93/93 @3000K, 100 @4000K, 100 @6500K' },
                { label: 'Colour Temp (K)', value: '3000/4000/6500' },
                { label: 'CRI (Ra)', value: '80' },
                { label: 'Colour Consistency (SDCM)', value: '6' },
                { label: 'Max. intensity (cd)', value: '600/470/320' },
                { label: 'Flickering', value: '<3% @100Hz' },
                { label: 'SVM', value: '0.4' },
                { label: 'PST LM', value: '1.0' },
              ]} />
              <TechSection title="Table 5: LIFE PERFORMANCE" specs={[
                { label: 'Lifetime (h)', value: '50,000 L80B10@Ta25°C' },
                { label: 'Number of Switching Cycles', value: '100,000' },
              ]} />
              <TechSection title="Table 6: STANDARDS AND APPLICATION" specs={[
                { label: 'IK', value: '10' },
                { label: 'Protection Class', value: 'CL II' },
                { label: 'Glow Wire (°C)', value: '850' },
                { label: 'Photobiological Safety Group', value: 'RGO' },
                { label: 'Energy Class', value: 'D' },
                { label: 'Standards Compliance', value: 'IEC/EN60598-1, IEC/EN60598-2-1' },
              ]} />
              <TechSection title="Table 7: INSTALLATION AND CAPABILITIES" specs={[
                { label: 'Installation', value: 'Surface Mount' },
                { label: 'B10', value: '48' },
                { label: 'B16', value: '48' },
                { label: 'C10', value: '48' },
              ]} />
            </>
          ) : (
            <>
              <TechSection title="LIFE PERFORMANCE" specs={lightSourceLifeSpecs} />
              <TechSection title="ELECTRICAL DATA" specs={lightSourceElectricalSpecs} />
              <TechSection title="PHOTOMETRICAL INFORMATION" specs={lightSourcePhotometricalSpecs} />
              <TechSection title="CERTIFICATES & STANDARDS" specs={lightSourceCertificatesSpecs} />
            </>
          )}
        </div>
      </A4Page>

      {/* PAGE 3: DIMENSIONS & WEIGHT / DETAILED TABLES */}
      <A4Page pageNumber={3} totalPages={3}>
        <DatasheetHeader familyName={familyName} typeName={typeName} refCode={refCode} specSummaryStr={specSummaryStr} />
        
        {isLuminaire ? (
          <div className="flex flex-col space-y-4">
            <TechSection title="Table 7: INSTALLATION AND CAPABILITIES (CONTINUATION)" specs={[
              { label: 'C16', value: '53' },
            ]} />
            <TechSection title="Table 8: MECHANICAL AND MATERIAL" specs={[
              { label: 'Optics Material', value: 'anti-UV PC' },
              { label: 'Housing Material', value: 'PC' },
              { label: 'Housing Colour', value: 'BK12' },
              { label: 'Diameter (mm)', value: 'Ø300' },
              { label: 'Height (mm)', value: '75' },
              { label: 'Weight (g)', value: '820' },
            ]} />
            
            {/* Table 9: OPTIONAL ACCESSORIES Section with requested layout */}
            <div className="mb-5 print-break-inside-avoid text-left">
              <h4 className="text-[10px] font-bold tracking-wider text-[#009fe3] border-b border-gray-250 pb-1 mb-2 font-sans">
                Table 9: OPTIONAL ACCESSORIES
              </h4>
              <table className="w-full text-[8px] border-collapse font-sans mt-2">
                <thead>
                  <tr className="bg-gray-100 text-gray-700 font-bold border-b border-gray-200">
                    <th className="p-1.5 text-left w-1/4">Model No.</th>
                    <th className="p-1.5 text-left w-1/4">MM Code</th>
                    <th className="p-1.5 text-left w-1/4">Description</th>
                    <th className="p-1.5 text-left w-1/4">Colour</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-100">
                    <td className="p-1.5 text-gray-900 font-medium font-mono">LA10217</td>
                    <td className="p-1.5 text-gray-500 font-medium">—</td>
                    <td className="p-1.5 text-gray-500 font-medium">—</td>
                    <td className="p-1.5 text-gray-500 font-medium">—</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="p-1.5 text-gray-900 font-medium font-mono">LA10218</td>
                    <td className="p-1.5 text-gray-500 font-medium">—</td>
                    <td className="p-1.5 text-gray-500 font-medium">—</td>
                    <td className="p-1.5 text-gray-500 font-medium">—</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="p-1.5 text-gray-900 font-medium font-mono">LA11158</td>
                    <td className="p-1.5 text-gray-900 font-medium">710555/MM10555</td>
                    <td className="p-1.5 text-gray-900 font-medium">Battery for Emergency Module</td>
                    <td className="p-1.5 text-gray-500 font-medium">—</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Table 10: LOGISTIC INFORMATION Section with structural placeholders */}
            <div className="mb-5 print-break-inside-avoid text-left">
              <h4 className="text-[10px] font-bold tracking-wider text-[#009fe3] border-b border-gray-250 pb-1 mb-2 font-sans">
                Table 10: LOGISTIC INFORMATION
              </h4>
              <table className="w-full text-[8px] border-collapse font-sans mt-2 text-center">
                <thead>
                  <tr className="bg-gray-100 text-gray-700 font-bold border border-gray-200">
                    <th className="p-1.5 border border-gray-200 align-middle">MM Code</th>
                    <th className="p-1.5 border border-gray-200 align-middle">Packaging Unit (pcs/unit)</th>
                    <th className="p-1 border border-gray-200">Outer Box Dimensions (L mm / W mm / H mm)</th>
                    <th className="p-1.5 border border-gray-200 align-middle">Gross Weight per Outer Box (kg)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border border-gray-200">
                    <td className="p-1.5 border border-gray-200 text-gray-500">—</td>
                    <td className="p-1.5 border border-gray-200 text-gray-500">—</td>
                    <td className="p-1 border border-gray-200 text-gray-500">— / — / —</td>
                    <td className="p-1.5 border border-gray-200 text-gray-500">—</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="mb-5 print-break-inside-avoid text-left">
            <h4 className="text-[10px] font-bold tracking-wider text-[#009fe3] border-b border-gray-250 pb-1 mb-6 font-sans">
              DIMENSIONS & WEIGHT
            </h4>
            
            <div className="grid grid-cols-[40%_55%] gap-[5%] items-center mt-8">
              {/* Left: Attached Dimension Line Drawing or Fallback Annotated SVG */}
              <div className="flex flex-col items-center justify-center p-4 border border-gray-150 bg-white relative rounded h-[65mm] max-h-[65mm] overflow-hidden">
                {hasLineDrawing ? (
                  <img 
                    src={lineDrawingUrl} 
                    alt={`${product.name} Dimension Line Drawing`}
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <svg viewBox="0 0 140 200" className="w-36 h-48 text-gray-500">
                    {/* Outer Glass */}
                    <path d="M70 25 C45 25 30 45 30 70 C30 95 45 115 53 130 L53 150 L87 150 L87 130 C95 115 110 95 110 70 C110 45 95 25 70 25 Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
                    {/* Base Screw E27 */}
                    <path d="M53 150 L87 150 M53 155 L87 155 M53 160 L87 160 M55 165 L85 165 M57 170 L83 170 M60 175 C60 178 80 178 80 175" fill="none" stroke="currentColor" strokeWidth="1.5" />
                    
                    {/* Height annotation line on the left */}
                    <line x1="15" y1="25" x2="15" y2="175" stroke="#009fe3" strokeWidth="1" strokeDasharray="3,3" />
                    <line x1="10" y1="25" x2="20" y2="25" stroke="#009fe3" strokeWidth="1" />
                    <line x1="10" y1="175" x2="20" y2="175" stroke="#009fe3" strokeWidth="1" />
                    <text x="8" y="105" fill="#009fe3" fontSize="10" fontWeight="bold" textAnchor="middle" transform="rotate(-90 8 105)">H</text>
                    
                    {/* Diameter annotation line at the bottom */}
                    <line x1="30" y1="190" x2="110" y2="190" stroke="#009fe3" strokeWidth="1" strokeDasharray="3,3" />
                    <line x1="30" y1="185" x2="30" y2="195" stroke="#009fe3" strokeWidth="1" />
                    <line x1="110" y1="185" x2="110" y2="195" stroke="#009fe3" strokeWidth="1" />
                    <text x="70" y="198" fill="#009fe3" fontSize="10" fontWeight="bold" textAnchor="middle">D</text>
                  </svg>
                )}
              </div>
              
              {/* Right: Dimension specifications table */}
              <div className="flex flex-col text-[9px] font-sans">
                {[
                  { label: 'Width (W) (mm)', value: stripUnit(getMultiSpec(['width_mm', 'diameter_mm', 'width_w']), /\s*\(?mm\)?\b/gi) },
                  { label: 'Height (H) (mm)', value: stripUnit(getMultiSpec(['height_mm', 'height_h']), /\s*\(?mm\)?\b/gi) },
                  { label: 'Diameter (D) (mm)', value: stripUnit(getMultiSpec(['diameter_mm', 'depth_d', 'width_w']), /\s*\(?mm\)?\b/gi) },
                  { label: 'Weight (g)', value: stripUnit(getMultiSpec(['net_weight_g', 'weight']), /\s*g\b/gi) }
                ].map((row, idx) => (
                  <div key={idx} className="grid grid-cols-[50%_50%] py-2 border-b border-gray-150 items-baseline">
                    <span className="text-gray-500 font-semibold">{row.label}</span>
                    <span className="text-gray-900 font-bold text-left pl-2">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </A4Page>
    </div>
  );
}
