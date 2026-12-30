'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch, faArrowRight, faLightbulb } from '@fortawesome/free-solid-svg-icons';

export interface XchangeSeriesSummary {
  id: string;
  slug: string;
  seriesName: string;
  subtitle?: string;
  badgeText?: string;
  imageUrl?: string | null;
  modelNos: string[];
}

export default function XchangeListClient({
  seriesList,
}: {
  seriesList: XchangeSeriesSummary[];
}) {
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return seriesList;
    return seriesList.filter((item) => {
      const modelsJoined = item.modelNos.join(' ').toLowerCase();
      return (
        item.seriesName.toLowerCase().includes(q) ||
        (item.subtitle || '').toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        modelsJoined.includes(q)
      );
    });
  }, [seriesList, searchQuery]);

  return (
    <div className="bg-[#fcfcfc] text-gray-800 min-h-screen pb-24">
      <section className="bg-white border-b border-gray-200 pt-28 pb-12 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-2 text-xs text-gray-400 font-mono mb-4">
            <Link href="/" className="hover:text-[#005288] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span>Resources</span>
            <span>/</span>
            <span className="text-[#005288] font-semibold">Xchange Info</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="inline-block text-[11px] font-bold tracking-[0.2em] text-[#009fe3] uppercase mb-2">
                Luminaire Service Portal
              </span>
              <h1 className="text-3xl md:text-4xl font-bold text-[#005288] tracking-tight">
                Xchange Info
              </h1>
              <p className="text-sm text-gray-600 mt-3 max-w-2xl leading-relaxed">
                Select an Xchange luminaire series to find compatible replaceable light source modules,
                user manuals, and technical service documentation.
              </p>
            </div>
            <div className="text-xs font-mono text-gray-500 bg-gray-50 border border-gray-200 px-4 py-2.5 self-start md:self-auto">
              {seriesList.length} {seriesList.length === 1 ? 'Series' : 'Series'}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 md:px-12 pt-10">
        <div className="relative w-full md:max-w-md mb-8">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by series (e.g. Milena Xchange) or Model No. (e.g. FDL78000)..."
            aria-label="Search Xchange series"
            className="w-full bg-white border border-gray-300 text-gray-800 text-sm pl-10 pr-4 py-2.5 focus:outline-none focus:border-[#005288] focus:ring-1 focus:ring-[#005288] transition-all placeholder:text-gray-400"
          />
          <FontAwesomeIcon
            icon={faSearch}
            className="absolute left-3.5 top-3.5 text-gray-400 text-sm"
          />
        </div>

        {seriesList.length === 0 ? (
          <div className="bg-white border border-gray-200 p-12 text-center">
            <FontAwesomeIcon icon={faLightbulb} className="text-gray-300 text-4xl mb-4" />
            <h2 className="text-lg font-semibold text-gray-800 mb-2">No Xchange Series Published Yet</h2>
            <p className="text-sm text-gray-500 max-w-md mx-auto">
              Xchange series pages created and published in the MEGAMAN<sup>®</sup> CMS will appear here
              and become accessible via their QR code URLs.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-gray-200 p-12 text-center">
            <p className="text-sm text-gray-500">No Xchange series match your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => (
              <Link
                key={item.id}
                href={`/xchange/${encodeURIComponent(item.slug)}`}
                className="group bg-white border border-gray-200 hover:border-[#005288] hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
              >
                <div>
                  {item.imageUrl && (
                    <div className="w-full h-44 bg-gray-50 border-b border-gray-100 flex items-center justify-center p-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imageUrl}
                        alt={item.seriesName}
                        className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    {item.badgeText && (
                      <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 mb-3">
                        {item.badgeText}
                      </span>
                    )}
                    <h2 className="text-lg font-bold text-gray-900 group-hover:text-[#005288] transition-colors">
                      {item.seriesName}
                    </h2>
                    {item.subtitle && (
                      <p className="text-xs text-gray-500 mt-1">{item.subtitle}</p>
                    )}

                    {item.modelNos.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {item.modelNos.slice(0, 5).map((m) => (
                          <span
                            key={m}
                            className="text-[11px] font-mono px-2 py-0.5 bg-gray-100 text-gray-700 border border-gray-200"
                          >
                            {m}
                          </span>
                        ))}
                        {item.modelNos.length > 5 && (
                          <span className="text-[11px] font-mono px-2 py-0.5 text-gray-500">
                            +{item.modelNos.length - 5} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between text-xs">
                  <span className="text-gray-500 font-mono">
                    {item.modelNos.length} {item.modelNos.length === 1 ? 'Model' : 'Models'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#005288] group-hover:translate-x-0.5 transition-transform">
                    Open Service Portal
                    <FontAwesomeIcon icon={faArrowRight} className="text-[11px]" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
