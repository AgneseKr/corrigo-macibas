// src/modules/Module1Hardware.tsx
// Module 1: Hardware Deep Dive — Legacy (Corrigo E) vs. New (Corrigo Ardo 5.0)

import React, { useState } from 'react';
import {
  Cpu,
  ArrowLeftRight,
  Info,
  CheckCircle2,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { HARDWARE_ASSETS, type HardwareAssetId, type HardwareHotspot } from '../data/hardwareAssets';
import { HARDWARE_COMPARISON_ROWS } from '../data/corrigoModelsData';
import { ControllerViewport } from '../components/ControllerViewport';
import type { Language } from '../types/training';

interface Module1HardwareProps {
  lang: Language;
  visitedHotspots: string[];
  onVisitHotspot: (hotspotId: string) => void;
  isCompleted: boolean;
  onMarkComplete: () => void;
}

export const Module1Hardware: React.FC<Module1HardwareProps> = ({
  lang,
  visitedHotspots,
  onVisitHotspot,
  isCompleted,
  onMarkComplete,
}) => {
  const [rightAssetId, setRightAssetId] = useState<HardwareAssetId>('ardo-28');
  const [leftAssetId, setLeftAssetId] = useState<HardwareAssetId>('corrigo-e28');
  const [selectedHotspot, setSelectedHotspot] = useState<HardwareHotspot | null>(
    HARDWARE_ASSETS['ardo-28'].hotspots[4] // RJ45 CLOUDigo default highlight
  );

  const handleSelectHotspot = (hs: HardwareHotspot) => {
    setSelectedHotspot(hs);
    onVisitHotspot(hs.id);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium mb-2">
            <Cpu className="w-3.5 h-3.5" />
            {lang === 'lv' ? '1. modulis • Aparatūras arhitektūra' : 'Module 1 • Hardware Architecture'}
          </div>
          <h2 className="text-2xl font-bold text-slate-100">
            {lang === 'lv'
              ? 'Legacy (Corrigo E) pret Jauno (Corrigo Ardo 5.0)'
              : 'Legacy (Corrigo E) vs. New (Corrigo Ardo 5.0)'}
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-3xl">
            {lang === 'lv'
              ? 'Noklikšķini uz interaktīvajiem karstpunktiem abos kontrolieros, lai izpētītu spaiļu numerāciju, TCP/IP / CLOUDigo portus, barošanas prasības un rezerves daļu savietojamību.'
              : 'Click any interactive hotspot on either controller to inspect terminal numbering, TCP/IP & CLOUDigo ports, power specs, and spare-part compatibility.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onMarkComplete}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
            isCompleted
              ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40'
              : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950/50'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          {isCompleted
            ? lang === 'lv'
              ? 'Modulis apgūts'
              : 'Module Completed'
            : lang === 'lv'
            ? 'Atzīmēt kā apgūtu'
            : 'Mark Completed'}
        </button>
      </div>

      {/* Model Selectors + Side-by-Side Comparison */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Left: Legacy E28 / E3-DSP */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono uppercase tracking-wider text-sky-400 font-semibold">
              {lang === 'lv' ? 'Iepriekšējā paaudze (Legacy)' : 'Legacy Generation (Gen 3)'}
            </span>
            <div className="flex gap-1.5">
              {(['corrigo-e28', 'e3-dsp'] as HardwareAssetId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLeftAssetId(id)}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition cursor-pointer ${
                    leftAssetId === id
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {id === 'corrigo-e28' ? 'Corrigo E28' : 'E3-DSP Display'}
                </button>
              ))}
            </div>
          </div>

          <ControllerViewport
            asset={HARDWARE_ASSETS[leftAssetId]}
            lang={lang}
            mode="hotspots"
            selectedHotspotId={selectedHotspot?.id}
            visitedHotspotIds={visitedHotspots}
            onSelectHotspot={handleSelectHotspot}
          />
        </div>

        {/* Right: New Ardo 28 / Ardo 15 */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold">
              {lang === 'lv' ? 'Jaunā paaudze (Ardo 5.0)' : 'New Generation (Ardo 5.0)'}
            </span>
            <div className="flex gap-1.5">
              {(['ardo-28', 'ardo-15'] as HardwareAssetId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setRightAssetId(id)}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition cursor-pointer ${
                    rightAssetId === id
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {id === 'ardo-28' ? 'Ardo 28 I/O' : 'Ardo 15 I/O'}
                </button>
              ))}
            </div>
          </div>

          <ControllerViewport
            asset={HARDWARE_ASSETS[rightAssetId]}
            lang={lang}
            mode="hotspots"
            selectedHotspotId={selectedHotspot?.id}
            visitedHotspotIds={visitedHotspots}
            onSelectHotspot={handleSelectHotspot}
          />
        </div>
      </div>

      {/* Selected Hotspot Inspector */}
      {selectedHotspot && (
        <div className="rounded-xl border border-emerald-500/40 bg-slate-900/95 p-4 shadow-lg">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono text-xs font-bold">
                  {selectedHotspot.label}
                </span>
                <h3 className="text-base font-bold text-slate-100">
                  {selectedHotspot.title[lang]}
                </h3>
              </div>
              <p className="text-sm text-slate-300">{selectedHotspot.description[lang]}</p>

              {selectedHotspot.installerDifference && (
                <div className="mt-2 flex items-start gap-2 rounded-lg bg-amber-500/10 border border-amber-500/30 p-2.5 text-xs text-amber-200">
                  <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">
                      {lang === 'lv' ? 'Būtiska atšķirība tehniķim: ' : 'Key Installer Difference: '}
                    </span>
                    {selectedHotspot.installerDifference[lang]}
                  </div>
                </div>
              )}
            </div>

            <div className="text-xs font-mono text-slate-400 bg-slate-950 px-3 py-1.5 rounded border border-slate-800">
              {lang === 'lv' ? 'Izpētīti punkti:' : 'Hotspots inspected:'}{' '}
              <span className="text-emerald-400 font-bold">{visitedHotspots.length}</span>
            </div>
          </div>
        </div>
      )}

      {/* Key Installer Differences Table */}
      <div className="rounded-xl border border-slate-700/80 bg-slate-900/80 overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 bg-slate-950 border-b border-slate-800">
          <ArrowLeftRight className="w-4 h-4 text-emerald-400" />
          <h3 className="font-semibold text-slate-100 text-sm">
            {lang === 'lv'
              ? 'Inženiera salīdzinājuma tabula: Corrigo E vs. Corrigo Ardo 5.0'
              : 'Field Engineer Comparison: Corrigo E vs. Corrigo Ardo 5.0'}
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-950/60 text-slate-400 border-b border-slate-800">
                <th className="p-3 font-semibold w-1/5">
                  {lang === 'lv' ? 'Kritērijs' : 'Specification'}
                </th>
                <th className="p-3 font-semibold w-1/4 text-sky-300">
                  Corrigo E (E8/E15/E28)
                </th>
                <th className="p-3 font-semibold w-1/4 text-emerald-300">
                  Corrigo Ardo 5.0 (VCA)
                </th>
                <th className="p-3 font-semibold text-amber-300">
                  {lang === 'lv' ? 'Nozīme objektā' : 'Field Impact'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {HARDWARE_COMPARISON_ROWS.map((row) => (
                <tr key={row.topic.en} className="hover:bg-slate-800/40 transition">
                  <td className="p-3 font-semibold text-slate-200 align-top">
                    {row.topic[lang]}
                  </td>
                  <td className="p-3 text-slate-300 align-top">{row.legacyE[lang]}</td>
                  <td className="p-3 text-emerald-200/90 align-top">{row.ardo5[lang]}</td>
                  <td className="p-3 text-slate-300 align-top">
                    <div className="flex items-start gap-1.5">
                      <Wrench className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <span>{row.installerImpact[lang]}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Access Levels Card */}
      <div className="rounded-xl border border-slate-700/80 bg-slate-900/70 p-4 flex flex-wrap items-center gap-4 text-xs text-slate-300">
        <Info className="w-5 h-5 text-sky-400 shrink-0" />
        <div>
          <span className="font-semibold text-slate-100">
            {lang === 'lv' ? 'Piekļuves līmeņi (Access Levels): ' : 'Access Levels: '}
          </span>
          {lang === 'lv'
            ? 'Gan E, gan Ardo izmanto trīs līmeņus: Operator (pamatuzdevumi), Service (iekārtas ieregulēšana, Manual Override — tipiskais kods 2222), Admin (sistēmas I/O un tīkls — tipiskais kods 1111 vai konfigurēts Application Tool).'
            : 'Both E and Ardo use three levels: Operator (basic setpoints), Service (commissioning, Manual Override — typical code 2222), Admin (I/O & network — typical code 1111 or set via Application Tool).'}
        </div>
      </div>
    </div>
  );
};
