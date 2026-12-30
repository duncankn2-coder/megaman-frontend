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
  technicalSupport: {
    email?: string;
    phone?: string;
    website?: string;
    notes?: string;
  };
}

type PortalTab = 'light-sources' | 'user-manual' | 'driver' | 'support';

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
    <div className="min-h-screen bg-[#0a1320] text-slate-100 pt-24 pb-16 px-4 sm:px-6">
      <div className="max-w-lg mx-auto">
        {/* Back link */}
        <div className="mb-4 flex items-center justify-between text-xs text-slate-400">
          <Link href="/xchange" className="hover:text-[#38bdf8] transition-colors">
            ← All Xchange Series
          </Link>
          <span className="font-mono text-[11px] text-slate-500">MEGAMAN®</span>
        </div>

        {/* Main Mobile-First Service Portal Card */}
        <div className="rounded-3xl bg-[#111d2e] border border-slate-700/70 shadow-2xl p-6 sm:p-8">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold tracking-[0.18em] text-[#38bdf8] uppercase">
                Luminaire Service Portal
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1.5 tracking-tight">
                {series.seriesName}
              </h1>
              {series.subtitle && (
                <p className="text-sm text-slate-300 mt-1">{series.subtitle}</p>
              )}
              {selectedModel && (
                <p className="text-xs text-slate-400 mt-1.5 font-mono">
                  Model: {selectedModel.modelNo}
                  {selectedModel.modelSummary ? ` · ${selectedModel.modelSummary}` : ''}
                </p>
              )}
              {series.badgeText && (
                <span className="inline-block mt-3 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-200/90 text-emerald-950">
                  {series.badgeText}
                </span>
              )}
            </div>

            {series.imageUrl && (
              <div className="w-20 h-20 rounded-xl bg-white p-1.5 shrink-0 flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={series.imageUrl}
                  alt={series.seriesName}
                  className="max-w-full max-h-full object-contain"
                />
              </div>
            )}
          </div>

          {/* Model No. Selector Dashboard */}
          {series.models.length > 0 && (
            <div className="mt-6 pt-5 border-t border-slate-700/60">
              <label
                htmlFor="xchange-model-select"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2"
              >
                Select Model No.
              </label>

              <select
                id="xchange-model-select"
                value={selectedModelIndex}
                onChange={(e) => handleModelChange(Number(e.target.value))}
                className="w-full rounded-xl bg-[#18273c] border border-slate-600/80 text-white text-sm font-mono px-4 py-3 focus:outline-none focus:border-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8] cursor-pointer"
              >
                {series.models.map((m, idx) => (
                  <option key={m.id || `${m.modelNo}-${idx}`} value={idx}>
                    {m.modelNo}
                    {m.modelSummary ? ` — ${m.modelSummary}` : ''}
                  </option>
                ))}
              </select>

              {series.models.length > 1 && series.models.length <= 8 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {series.models.map((m, idx) => {
                    const isSelected = idx === selectedModelIndex;
                    return (
                      <button
                        key={m.id || `pill-${m.modelNo}-${idx}`}
                        type="button"
                        onClick={() => handleModelChange(idx)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#1d4ed8]/30 border-[#38bdf8] text-white'
                            : 'bg-[#18273c]/70 border-slate-700 text-slate-300 hover:border-slate-500'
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

          {/* How can we help? Action Cards */}
          <div className="mt-6">
            <h2 className="text-sm font-bold text-white mb-3">How can we help?</h2>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setActiveTab('light-sources')}
                className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  activeTab === 'light-sources'
                    ? 'bg-[#1d406b] border-[#38bdf8] text-white shadow-md'
                    : 'bg-[#1b293d] border-slate-700/80 text-slate-100 hover:border-slate-500'
                }`}
              >
                <span className="flex items-center gap-3 font-semibold text-sm sm:text-base">
                  <span aria-hidden="true">💡</span>
                  <span>Compatible Light Sources</span>
                </span>
                {selectedModel && (
                  <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-slate-900/50 text-slate-200">
                    {selectedModel.compatibleLightSources.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('user-manual')}
                className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  activeTab === 'user-manual'
                    ? 'bg-[#1d406b] border-[#38bdf8] text-white shadow-md'
                    : 'bg-[#1b293d] border-slate-700/80 text-slate-100 hover:border-slate-500'
                }`}
              >
                <span className="flex items-center gap-3 font-semibold text-sm sm:text-base">
                  <span aria-hidden="true">📖</span>
                  <span>User Manual</span>
                </span>
                {selectedModel && (
                  <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-slate-900/50 text-slate-200">
                    {selectedModel.userManuals.length}
                  </span>
                )}
              </button>

              {hasDrivers && (
                <button
                  type="button"
                  onClick={() => setActiveTab('driver')}
                  className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    activeTab === 'driver'
                      ? 'bg-[#1d406b] border-[#38bdf8] text-white shadow-md'
                      : 'bg-[#1b293d] border-slate-700/80 text-slate-100 hover:border-slate-500'
                  }`}
                >
                  <span className="flex items-center gap-3 font-semibold text-sm sm:text-base">
                    <span aria-hidden="true">⚡</span>
                    <span>Replacement Driver</span>
                  </span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-slate-900/50 text-slate-200">
                    {selectedModel?.replacementDrivers.length}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveTab('support')}
                className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  activeTab === 'support'
                    ? 'bg-[#1d406b] border-[#38bdf8] text-white shadow-md'
                    : 'bg-[#1b293d] border-slate-700/80 text-slate-100 hover:border-slate-500'
                }`}
              >
                <span className="flex items-center gap-3 font-semibold text-sm sm:text-base">
                  <span aria-hidden="true">✉️</span>
                  <span>Technical Support</span>
                </span>
              </button>
            </div>
          </div>

          {/* Active Section Details Panel */}
          <div className="mt-5 rounded-2xl bg-[#182538] border border-slate-700/70 p-5">
            {activeTab === 'light-sources' && (
              <div>
                <h3 className="text-sm font-bold text-white mb-3">
                  Compatible Light Sources
                  {selectedModel ? ` — ${selectedModel.modelNo}` : ''}
                </h3>
                {!selectedModel || selectedModel.compatibleLightSources.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    No compatible Xchange modules listed for this model yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {selectedModel.compatibleLightSources.map((mod, idx) => (
                      <div
                        key={mod.id || `mod-${idx}`}
                        className="rounded-xl bg-[#111d2e] border border-slate-700/70 p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <p className="text-sm font-bold font-mono text-[#38bdf8]">
                              {mod.moduleCode}
                            </p>
                            {mod.moduleName && (
                              <p className="text-xs text-slate-200 mt-1">{mod.moduleName}</p>
                            )}
                            {mod.notes && (
                              <p className="text-xs text-slate-400 mt-2 whitespace-pre-line leading-relaxed">
                                {mod.notes}
                              </p>
                            )}
                          </div>
                          {mod.imageUrl && (
                            <div className="w-16 h-16 rounded-lg bg-white p-1 shrink-0 flex items-center justify-center">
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
                            className="mt-3 inline-flex items-center justify-center px-3.5 py-2 rounded-lg bg-[#005288] hover:bg-[#0066aa] text-white text-xs font-semibold transition-colors"
                          >
                            Download Module Spec (PDF)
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
                <h3 className="text-sm font-bold text-white mb-3">
                  User Manual
                  {selectedModel ? ` — ${selectedModel.modelNo}` : ''}
                </h3>
                {!selectedModel || selectedModel.userManuals.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    No user manual uploaded for this model yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {selectedModel.userManuals.map((manual, idx) => (
                      <div
                        key={manual.id || `manual-${idx}`}
                        className="rounded-xl bg-[#111d2e] border border-slate-700/70 p-4"
                      >
                        <p className="text-sm font-semibold text-white">{manual.title}</p>
                        {manual.notes && (
                          <p className="text-xs text-slate-300 mt-1.5 whitespace-pre-line leading-relaxed">
                            {manual.notes}
                          </p>
                        )}
                        <a
                          href={manual.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#009fe3] hover:bg-[#0284c7] text-white text-xs font-bold transition-colors"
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
                <h3 className="text-sm font-bold text-white mb-3">
                  Replacement Driver — {selectedModel.modelNo}
                </h3>
                <div className="space-y-3">
                  {selectedModel.replacementDrivers.map((drv, idx) => (
                    <div
                      key={drv.id || `drv-${idx}`}
                      className="rounded-xl bg-[#111d2e] border border-slate-700/70 p-4"
                    >
                      <p className="text-sm font-bold font-mono text-[#38bdf8]">{drv.driverModel}</p>
                      {drv.driverSpecs && (
                        <p className="text-xs text-slate-200 mt-1">{drv.driverSpecs}</p>
                      )}
                      {drv.fileUrl && (
                        <a
                          href={drv.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 inline-flex items-center justify-center px-3.5 py-2 rounded-lg bg-[#005288] hover:bg-[#0066aa] text-white text-xs font-semibold transition-colors"
                        >
                          Download Driver Info (PDF)
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'support' && (
              <div>
                <h3 className="text-sm font-bold text-white mb-2">Technical Support</h3>
                {series.technicalSupport.notes && (
                  <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line mb-3">
                    {series.technicalSupport.notes}
                  </p>
                )}
                <div className="space-y-2 text-xs">
                  {series.technicalSupport.email && (
                    <p>
                      <span className="text-slate-400">Email: </span>
                      <a
                        href={`mailto:${series.technicalSupport.email}`}
                        className="text-[#38bdf8] hover:underline font-medium"
                      >
                        {series.technicalSupport.email}
                      </a>
                    </p>
                  )}
                  {series.technicalSupport.phone && (
                    <p>
                      <span className="text-slate-400">Phone: </span>
                      <a
                        href={`tel:${series.technicalSupport.phone}`}
                        className="text-[#38bdf8] hover:underline font-medium"
                      >
                        {series.technicalSupport.phone}
                      </a>
                    </p>
                  )}
                  {series.technicalSupport.website && (
                    <p>
                      <span className="text-slate-400">Website: </span>
                      <a
                        href={series.technicalSupport.website}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#38bdf8] hover:underline font-medium"
                      >
                        {series.technicalSupport.website}
                      </a>
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
