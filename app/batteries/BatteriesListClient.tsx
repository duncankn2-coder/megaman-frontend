'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBatteryFull, faSearch, faArrowRight, faFilePdf } from '@fortawesome/free-solid-svg-icons';

export interface BatterySummaryItem {
  id: string;
  code: string;
  batteryModelNo?: string;
  modelName?: string;
  iecDesignation?: string;
  batteryCategory: string;
  chemistry?: string;
  nominalVoltage?: string;
  capacityAh?: string;
  nominalEnergyWh?: string;
  euDeclarationOfConformity?: { url?: string; filename?: string } | string | null;
  compatibleFamilies?: Array<{ id: string; name?: string; slug?: string } | string>;
  compatibleProducts?: Array<{ id: string; name?: string } | string>;
}

const CATEGORY_LABELS: Record<string, string> = {
  portable: 'Portable Battery',
  industrial_under_2kwh: 'Industrial Battery (≤ 2 kWh)',
  lmt: 'LMT Battery',
  sli: 'SLI Battery',
};

export default function BatteriesListClient({
  batteries,
}: {
  batteries: BatterySummaryItem[];
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = useMemo(() => {
    const present = Array.from(new Set(batteries.map((b) => b.batteryCategory).filter(Boolean)));
    return present;
  }, [batteries]);

  const filteredBatteries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return batteries.filter((battery) => {
      if (selectedCategory !== 'all' && battery.batteryCategory !== selectedCategory) {
        return false;
      }
      if (!q) return true;

      const familyNames = (battery.compatibleFamilies || [])
        .map((f) => (typeof f === 'object' && f ? f.name || '' : ''))
        .join(' ')
        .toLowerCase();
      const productNames = (battery.compatibleProducts || [])
        .map((p) => (typeof p === 'object' && p ? p.name || '' : ''))
        .join(' ')
        .toLowerCase();

      const displayCode = (battery.batteryModelNo || battery.code || '').toLowerCase();
      return (
        displayCode.includes(q) ||
        (battery.modelName || '').toLowerCase().includes(q) ||
        (battery.iecDesignation || '').toLowerCase().includes(q) ||
        (battery.chemistry || '').toLowerCase().includes(q) ||
        familyNames.includes(q) ||
        productNames.includes(q)
      );
    });
  }, [batteries, searchQuery, selectedCategory]);

  return (
    <div className="bg-[#fcfcfc] text-gray-800 min-h-screen pb-24">
      {/* Corporate Header */}
      <section className="bg-white border-b border-gray-200 pt-28 pb-12 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-2 text-xs text-gray-400 font-mono mb-4">
            <Link href="/" className="hover:text-[#005288] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span>Resources</span>
            <span>/</span>
            <span className="text-[#005288] font-semibold">Battery Information</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="inline-block text-[11px] font-bold tracking-[0.2em] text-[#009fe3] uppercase mb-2">
                Regulation (EU) 2023/1542 Compliance
              </span>
              <h1 className="text-3xl md:text-4xl font-bold text-[#005288] tracking-tight">
                Battery Information
              </h1>
              <p className="text-sm text-gray-600 mt-3 max-w-2xl leading-relaxed">
                Access statutory battery specifications, EU Declarations of Conformity, and waste battery
                prevention and recycling guidance for MEGAMAN<sup>®</sup> emergency lighting battery packs.
              </p>
            </div>
            <div className="text-xs font-mono text-gray-500 bg-gray-50 border border-gray-200 px-4 py-2.5 self-start md:self-auto">
              {batteries.length} {batteries.length === 1 ? 'Battery Model' : 'Battery Models'}
            </div>
          </div>
        </div>
      </section>

      {/* Filters & Directory */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 pt-10">
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between mb-8">
          {/* Search Input */}
          <div className="relative w-full md:max-w-md">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by battery code (e.g. LA11158), model, chemistry..."
              aria-label="Search batteries"
              className="w-full bg-white border border-gray-300 text-gray-800 text-sm pl-10 pr-4 py-2.5 focus:outline-none focus:border-[#005288] focus:ring-1 focus:ring-[#005288] transition-all placeholder:text-gray-400"
            />
            <FontAwesomeIcon
              icon={faSearch}
              className="absolute left-3.5 top-3.5 text-gray-400 text-sm"
            />
          </div>

          {/* Category Filter Pills */}
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-[#005288] text-white border-[#005288]'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-[#005288]'
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#005288] text-white border-[#005288]'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-[#005288]'
                  }`}
                >
                  {CATEGORY_LABELS[cat] || cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Battery Cards / Empty State */}
        {batteries.length === 0 ? (
          <div className="bg-white border border-gray-200 p-12 text-center">
            <FontAwesomeIcon icon={faBatteryFull} className="text-gray-300 text-4xl mb-4" />
            <h2 className="text-lg font-semibold text-gray-800 mb-2">No Battery Models Published Yet</h2>
            <p className="text-sm text-gray-500 max-w-md mx-auto">
              Battery compliance records added and published in the MEGAMAN<sup>®</sup> CMS will appear here
              and become accessible via their dedicated QR code URLs.
            </p>
          </div>
        ) : filteredBatteries.length === 0 ? (
          <div className="bg-white border border-gray-200 p-12 text-center">
            <p className="text-sm text-gray-500">No battery models match your search criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBatteries.map((battery) => {
              const displayCode = battery.batteryModelNo || battery.code;
              const hasDoc = Boolean(battery.euDeclarationOfConformity);
              const specsSummary = [
                battery.nominalVoltage,
                battery.capacityAh,
                battery.nominalEnergyWh,
                battery.chemistry,
              ]
                .filter(Boolean)
                .join(' · ');

              return (
                <Link
                  key={battery.id}
                  href={`/batteries/${encodeURIComponent(displayCode)}`}
                  className="group bg-white border border-gray-200 hover:border-[#005288] hover:shadow-md transition-all p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="inline-block font-mono text-xs font-bold px-2.5 py-1 bg-[#005288]/10 text-[#005288]">
                        {displayCode}
                      </span>
                      <span className="text-[11px] font-medium text-gray-500">
                        {CATEGORY_LABELS[battery.batteryCategory] || battery.batteryCategory}
                      </span>
                    </div>

                    <h2 className="text-base font-bold text-gray-900 group-hover:text-[#005288] transition-colors mb-1.5">
                      {battery.modelName || displayCode}
                    </h2>

                    {battery.iecDesignation && (
                      <p className="text-xs font-mono text-gray-500 mb-3">{battery.iecDesignation}</p>
                    )}

                    {specsSummary && (
                      <p className="text-xs text-gray-600 leading-relaxed mb-4">{specsSummary}</p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 text-gray-500">
                      {hasDoc && (
                        <>
                          <FontAwesomeIcon icon={faFilePdf} className="text-[#009fe3]" />
                          <span>EU DoC Available</span>
                        </>
                      )}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#005288] group-hover:translate-x-0.5 transition-transform">
                      View Details
                      <FontAwesomeIcon icon={faArrowRight} className="text-[11px]" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
