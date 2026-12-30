'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';

export interface XchangeLightSourceItem {
  id?: string;
  moduleCode: string;
  moduleName?: string;
  notes?: string;
  imageUrl?: string | null;
  datasheetUrl?: string | null;
  productUrl?: string | null;
}

export interface XchangeManualItem {
  id?: string;
  title: string;
  fileUrl: string;
  notes?: string;
}

export interface XchangeDriverItem {
  id?: string;
  driverModel: string;
  driverSpecs?: string;
  fileUrl?: string | null;
}

export interface XchangeModelEntry {
  id?: string;
  modelNo: string;
  modelSummary?: string;
  compatibleLightSources: XchangeLightSourceItem[];
  userManuals: XchangeManualItem[];
  replacementDrivers: XchangeDriverItem[];
}

export interface XchangeSeriesPortalData {
  id: string;
  slug: string;
  seriesName: string;
  subtitle?: string;
  badgeText?: string;
  imageUrl?: string | null;
  models: XchangeModelEntry[];
}

type PortalTab = 'light-sources' | 'user-manual' | 'driver';

export default function XchangePortalClient({
  series,
}: {
  series: XchangeSeriesPortalData;
}) {
  const [selectedModelIndex, setSelectedModelIndex] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<PortalTab>('light-sources');

  const selectedModel = useMemo(
    () => series.models[selectedModelIndex] || series.models[0] || null,
    [series.models, selectedModelIndex]
  );

  const hasDrivers = Boolean(selectedModel && selectedModel.replacementDrivers.length > 0);

  const handleModelChange = (idx: number) => {
    setSelectedModelIndex(idx);
    const nextModel = series.models[idx];
    if (activeTab === 'driver' && (!nextModel || nextModel.replacementDrivers.length === 0)) {
      setActiveTab('light-sources');
    }
  };

  return (
    <div className="min-h-screen bg-[#fcfcfc] text-gray-900 pb-20">
      {/* Header Band aligned with MEGAMAN site pages */}
      <div className="bg-white border-b border-gray-200 pt-24 pb-8 px-4 sm:px-6 md:px-12">
        <div className="max-w-3xl mx-auto">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-gray-500 font-mono mb-6">
            <Link href="/" className="hover:text-[#005288] transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/xchange" className="hover:text-[#005288] transition-colors">
              Xchange Info
            </Link>
            <span>/</span>
            <span className="text-[#005288] font-semibold">{series.seriesName}</span>
          </nav>

          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold tracking-[0.18em] text-[#009fe3] uppercase">
                Luminaire Service Portal
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#005288] mt-1 tracking-tight">
                {series.seriesName}
              </h1>
              {series.subtitle && (
                <p className="text-sm text-gray-600 mt-1">{series.subtitle}</p>
              )}
              {selectedModel && (
                <p className="text-xs text-gray-500 mt-1.5 font-mono">
                  Model: {selectedModel.modelNo}
                  {selectedModel.modelSummary ? ` · ${selectedModel.modelSummary}` : ''}
                </p>
              )}
              {series.badgeText && (
                <span className="inline-block mt-3 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {series.badgeText}
                </span>
              )}
            </div>

            {series.imageUrl && (
              <div className="w-24 h-24 bg-white border border-gray-200 p-2 shrink-0 flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={series.imageUrl}
                  alt={series.seriesName}
                  className="max-w-full max-h-full object-contain"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Service Portal Content */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 md:px-12 pt-8">
        <div className="bg-white border border-gray-200 shadow-sm p-6 sm:p-8">
          {/* Model No. Selector Dashboard */}
          {series.models.length > 0 && (
            <div className="pb-6 border-b border-gray-200">
              <label
                htmlFor="xchange-model-select"
                className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2"
              >
                Select Model No.
              </label>

              <select
                id="xchange-model-select"
                value={selectedModelIndex}
                onChange={(e) => handleModelChange(Number(e.target.value))}
                className="w-full bg-white border border-gray-300 text-gray-900 text-sm font-mono px-4 py-3 focus:outline-none focus:border-[#005288] focus:ring-1 focus:ring-[#005288] cursor-pointer"
              >
                {series.models.map((m, idx) => (
                  <option key={m.id || `${m.modelNo}-${idx}`} value={idx}>
                    {m.modelNo}
                    {m.modelSummary ? ` — ${m.modelSummary}` : ''}
                  </option>
                ))}
              </select>

              {series.models.length > 1 && series.models.length <= 12 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {series.models.map((m, idx) => {
                    const isSelected = idx === selectedModelIndex;
                    return (
                      <button
                        key={m.id || `pill-${m.modelNo}-${idx}`}
                        type="button"
                        onClick={() => handleModelChange(idx)}
                        className={`px-3 py-1.5 text-xs font-mono font-semibold border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#005288] border-[#005288] text-white'
                            : 'bg-gray-50 border-gray-300 text-gray-700 hover:border-[#005288] hover:text-[#005288]'
                        }`}
                      >
                        {m.modelNo}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* How can we help? Action Buttons */}
          <div className="mt-6">
            <h2 className="text-sm font-bold text-[#005288] uppercase tracking-wider mb-3">
              How can we help?
            </h2>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setActiveTab('light-sources')}
                className={`w-full flex items-center justify-between px-4 py-3.5 border text-left transition-all cursor-pointer ${
                  activeTab === 'light-sources'
                    ? 'bg-[#005288] border-[#005288] text-white shadow-sm'
                    : 'bg-gray-50 border-gray-200 text-gray-800 hover:border-[#005288]'
                }`}
              >
                <span className="flex items-center gap-3 font-semibold text-sm sm:text-base">
                  <span aria-hidden="true">💡</span>
                  <span>Compatible Light Sources</span>
                </span>
                {selectedModel && (
                  <span
                    className={`text-xs font-mono px-2.5 py-0.5 rounded-full ${
                      activeTab === 'light-sources'
                        ? 'bg-white/20 text-white'
                        : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    {selectedModel.compatibleLightSources.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('user-manual')}
                className={`w-full flex items-center justify-between px-4 py-3.5 border text-left transition-all cursor-pointer ${
                  activeTab === 'user-manual'
                    ? 'bg-[#005288] border-[#005288] text-white shadow-sm'
                    : 'bg-gray-50 border-gray-200 text-gray-800 hover:border-[#005288]'
                }`}
              >
                <span className="flex items-center gap-3 font-semibold text-sm sm:text-base">
                  <span aria-hidden="true">📖</span>
                  <span>User Manual</span>
                </span>
                {selectedModel && (
                  <span
                    className={`text-xs font-mono px-2.5 py-0.5 rounded-full ${
                      activeTab === 'user-manual'
                        ? 'bg-white/20 text-white'
                        : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    {selectedModel.userManuals.length}
                  </span>
                )}
              </button>

              {hasDrivers && (
                <button
                  type="button"
                  onClick={() => setActiveTab('driver')}
                  className={`w-full flex items-center justify-between px-4 py-3.5 border text-left transition-all cursor-pointer ${
                    activeTab === 'driver'
                      ? 'bg-[#005288] border-[#005288] text-white shadow-sm'
                      : 'bg-gray-50 border-gray-200 text-gray-800 hover:border-[#005288]'
                  }`}
                >
                  <span className="flex items-center gap-3 font-semibold text-sm sm:text-base">
                    <span aria-hidden="true">⚡</span>
                    <span>Replacement Driver</span>
                  </span>
                  <span
                    className={`text-xs font-mono px-2.5 py-0.5 rounded-full ${
                      activeTab === 'driver'
                        ? 'bg-white/20 text-white'
                        : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    {selectedModel?.replacementDrivers.length}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Active Section Details Panel */}
          <div className="mt-6 bg-gray-50 border border-gray-200 p-5">
            {activeTab === 'light-sources' && (
              <div>
                <h3 className="text-sm font-bold text-[#005288] mb-3">
                  Compatible Light Sources
                  {selectedModel ? ` — ${selectedModel.modelNo}` : ''}
                </h3>
                {!selectedModel || selectedModel.compatibleLightSources.length === 0 ? (
                  <p className="text-xs text-gray-500">
                    No compatible Xchange modules listed for this model yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {selectedModel.compatibleLightSources.map((mod, idx) => (
                      <div
                        key={mod.id || `mod-${idx}`}
                        className="bg-white border border-gray-200 p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            {mod.productUrl ? (
                              <Link
                                href={mod.productUrl}
                                className="inline-flex items-center gap-1.5 text-sm font-bold font-mono text-[#005288] hover:text-[#009fe3] underline underline-offset-2 transition-colors"
                              >
                                <span>{mod.moduleCode}</span>
                                <span aria-hidden="true" className="text-xs">↗</span>
                              </Link>
                            ) : (
                              <p className="text-sm font-bold font-mono text-[#005288]">
                                {mod.moduleCode}
                              </p>
                            )}
                            {mod.moduleName && (
                              <p className="text-xs text-gray-600 mt-1">{mod.moduleName}</p>
                            )}
                            {mod.notes && (
                              <p className="text-xs text-gray-500 mt-2 whitespace-pre-line leading-relaxed">
                                {mod.notes}
                              </p>
                            )}
                          </div>
                          {mod.imageUrl && (
                            <div className="w-16 h-16 bg-white border border-gray-200 p-1 shrink-0 flex items-center justify-center">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={mod.imageUrl}
                                alt={mod.moduleCode}
                                className="max-w-full max-h-full object-contain"
                              />
                            </div>
                          )}
                        </div>

                        {mod.datasheetUrl && (
                          <a
                            href={mod.datasheetUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-3 inline-flex items-center justify-center px-3.5 py-2 bg-[#005288] hover:bg-[#003c64] text-white text-xs font-semibold transition-colors"
                          >
                            View Module Datasheet (PDF)
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'user-manual' && (
              <div>
                <h3 className="text-sm font-bold text-[#005288] mb-3">
                  User Manual
                  {selectedModel ? ` — ${selectedModel.modelNo}` : ''}
                </h3>
                {!selectedModel || selectedModel.userManuals.length === 0 ? (
                  <p className="text-xs text-gray-500">
                    No user manual uploaded for this model yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {selectedModel.userManuals.map((manual, idx) => (
                      <div
                        key={manual.id || `manual-${idx}`}
                        className="bg-white border border-gray-200 p-4"
                      >
                        <p className="text-sm font-semibold text-gray-900">{manual.title}</p>
                        {manual.notes && (
                          <p className="text-xs text-gray-600 mt-1.5 whitespace-pre-line leading-relaxed">
                            {manual.notes}
                          </p>
                        )}
                        <a
                          href={manual.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 w-full inline-flex items-center justify-center px-4 py-2.5 bg-[#005288] hover:bg-[#003c64] text-white text-xs font-semibold transition-colors"
                        >
                          Download {manual.title} (PDF)
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'driver' && selectedModel && (
              <div>
                <h3 className="text-sm font-bold text-[#005288] mb-3">
                  Replacement Driver — {selectedModel.modelNo}
                </h3>
                <div className="space-y-3">
                  {selectedModel.replacementDrivers.map((drv, idx) => (
                    <div
                      key={drv.id || `drv-${idx}`}
                      className="bg-white border border-gray-200 p-4"
                    >
                      <p className="text-sm font-bold font-mono text-[#005288]">{drv.driverModel}</p>
                      {drv.driverSpecs && (
                        <p className="text-xs text-gray-600 mt-1">{drv.driverSpecs}</p>
                      )}
                      {drv.fileUrl && (
                        <a
                          href={drv.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 inline-flex items-center justify-center px-3.5 py-2 bg-[#005288] hover:bg-[#003c64] text-white text-xs font-semibold transition-colors"
                        >
                          Download Driver Info (PDF)
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
