import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import BatteryPrintButton from './BatteryPrintButton';

export const dynamic = 'force-dynamic';

interface MediaDoc {
  id?: string;
  url?: string;
  filename?: string;
  alt?: string;
}

interface BatteryDoc {
  id: string;
  code: string;
  batteryModelNo?: string;
  status?: 'published' | 'draft';
  documentsOnly?: boolean;
  modelName?: string;
  iecDesignation?: string;
  batteryCategory: string;
  image?: MediaDoc | string | null;
  nominalVoltage?: string;
  capacityAh?: string;
  nominalEnergyWh?: string;
  chemistry?: string;
  weight?: string;
  placeOfManufacture?: string;
  dateOfManufacture?: string;
  hazardousSubstances?: string;
  extinguishingAgent?: string;
  criticalRawMaterials?: string;
  maxCaseTemp?: string;
  dimensions?: string;
  wiringSpec?: string;
  safetyWarnings?: string;
  manufacturerOverride?: {
    legalEntity?: string;
    euAddress?: string;
    contactEmail?: string;
  };
  euDeclarationOfConformity?: MediaDoc | string | null;
  euDocIssueDate?: string;
  dueDiligenceReport?: MediaDoc | string | null;
  safetyDataSheet?: MediaDoc | string | null;
  additionalDocuments?: Array<{
    id?: string;
    documentName: string;
    file?: MediaDoc | string | null;
  }>;
  compatibleFamilies?: Array<{ id: string; name?: string; slug?: string } | string>;
  compatibleProducts?: Array<{ id: string; name?: string } | string>;
}

interface BatteryComplianceGlobal {
  manufacturer?: {
    companyName?: string;
    legalEntity?: string;
    euAddress?: string;
    website?: string;
    contactEmail?: string;
  };
  wasteManagement?: {
    wastePrevention?: string;
    separateCollection?: string;
    collectionSchemes?: string;
    safetyInstructions?: string;
    labelsAndSymbols?: string;
    environmentalImpact?: string;
  };
  additionalNotes?: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  portable: 'Portable Battery',
  industrial_under_2kwh: 'Industrial Battery (≤ 2 kWh)',
  lmt: 'LMT Battery',
  sli: 'SLI Battery',
};

const DEFAULT_WASTE_INFO = {
  wastePrevention:
    'End-users can help reduce battery waste by operating and storing emergency luminaires and battery packs within rated ambient temperatures, completing recommended commissioning and periodic functional tests, and replacing batteries only at end of service life or when capacity falls below rated emergency duration.',
  separateCollection:
    'Waste batteries must NOT be disposed of as unsorted municipal waste. End-users are legally required to collect waste batteries separately from household or general commercial waste so that hazardous materials are safely controlled and valuable materials can be recycled.',
  collectionSchemes:
    'Spent emergency lighting batteries can be returned free of charge to authorized municipal collection points, commercial WEEE/battery take-back schemes, electrical wholesalers, or designated MEGAMAN® distribution partners for environmentally sound recycling and recovery.',
  safetyInstructions:
    'Before removal or disposal, disconnect the luminaire from mains power. Do not disassemble, puncture, crush, incinerate, or expose battery packs to temperatures above rated limits. Insulate exposed leads or terminals with non-conductive tape to prevent short circuits during storage and transport.',
  labelsAndSymbols:
    'The crossed-out wheeled bin symbol indicates that the battery must be collected separately and not placed in unsorted municipal waste. The CE marking confirms conformity with applicable EU legislation, and the QR code provides direct access to statutory battery compliance and safety information.',
  environmentalImpact:
    'Batteries contain active chemical substances, electrolytes, and metals (such as lithium compounds, phosphates, copper, and aluminum) that can pose fire, chemical burn, or environmental contamination risks if crushed, burned, or landfilled. Proper separate collection and recycling prevent soil and water pollution.',
};

function getMediaUrl(media: MediaDoc | string | null | undefined): string | null {
  if (!media) return null;
  const baseUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';
  if (typeof media === 'string') {
    if (media.startsWith('http') || media.startsWith('//')) return media;
    return `${baseUrl}/media/${media}`;
  }
  if (media.url) {
    if (media.url.startsWith('http') || media.url.startsWith('//')) return media.url;
    return `${baseUrl}${media.url.startsWith('/') ? media.url : '/' + media.url}`;
  }
  if (media.filename) {
    return `${baseUrl}/media/${media.filename}`;
  }
  return null;
}

async function getBatteryByCode(code: string): Promise<BatteryDoc | null> {
  try {
    let decodedCode = code;
    try {
      decodedCode = decodeURIComponent(code);
    } catch {
      decodedCode = code;
    }

    const payloadUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';
    const exactRes = await fetch(
      `${payloadUrl}/api/batteries?where[or][0][code][equals]=${encodeURIComponent(decodedCode)}&where[or][1][batteryModelNo][equals]=${encodeURIComponent(decodedCode)}&depth=2&limit=1`,
      { cache: 'no-store' }
    );
    if (exactRes.ok) {
      const data = await exactRes.json();
      if (data.docs?.[0]) return data.docs[0];
    }

    // Case-insensitive fallback
    const allRes = await fetch(
      `${payloadUrl}/api/batteries?where[status][equals]=published&depth=2&limit=200`,
      { cache: 'no-store' }
    );
    if (allRes.ok) {
      const allData = await allRes.json();
      const target = decodedCode.trim().toLowerCase();
      const found = (allData.docs || []).find(
        (b: BatteryDoc) =>
          (b.code || '').trim().toLowerCase() === target ||
          (b.batteryModelNo || '').trim().toLowerCase() === target
      );
      if (found) return found;
    }

    return null;
  } catch (err) {
    console.error('Error fetching battery by code:', err);
    return null;
  }
}

async function getBatteryComplianceSettings(): Promise<BatteryComplianceGlobal | null> {
  try {
    const payloadUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';
    const res = await fetch(`${payloadUrl}/api/globals/battery-compliance-settings`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.error('Error fetching battery compliance settings:', err);
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const battery = await getBatteryByCode(code);
  if (!battery || battery.status === 'draft') {
    return { title: 'Battery Not Found | MEGAMAN®' };
  }
  const displayCode = battery.batteryModelNo || battery.code;
  const displayTitle = battery.modelName || displayCode;
  return {
    title: `${displayCode}${battery.modelName ? ` — ${battery.modelName}` : ''} | Battery Information | MEGAMAN®`,
    description: `Regulation (EU) 2023/1542 battery compliance, technical specifications, EU Declaration of Conformity, and waste management information for MEGAMAN® ${displayTitle}.`,
  };
}

export default async function BatteryDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const [battery, settings] = await Promise.all([
    getBatteryByCode(code),
    getBatteryComplianceSettings(),
  ]);

  if (!battery || battery.status === 'draft') {
    notFound();
  }

  const companyName = settings?.manufacturer?.companyName || 'MEGAMAN®';
  const legalEntity =
    battery.manufacturerOverride?.legalEntity?.trim() ||
    settings?.manufacturer?.legalEntity?.trim() ||
    companyName;
  const euAddress =
    battery.manufacturerOverride?.euAddress?.trim() ||
    settings?.manufacturer?.euAddress?.trim() ||
    '';
  const website = settings?.manufacturer?.website?.trim() || 'https://megaman.cc';
  const contactEmail =
    battery.manufacturerOverride?.contactEmail?.trim() ||
    settings?.manufacturer?.contactEmail?.trim() ||
    'info@megaman.cc';

  const manufacturerDisplay = [
    legalEntity,
    euAddress,
    [website, contactEmail].filter(Boolean).join(' · '),
  ]
    .filter(Boolean)
    .join('\n');

  const capacityEnergyDisplay = [
    battery.nominalVoltage,
    battery.capacityAh,
    battery.nominalEnergyWh,
  ]
    .filter(Boolean)
    .join(' / ') || '—';

  const displayCode = battery.batteryModelNo || battery.code;
  const annexViRows: Array<{ item: string; label: string; value: string }> = [
    { item: '1', label: 'Manufacturer / Importer Identity', value: manufacturerDisplay || 'MEGAMAN®' },
    {
      item: '2',
      label: 'Battery Category & Model Identifier',
      value: [
        CATEGORY_LABELS[battery.batteryCategory] || battery.batteryCategory,
        battery.modelName || '',
        battery.iecDesignation ? `IEC: ${battery.iecDesignation}` : '',
        `Model No.: ${displayCode}`,
      ]
        .filter(Boolean)
        .join(' — '),
    },
    { item: '3', label: 'Place of Manufacture', value: battery.placeOfManufacture || '—' },
    {
      item: '4',
      label: 'Date of Manufacture',
      value: battery.dateOfManufacture || 'See MM/YYYY date printed on battery pack',
    },
    { item: '5', label: 'Weight', value: battery.weight || '—' },
    { item: '6', label: 'Nominal Voltage, Capacity & Energy', value: capacityEnergyDisplay },
    { item: '7', label: 'Chemistry', value: battery.chemistry || '—' },
    {
      item: '8',
      label: 'Hazardous Substances Present (other than Hg, Cd, Pb)',
      value: battery.hazardousSubstances || 'None above EU regulatory thresholds',
    },
    {
      item: '9',
      label: 'Usable Extinguishing Agent',
      value: battery.extinguishingAgent || 'Dry powder (Class D / ABC), CO₂, or water mist',
    },
    {
      item: '10',
      label: 'Critical Raw Materials (> 0.1% w/w)',
      value: battery.criticalRawMaterials || '—',
    },
  ];

  const additionalTechRows: Array<{ label: string; value: string }> = [
    ...(battery.maxCaseTemp ? [{ label: 'Max. Case Temperature (tc)', value: battery.maxCaseTemp }] : []),
    ...(battery.dimensions ? [{ label: 'Dimensions (mm)', value: battery.dimensions }] : []),
    ...(battery.wiringSpec ? [{ label: 'Wiring / Terminal Specification', value: battery.wiringSpec }] : []),
    ...(battery.safetyWarnings ? [{ label: 'Safety Warnings', value: battery.safetyWarnings }] : []),
  ];

  const euDocUrl = getMediaUrl(battery.euDeclarationOfConformity);
  const dueDiligenceUrl = getMediaUrl(battery.dueDiligenceReport);
  const sdsUrl = getMediaUrl(battery.safetyDataSheet);
  const batteryImageUrl = getMediaUrl(battery.image);

  const availableDocuments: Array<{
    key: string;
    category: string;
    title: string;
    subtitle?: string;
    url: string;
    buttonLabel: string;
  }> = [
    ...(euDocUrl
      ? [
          {
            key: 'eu-doc',
            category: 'Article 18',
            title: 'EU Declaration of Conformity',
            subtitle: battery.euDocIssueDate ? `Issued: ${battery.euDocIssueDate}` : undefined,
            url: euDocUrl,
            buttonLabel: 'Download EU DoC (PDF)',
          },
        ]
      : []),
    ...(dueDiligenceUrl
      ? [
          {
            key: 'due-diligence',
            category: 'Article 52(3)',
            title: 'Due Diligence Report',
            url: dueDiligenceUrl,
            buttonLabel: 'Download Report (PDF)',
          },
        ]
      : []),
    ...(sdsUrl
      ? [
          {
            key: 'sds',
            category: 'Safety',
            title: 'Safety Data Sheet (SDS)',
            url: sdsUrl,
            buttonLabel: 'Download SDS (PDF)',
          },
        ]
      : []),
    ...(battery.additionalDocuments || []).flatMap((doc, idx) => {
      const docUrl = getMediaUrl(doc.file);
      if (!docUrl || !doc.documentName) return [];
      return [
        {
          key: doc.id || `additional-${idx}`,
          category: 'Document',
          title: doc.documentName,
          url: docUrl,
          buttonLabel: doc.documentName,
        },
      ];
    }),
  ];

  if (battery.documentsOnly) {
    return (
      <div className="bg-[#fcfcfc] text-gray-900 min-h-screen pb-20">
        <div className="bg-white border-b border-gray-200 pt-24 pb-8 px-4 sm:px-6 md:px-12">
          <div className="max-w-5xl mx-auto">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-gray-500 font-mono mb-6">
              <Link href="/" className="hover:text-[#005288]">
                Home
              </Link>
              <span>/</span>
              <Link href="/batteries" className="hover:text-[#005288]">
                Battery Information
              </Link>
              <span>/</span>
              <span className="text-[#005288] font-semibold">{displayCode}</span>
            </nav>

            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="font-mono text-xs font-bold px-2.5 py-1 bg-[#005288] text-white">
                {displayCode}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
              {battery.modelName || displayCode}
            </h1>
          </div>
        </div>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 md:px-12 pt-8">
          <section aria-labelledby="available-docs-heading">
            <h2
              id="available-docs-heading"
              className="text-base sm:text-lg font-bold text-[#005288] border-b-2 border-[#005288] pb-2 mb-4"
            >
              Available Documents
            </h2>
            {availableDocuments.length === 0 ? (
              <div className="bg-white border border-gray-200 p-8 text-center text-sm text-gray-500">
                No documents currently available for download.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {availableDocuments.map((doc) => (
                  <div
                    key={doc.key}
                    className="bg-white border border-gray-200 p-5 flex flex-col justify-between"
                  >
                    <div>
                      <p className="text-xs font-mono text-[#009fe3] font-bold uppercase mb-1">
                        {doc.category}
                      </p>
                      <h3 className="text-sm font-bold text-gray-900 mb-1">{doc.title}</h3>
                      {doc.subtitle && <p className="text-xs text-gray-500 mb-3">{doc.subtitle}</p>}
                    </div>
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex items-center justify-center px-4 py-2.5 bg-[#005288] text-white text-xs font-semibold hover:bg-[#003c64] transition-colors"
                    >
                      {doc.buttonLabel}
                    </a>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    );
  }

  const waste = {
    wastePrevention: settings?.wasteManagement?.wastePrevention || DEFAULT_WASTE_INFO.wastePrevention,
    separateCollection: settings?.wasteManagement?.separateCollection || DEFAULT_WASTE_INFO.separateCollection,
    collectionSchemes: settings?.wasteManagement?.collectionSchemes || DEFAULT_WASTE_INFO.collectionSchemes,
    safetyInstructions: settings?.wasteManagement?.safetyInstructions || DEFAULT_WASTE_INFO.safetyInstructions,
    labelsAndSymbols: settings?.wasteManagement?.labelsAndSymbols || DEFAULT_WASTE_INFO.labelsAndSymbols,
    environmentalImpact: settings?.wasteManagement?.environmentalImpact || DEFAULT_WASTE_INFO.environmentalImpact,
  };

  const families = (battery.compatibleFamilies || []).filter(
    (f): f is { id: string; name?: string; slug?: string } => typeof f === 'object' && f !== null
  );
  const products = (battery.compatibleProducts || []).filter(
    (p): p is { id: string; name?: string } => typeof p === 'object' && p !== null
  );

  return (
    <div className="bg-[#fcfcfc] text-gray-900 min-h-screen pb-20 print:bg-white print:pb-0">
      <style>{`
        @media print {
          body > header, body > footer, .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Top Breadcrumb & Actions */}
      <div className="bg-white border-b border-gray-200 pt-24 pb-8 px-4 sm:px-6 md:px-12 print:pt-4">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-gray-500 font-mono">
              <Link href="/" className="hover:text-[#005288]">
                Home
              </Link>
              <span>/</span>
              <Link href="/batteries" className="hover:text-[#005288]">
                Battery Information
              </Link>
              <span>/</span>
              <span className="text-[#005288] font-semibold">{displayCode}</span>
            </nav>
            <BatteryPrintButton />
          </div>

          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="font-mono text-xs font-bold px-2.5 py-1 bg-[#005288] text-white">
                  {displayCode}
                </span>
                <span className="text-xs font-semibold px-2.5 py-1 bg-[#009fe3]/10 text-[#005288] border border-[#009fe3]/30">
                  {CATEGORY_LABELS[battery.batteryCategory] || battery.batteryCategory}
                </span>
                <span className="text-xs font-mono px-2.5 py-1 bg-gray-100 text-gray-700 border border-gray-200">
                  Regulation (EU) 2023/1542
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
                {battery.modelName || displayCode}
              </h1>
              {battery.iecDesignation && (
                <p className="text-sm font-mono text-gray-600 mt-1">{battery.iecDesignation}</p>
              )}

              {/* Quick Spec Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
                <div className="bg-gray-50 border border-gray-200 p-3">
                  <span className="block text-[11px] uppercase tracking-wider text-gray-500 font-semibold">
                    Voltage
                  </span>
                  <span className="text-sm font-bold text-gray-900 mt-0.5 block">
                    {battery.nominalVoltage || '—'}
                  </span>
                </div>
                <div className="bg-gray-50 border border-gray-200 p-3">
                  <span className="block text-[11px] uppercase tracking-wider text-gray-500 font-semibold">
                    Capacity
                  </span>
                  <span className="text-sm font-bold text-gray-900 mt-0.5 block">
                    {battery.capacityAh || '—'}
                  </span>
                </div>
                <div className="bg-gray-50 border border-gray-200 p-3">
                  <span className="block text-[11px] uppercase tracking-wider text-gray-500 font-semibold">
                    Energy
                  </span>
                  <span className="text-sm font-bold text-gray-900 mt-0.5 block">
                    {battery.nominalEnergyWh || '—'}
                  </span>
                </div>
                <div className="bg-gray-50 border border-gray-200 p-3">
                  <span className="block text-[11px] uppercase tracking-wider text-gray-500 font-semibold">
                    Chemistry
                  </span>
                  <span className="text-sm font-bold text-gray-900 mt-0.5 block">
                    {battery.chemistry || '—'}
                  </span>
                </div>
              </div>
            </div>

            {batteryImageUrl && (
              <div className="w-full md:w-52 h-44 bg-white border border-gray-200 flex items-center justify-center p-3 shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={batteryImageUrl}
                  alt={`${displayCode} ${battery.modelName || ''}`.trim()}
                  className="max-w-full max-h-full object-contain"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 md:px-12 pt-8 space-y-10">
        {/* Section 1: Annex VI Part A */}
        <section aria-labelledby="annex-vi-heading">
          <h2
            id="annex-vi-heading"
            className="text-base sm:text-lg font-bold text-[#005288] border-b-2 border-[#005288] pb-2 mb-4"
          >
            1. General Battery Information (Annex VI, Part A)
          </h2>
          <div className="bg-white border border-gray-200 overflow-hidden">
            <table className="w-full text-left border-collapse text-sm">
              <tbody className="divide-y divide-gray-200">
                {annexViRows.map((row) => (
                  <tr key={row.item} className="align-top">
                    <th
                      scope="row"
                      className="py-3 px-4 bg-gray-50 font-semibold text-gray-700 w-2/5 sm:w-5/12 border-r border-gray-200"
                    >
                      <span className="font-mono text-xs text-[#009fe3] mr-2">#{row.item}</span>
                      {row.label}
                    </th>
                    <td className="py-3 px-4 text-gray-900 whitespace-pre-line">{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {additionalTechRows.length > 0 && (
            <div className="bg-white border border-gray-200 overflow-hidden mt-4">
              <table className="w-full text-left border-collapse text-sm">
                <tbody className="divide-y divide-gray-200">
                  {additionalTechRows.map((row) => (
                    <tr key={row.label} className="align-top">
                      <th
                        scope="row"
                        className="py-3 px-4 bg-gray-50 font-semibold text-gray-700 w-2/5 sm:w-5/12 border-r border-gray-200"
                      >
                        {row.label}
                      </th>
                      <td className="py-3 px-4 text-gray-900 whitespace-pre-line">{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Section 2: Compliance Documents */}
        <section aria-labelledby="compliance-docs-heading">
          <h2
            id="compliance-docs-heading"
            className="text-base sm:text-lg font-bold text-[#005288] border-b-2 border-[#005288] pb-2 mb-4"
          >
            2. Compliance Documentation
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-white border border-gray-200 p-5 flex flex-col justify-between">
              <div>
                <p className="text-xs font-mono text-[#009fe3] font-bold uppercase mb-1">Article 18</p>
                <h3 className="text-sm font-bold text-gray-900 mb-1">
                  EU Declaration of Conformity
                </h3>
                {battery.euDocIssueDate && (
                  <p className="text-xs text-gray-500 mb-3">Issued: {battery.euDocIssueDate}</p>
                )}
              </div>
              {euDocUrl ? (
                <a
                  href={euDocUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center justify-center px-4 py-2.5 bg-[#005288] text-white text-xs font-semibold hover:bg-[#003c64] transition-colors"
                >
                  Download EU DoC (PDF)
                </a>
              ) : (
                <span className="mt-3 text-xs text-gray-500 italic">
                  Document pending upload — contact {contactEmail}
                </span>
              )}
            </div>

            {dueDiligenceUrl && (
              <div className="bg-white border border-gray-200 p-5 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-mono text-[#009fe3] font-bold uppercase mb-1">Article 52(3)</p>
                  <h3 className="text-sm font-bold text-gray-900 mb-3">Due Diligence Report</h3>
                </div>
                <a
                  href={dueDiligenceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center justify-center px-4 py-2.5 bg-[#005288] text-white text-xs font-semibold hover:bg-[#003c64] transition-colors"
                >
                  Download Report (PDF)
                </a>
              </div>
            )}

            {sdsUrl && (
              <div className="bg-white border border-gray-200 p-5 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-mono text-[#009fe3] font-bold uppercase mb-1">Safety</p>
                  <h3 className="text-sm font-bold text-gray-900 mb-3">Safety Data Sheet (SDS)</h3>
                </div>
                <a
                  href={sdsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center justify-center px-4 py-2.5 border border-[#005288] text-[#005288] text-xs font-semibold hover:bg-[#005288] hover:text-white transition-colors"
                >
                  Download SDS (PDF)
                </a>
              </div>
            )}

            {(battery.additionalDocuments || []).map((doc, idx) => {
              const docUrl = getMediaUrl(doc.file);
              if (!docUrl || !doc.documentName) return null;
              return (
                <div key={doc.id || idx} className="bg-white border border-gray-200 p-5 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-mono text-[#009fe3] font-bold uppercase mb-1">Document</p>
                    <h3 className="text-sm font-bold text-gray-900 mb-3">{doc.documentName}</h3>
                  </div>
                  <a
                    href={docUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center justify-center px-4 py-2.5 bg-[#005288] text-white text-xs font-semibold hover:bg-[#003c64] transition-colors"
                  >
                    {doc.documentName}
                  </a>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 3: Article 74(1) Waste Battery Management */}
        <section aria-labelledby="waste-management-heading">
          <h2
            id="waste-management-heading"
            className="text-base sm:text-lg font-bold text-[#005288] border-b-2 border-[#005288] pb-2 mb-4"
          >
            3. Waste Battery Prevention &amp; Management (Article 74(1))
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { code: '74(1)(a)', title: 'Role of End-Users in Waste Prevention', body: waste.wastePrevention },
              { code: '74(1)(b)', title: 'Separate Collection & Disposal Prohibition', body: waste.separateCollection },
              { code: '74(1)(c)', title: 'Take-Back, Collection & Recycling Schemes', body: waste.collectionSchemes },
              { code: '74(1)(d)', title: 'Safe Handling & Storage of Waste Batteries', body: waste.safetyInstructions },
              { code: '74(1)(e)', title: 'Meaning of Labels & Symbols', body: waste.labelsAndSymbols },
              { code: '74(1)(f)', title: 'Environmental & Health Impact of Substances', body: waste.environmentalImpact },
            ].map((item) => (
              <div key={item.code} className="bg-white border border-gray-200 p-5">
                <p className="text-[11px] font-mono font-bold text-[#009fe3] mb-1">
                  Article {item.code}
                </p>
                <h3 className="text-sm font-bold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-xs sm:text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                  {item.body}
                </p>
              </div>
            ))}
          </div>

          {/* Regulatory Symbols Legend */}
          <div className="bg-white border border-gray-200 p-5 mt-4 flex flex-wrap items-center gap-8">
            <div className="flex items-center gap-3">
              <svg
                viewBox="0 0 64 64"
                className="w-12 h-12 text-gray-900 shrink-0"
                aria-hidden="true"
              >
                <rect x="20" y="16" width="24" height="32" fill="none" stroke="currentColor" strokeWidth="2.5" />
                <line x1="17" y1="16" x2="47" y2="16" stroke="currentColor" strokeWidth="2.5" />
                <line x1="27" y1="12" x2="37" y2="12" stroke="currentColor" strokeWidth="2.5" />
                <circle cx="22" cy="50" r="3" fill="none" stroke="currentColor" strokeWidth="2" />
                <line x1="12" y1="12" x2="52" y2="52" stroke="currentColor" strokeWidth="2.5" />
                <line x1="52" y1="12" x2="12" y2="52" stroke="currentColor" strokeWidth="2.5" />
              </svg>
              <div className="text-xs">
                <p className="font-bold text-gray-900">Separate Collection</p>
                <p className="text-gray-600">Do not dispose in unsorted municipal waste.</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-2xl font-bold tracking-tight text-gray-900 font-sans border border-gray-300 px-3 py-1">
                CE
              </span>
              <div className="text-xs">
                <p className="font-bold text-gray-900">EU Conformity</p>
                <p className="text-gray-600">Compliant with Regulation (EU) 2023/1542.</p>
              </div>
            </div>
          </div>

          {settings?.additionalNotes && (
            <p className="text-xs text-gray-600 mt-4 leading-relaxed whitespace-pre-line">
              {settings.additionalNotes}
            </p>
          )}
        </section>

        {/* Section 4: Compatible Luminaires */}
        {(families.length > 0 || products.length > 0) && (
          <section aria-labelledby="compatible-luminaires-heading">
            <h2
              id="compatible-luminaires-heading"
              className="text-base sm:text-lg font-bold text-[#005288] border-b-2 border-[#005288] pb-2 mb-4"
            >
              4. Compatible MEGAMAN<sup>®</sup> Luminaires
            </h2>
            <div className="bg-white border border-gray-200 p-5 space-y-4">
              {families.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                    Luminaire Families
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {families.map((fam) => (
                      <Link
                        key={fam.id}
                        href={`/families/${encodeURIComponent(fam.slug || fam.id)}`}
                        className="px-3 py-1.5 text-xs font-semibold bg-gray-50 border border-gray-300 text-[#005288] hover:bg-[#005288] hover:text-white transition-colors"
                      >
                        {fam.name || fam.slug || fam.id}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {products.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                    Compatible Models
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {products.map((prod) => (
                      <span
                        key={prod.id}
                        className="px-3 py-1 text-xs font-mono bg-gray-50 border border-gray-200 text-gray-800"
                      >
                        {prod.name || prod.id}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
