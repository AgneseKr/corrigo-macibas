// src/components/Pt1000Tool.tsx
// Built-in PT1000 Resistance (Ω) Reference Table, Interactive Temperature Slider (-30 °C to +100 °C),
// and Virtual Multimeter Ω Diagnostic Calculator powered by corrigoArdo28Data.ts.

import React, { useState } from 'react';
import { Thermometer, Gauge, AlertTriangle, CheckCircle2, Table } from 'lucide-react';
import {
  PT1000_TABLE,
  pt1000TempToOhms,
  diagnosePt1000Ohms,
} from '../data/corrigoArdo28Data';
import type { Language } from '../types/training';

interface Pt1000ToolProps {
  lang: Language;
}

export const Pt1000Tool: React.FC<Pt1000ToolProps> = ({ lang }) => {
  const [sliderTemp, setSliderTemp] = useState<number>(20);
  const [measuredOhmsInput, setMeasuredOhmsInput] = useState<string>('1077.9');

  const computedOhms = pt1000TempToOhms(sliderTemp);
  const parsedOhms = Number(measuredOhmsInput);
  const diag = diagnosePt1000Ohms(
    measuredOhmsInput.trim() === '' ? NaN : parsedOhms
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Interactive Temperature -> Resistance Slider */}
        <div className="rounded-xl border border-slate-700 bg-slate-900/80 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Thermometer className="w-5 h-5 text-emerald-400" />
              <h4 className="font-semibold text-slate-100">
                {lang === 'lv'
                  ? 'PT1000 Slīdnis (-30 °C līdz +100 °C)'
                  : 'PT1000 Slider (-30 °C to +100 °C)'}
              </h4>
            </div>
            <span className="text-xs font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
              IEC 60751
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-slate-950 border border-slate-800 p-3">
              <div className="text-xs text-slate-400 mb-1">
                {lang === 'lv' ? 'Temperatūra' : 'Temperature'}
              </div>
              <div className="text-2xl font-mono font-bold text-sky-400">
                {sliderTemp > 0 ? `+${sliderTemp}` : sliderTemp} °C
              </div>
            </div>
            <div className="rounded-lg bg-slate-950 border border-slate-800 p-3">
              <div className="text-xs text-slate-400 mb-1">
                {lang === 'lv' ? 'Gaidāmā pretestība' : 'Expected Resistance'}
              </div>
              <div className="text-2xl font-mono font-bold text-emerald-400">
                {computedOhms.toFixed(1)} Ω
              </div>
            </div>
          </div>

          <div>
            <input
              type="range"
              min={-30}
              max={100}
              step={1}
              value={sliderTemp}
              onChange={(e) => {
                const t = Number(e.target.value);
                setSliderTemp(t);
                setMeasuredOhmsInput(pt1000TempToOhms(t).toFixed(1));
              }}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
              <span>-30 °C (882.2 Ω)</span>
              <span>0 °C (1000.0 Ω)</span>
              <span>+20 °C (1077.9 Ω)</span>
              <span>+100 °C (1385.1 Ω)</span>
            </div>
          </div>
        </div>

        {/* Virtual Multimeter Ohm -> Temp Diagnostics */}
        <div className="rounded-xl border border-slate-700 bg-slate-900/80 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Gauge className="w-5 h-5 text-amber-400" />
              <h4 className="font-semibold text-slate-100">
                {lang === 'lv'
                  ? 'Multimetra Ω Diagnostikas Kalkulators'
                  : 'Multimeter Ω Diagnostic Calculator'}
              </h4>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            <label className="text-xs text-slate-300">
              {lang === 'lv' ? 'Izmērītā pretestība (Ω):' : 'Measured Resistance (Ω):'}
            </label>
            <input
              type="number"
              step="0.1"
              value={measuredOhmsInput}
              onChange={(e) => setMeasuredOhmsInput(e.target.value)}
              className="w-32 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 font-mono text-amber-300 focus:outline-none focus:border-emerald-500"
            />
            <div className="flex gap-1.5 flex-wrap">
              {[
                { label: '0 °C', val: '1000.0' },
                { label: '20 °C', val: '1077.9' },
                { label: 'Short (12 Ω)', val: '12' },
                { label: 'Open (9999 Ω)', val: '9999' },
              ].map((q) => (
                <button
                  key={q.label}
                  type="button"
                  onClick={() => setMeasuredOhmsInput(q.val)}
                  className="px-2 py-1 rounded text-[11px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`rounded-lg p-3 border ${
              diag.status === 'VALID'
                ? 'bg-emerald-950/40 border-emerald-700/60'
                : 'bg-rose-950/40 border-rose-700/60'
            }`}
          >
            <div className="flex items-start gap-2">
              {diag.status === 'VALID' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1 text-xs">
                <div className="font-semibold text-slate-100">
                  {diag.corrigoDisplayHint[lang]}
                </div>
                <div className="text-slate-300">{diag.action[lang]}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reference Table */}
      <div className="rounded-xl border border-slate-700 bg-slate-900/80 p-4">
        <div className="flex items-center gap-2 mb-3">
          <Table className="w-4 h-4 text-emerald-400" />
          <h4 className="text-sm font-semibold text-slate-100">
            {lang === 'lv'
              ? 'PT1000 Pretestību Atsauces Tabula (-30 °C līdz +100 °C)'
              : 'PT1000 Resistance Reference Table (-30 °C to +100 °C)'}
          </h4>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-10 gap-1.5">
          {PT1000_TABLE.map((pt) => {
            const isHighlighted = pt.tempC === sliderTemp;
            return (
              <button
                key={pt.tempC}
                type="button"
                onClick={() => {
                  setSliderTemp(pt.tempC);
                  setMeasuredOhmsInput(pt.ohms.toFixed(1));
                }}
                className={`rounded-md p-2 text-left border transition font-mono ${
                  isHighlighted
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-600 text-slate-300'
                }`}
              >
                <div className="text-[11px] text-slate-400">{pt.tempC} °C</div>
                <div className="text-xs font-bold">{pt.ohms.toFixed(1)} Ω</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
