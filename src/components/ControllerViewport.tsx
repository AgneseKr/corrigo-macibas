// src/components/ControllerViewport.tsx
// Renders the hardware visual from hardwareAssets.ts combined with a 1:1 aligned
// interactive SVG overlay for hotspots (Module 1) or live wireable terminals (Module 2).

import React, { useState } from 'react';
import { Upload, RotateCcw } from 'lucide-react';
import type { HardwareAssetConfig, HardwareHotspot } from '../data/hardwareAssets';
import type { TerminalPin } from '../data/corrigoArdo28Data';
import type { Language } from '../types/training';

export interface ActiveWire {
  id: string;
  terminalId: string;
  secondaryTerminalId?: string;
  label: string;
  wireColor: string;
  status?: 'ok' | 'warning' | 'error';
}

interface ControllerViewportProps {
  asset: HardwareAssetConfig;
  lang: Language;
  mode: 'hotspots' | 'wiring';
  /** For 'hotspots' mode */
  selectedHotspotId?: string | null;
  visitedHotspotIds?: string[];
  onSelectHotspot?: (hotspot: HardwareHotspot) => void;
  /** For 'wiring' mode */
  terminals?: TerminalPin[];
  terminalCoords?: Record<string, { x: number; y: number }>;
  selectedTerminalId?: string | null;
  wires?: ActiveWire[];
  onSelectTerminal?: (terminal: TerminalPin) => void;
  allowCustomPhoto?: boolean;
}

const CATEGORY_COLORS: Record<string, string> = {
  POWER: '#ef4444',
  AI: '#3b82f6',
  UI: '#06b6d4',
  DI: '#f59e0b',
  AO: '#10b981',
  DO: '#a855f7',
  COMM: '#14b8a6',
  DISPLAY: '#38bdf8',
  LED: '#22c55e',
};

export const ControllerViewport: React.FC<ControllerViewportProps> = ({
  asset,
  lang,
  mode,
  selectedHotspotId,
  visitedHotspotIds = [],
  onSelectHotspot,
  terminals = [],
  terminalCoords = {},
  selectedTerminalId,
  wires = [],
  onSelectTerminal,
  allowCustomPhoto = true,
}) => {
  const [customPhotoUrl, setCustomPhotoUrl] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCustomPhotoUrl(url);
    setImgError(false);
  };

  return (
    <div className="relative rounded-xl border border-slate-700/80 bg-slate-900/90 overflow-hidden shadow-xl">
      {/* Top micro-bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-slate-950/90 border-b border-slate-800 text-xs">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-semibold text-slate-200">{asset.name[lang]}</span>
          <span className="font-mono text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
            {asset.modelCode}
          </span>
        </div>

        {allowCustomPhoto && (
          <div className="flex items-center gap-2">
            {customPhotoUrl && (
              <button
                type="button"
                onClick={() => setCustomPhotoUrl(null)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
              >
                <RotateCcw className="w-3 h-3" />
                {lang === 'lv' ? 'Atjaunot shēmu' : 'Reset Graphic'}
              </button>
            )}
            <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer transition border border-slate-700">
              <Upload className="w-3 h-3 text-emerald-400" />
              <span>{lang === 'lv' ? 'Ielādēt objekta foto' : 'Swap Site Photo'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>
        )}
      </div>

      {/* 1:1 Image + SVG Overlay Container */}
      <div className="relative w-full select-none bg-slate-950">
        {!imgError ? (
          <img
            src={customPhotoUrl ?? asset.imagePath}
            alt={asset.name[lang]}
            onError={() => setImgError(true)}
            className="w-full h-auto block object-contain"
          />
        ) : (
          <div
            className="w-full flex flex-col items-center justify-center bg-slate-900 text-slate-400 p-8 text-center"
            style={{ aspectRatio: `${asset.viewBoxWidth}/${asset.viewBoxHeight}` }}
          >
            <p className="font-mono text-sm text-amber-400 mb-1">{asset.modelCode}</p>
            <p className="text-xs max-w-md">{asset.fallbackNote[lang]}</p>
          </div>
        )}

        {/* Exact 1:1 SVG Interactive Overlay */}
        <svg
          viewBox={`0 0 ${asset.viewBoxWidth} ${asset.viewBoxHeight}`}
          className="absolute inset-0 w-full h-full"
          style={{ pointerEvents: 'all' }}
        >
          {mode === 'hotspots' &&
            asset.hotspots.map((hs) => {
              const isSelected = selectedHotspotId === hs.id;
              const isVisited = visitedHotspotIds.includes(hs.id);
              const color = CATEGORY_COLORS[hs.category] ?? '#22c55e';

              return (
                <g
                  key={hs.id}
                  className="cursor-pointer group"
                  onClick={() => onSelectHotspot?.(hs)}
                >
                  {hs.shape === 'circle' ? (
                    <circle
                      cx={hs.x + hs.width / 2}
                      cy={hs.y + hs.height / 2}
                      r={Math.max(hs.width, hs.height) / 2 + 3}
                      fill={isSelected ? `${color}44` : `${color}15`}
                      stroke={isSelected ? '#ffffff' : color}
                      strokeWidth={isSelected ? 3 : 2}
                      strokeDasharray={isSelected ? undefined : '4 2'}
                    />
                  ) : (
                    <rect
                      x={hs.x}
                      y={hs.y}
                      width={hs.width}
                      height={hs.height}
                      rx={6}
                      fill={isSelected ? `${color}40` : `${color}14`}
                      stroke={isSelected ? '#ffffff' : color}
                      strokeWidth={isSelected ? 3 : 1.75}
                      strokeDasharray={isSelected ? undefined : '5 3'}
                    />
                  )}
                  {/* Hotspot badge dot */}
                  <circle
                    cx={hs.x + hs.width - 4}
                    cy={hs.y + 4}
                    r={6}
                    fill={isVisited ? '#22c55e' : color}
                    stroke="#0f172a"
                    strokeWidth={1.5}
                  />
                  <title>{`${hs.label} — ${hs.title[lang]}`}</title>
                </g>
              );
            })}

          {mode === 'wiring' && (
            <>
              {/* Render connected colored SVG wires */}
              {wires.map((wire, idx) => {
                const p1 = terminalCoords[wire.terminalId];
                if (!p1) return null;
                const p2 = wire.secondaryTerminalId
                  ? terminalCoords[wire.secondaryTerminalId]
                  : null;
                const isTop = p1.y < asset.viewBoxHeight / 2;
                const exitY = isTop ? Math.max(8, p1.y - 42) : Math.min(asset.viewBoxHeight - 8, p1.y + 42);

                if (p2) {
                  const isTop2 = p2.y < asset.viewBoxHeight / 2;
                  const arcY =
                    isTop && isTop2
                      ? 12 + (idx % 4) * 5
                      : !isTop && !isTop2
                      ? asset.viewBoxHeight - 12 - (idx % 4) * 5
                      : asset.viewBoxHeight / 2;

                  const pathD =
                    isTop === isTop2
                      ? `M ${p1.x} ${p1.y} C ${p1.x} ${arcY}, ${p2.x} ${arcY}, ${p2.x} ${p2.y}`
                      : `M ${p1.x} ${p1.y} L ${p1.x} ${exitY} M ${p2.x} ${p2.y} L ${p2.x} ${
                          isTop2 ? 12 : asset.viewBoxHeight - 12
                        }`;

                  return (
                    <g key={wire.id}>
                      <path
                        d={pathD}
                        fill="none"
                        stroke={wire.wireColor}
                        strokeWidth={3.5}
                        strokeLinecap="round"
                        opacity={0.92}
                      />
                      <circle cx={p1.x} cy={p1.y} r={5} fill={wire.wireColor} stroke="#fff" strokeWidth={1.2} />
                      <circle cx={p2.x} cy={p2.y} r={4.5} fill={wire.wireColor} stroke="#fff" strokeWidth={1} />
                    </g>
                  );
                }

                return (
                  <g key={wire.id}>
                    <line
                      x1={p1.x}
                      y1={p1.y}
                      x2={p1.x}
                      y2={exitY}
                      stroke={wire.wireColor}
                      strokeWidth={3.5}
                      strokeLinecap="round"
                    />
                    <circle cx={p1.x} cy={p1.y} r={5} fill={wire.wireColor} stroke="#fff" strokeWidth={1.2} />
                  </g>
                );
              })}

              {/* Clickable terminal pins */}
              {terminals.map((term) => {
                const pos = terminalCoords[term.id];
                if (!pos) return null;
                const isSelected = selectedTerminalId === term.id;
                const hasWire = wires.some(
                  (w) => w.terminalId === term.id || w.secondaryTerminalId === term.id
                );
                const blockColor = CATEGORY_COLORS[term.block] ?? '#22c55e';

                return (
                  <g
                    key={term.id}
                    className="cursor-pointer"
                    onClick={() => onSelectTerminal?.(term)}
                  >
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={isSelected ? 15 : 12}
                      fill={isSelected ? '#ffffff33' : hasWire ? `${blockColor}44` : 'transparent'}
                      stroke={isSelected ? '#ffffff' : hasWire ? blockColor : '#94a3b866'}
                      strokeWidth={isSelected ? 3 : 1.5}
                    />
                    <title>{`${term.marking} (#${term.pinNumber}) — ${term.defaultAhuFunction[lang]}`}</title>
                  </g>
                );
              })}
            </>
          )}
        </svg>
      </div>
    </div>
  );
};
