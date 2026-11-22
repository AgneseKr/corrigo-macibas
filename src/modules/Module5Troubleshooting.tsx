// src/modules/Module5Troubleshooting.tsx
// Module 5: Interactive Troubleshooting & Fault Simulator (10 Field Failure Scenarios)

import React, { useState } from 'react';
import {
  Wrench,
  Gauge,
  CheckCircle2,
  XCircle,
  AlertOctagon,
  ChevronRight,
} from 'lucide-react';
import { TROUBLESHOOTING_SCENARIOS } from '../data/corrigoModelsData';
import type { Language } from '../types/training';

interface Module5TroubleshootingProps {
  lang: Language;
  solvedScenarios: string[];
  onSolveScenario: (scenarioId: string) => void;
  isCompleted: boolean;
  onMarkComplete: () => void;
}

export const Module5Troubleshooting: React.FC<Module5TroubleshootingProps> = ({
  lang,
  solvedScenarios,
  onSolveScenario,
  isCompleted,
  onMarkComplete,
}) => {
  const [selectedId, setSelectedId] = useState<string>(TROUBLESHOOTING_SCENARIOS[0].id);
  const [revealedTests, setRevealedTests] = useState<Record<string, boolean>>({});
  const [chosenRootCause, setChosenRootCause] = useState<string>('');
  const [chosenFix, setChosenFix] = useState<string>('');
  const [submitted, setSubmitted] = useState<boolean>(false);

  const scenario =
    TROUBLESHOOTING_SCENARIOS.find((s) => s.id === selectedId) ??
    TROUBLESHOOTING_SCENARIOS[0];

  const handleSelectScenario = (id: string) => {
    setSelectedId(id);
    setChosenRootCause('');
    setChosenFix('');
    setSubmitted(false);
  };

  const handleMeasure = (testId: string) => {
    setRevealedTests((prev) => ({ ...prev, [testId]: true }));
  };

  const rootCauseCorrect =
    scenario.rootCauseOptions.find((o) => o.id === chosenRootCause)?.isCorrect ?? false;
  const fixCorrect =
    scenario.fixOptions.find((o) => o.id === chosenFix)?.isCorrect ?? false;
  const bothCorrect = rootCauseCorrect && fixCorrect;

  const handleSubmitDiagnosis = () => {
    if (!chosenRootCause || !chosenFix) return;
    setSubmitted(true);
    if (bothCorrect) {
      onSolveScenario(scenario.id);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium mb-2">
            <Wrench className="w-3.5 h-3.5" />
            {lang === 'lv'
              ? '5. modulis • Kļūdu diagnostika (10 scenāriji)'
              : 'Module 5 • Fault Simulator (10 Scenarios)'}
          </div>
          <h2 className="text-2xl font-bold text-slate-100">
            {lang === 'lv'
              ? 'Virtuālais multimetrs & 10 reāli objekta kļūdu scenāriji'
              : 'Virtual Multimeter & 10 Field Failure Scenarios'}
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            {lang === 'lv'
              ? 'Izvēlies mērījumus virtuālajā multimetrā, nosaki patieso cēloni un izvēlies pareizo novēršanas darbību.'
              : 'Run virtual multimeter probes, diagnose the root cause from real readings, and select the proper field fix.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono bg-slate-900 border border-slate-700 px-3 py-2 rounded-lg text-slate-300">
            {lang === 'lv' ? 'Atrisināti:' : 'Solved:'}{' '}
            <strong className="text-emerald-400">
              {solvedScenarios.length} / {TROUBLESHOOTING_SCENARIOS.length}
            </strong>
          </span>

          <button
            type="button"
            onClick={onMarkComplete}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
              isCompleted
                ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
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
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Scenario Selector List */}
        <div className="xl:col-span-4 space-y-1.5">
          {TROUBLESHOOTING_SCENARIOS.map((sc) => {
            const active = sc.id === scenario.id;
            const solved = solvedScenarios.includes(sc.id);
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => handleSelectScenario(sc.id)}
                className={`w-full text-left p-3 rounded-xl border transition flex items-center justify-between gap-2 cursor-pointer ${
                  active
                    ? 'bg-emerald-500/15 border-emerald-400 text-slate-100'
                    : 'bg-slate-900/75 border-slate-800 hover:border-slate-600 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-6 h-6 rounded-md font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                      solved
                        ? 'bg-emerald-600 text-white'
                        : active
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {solved ? '✓' : sc.number}
                  </span>
                  <span className="text-xs font-semibold truncate">{sc.title[lang]}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
              </button>
            );
          })}
        </div>

        {/* Active Scenario Workbench */}
        <div className="xl:col-span-8 space-y-4">
          {/* Symptom + Panel LCD Snapshot */}
          <div className="rounded-xl border border-slate-700/80 bg-slate-900/90 p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-7 space-y-2">
              <div className="flex items-center gap-2 text-rose-400 text-xs font-mono font-bold uppercase">
                <AlertOctagon className="w-4 h-4" />
                {lang === 'lv' ? `Scenārijs #${scenario.number}` : `Scenario #${scenario.number}`}
              </div>
              <h3 className="text-lg font-bold text-slate-100">{scenario.title[lang]}</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {scenario.symptom[lang]}
              </p>
            </div>

            <div className="md:col-span-5">
              <div className="lcd-screen rounded-lg p-3 font-mono text-xs font-bold leading-relaxed">
                {scenario.panelDisplay.map((line, i) => (
                  <div key={i} className="whitespace-pre">
                    {line}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Virtual Multimeter & Diagnostics Panel */}
          <div className="rounded-xl border border-slate-700/80 bg-slate-900/80 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Gauge className="w-5 h-5 text-amber-400" />
              <h4 className="font-semibold text-slate-100 text-sm">
                {lang === 'lv'
                  ? 'Virtuālais multimetrs & Diagnostikas panelis (izvēlies ko mērīt)'
                  : 'Virtual Multimeter & Diagnostics Panel (select test probes)'}
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {scenario.tests.map((test) => {
                const isRevealed = !!revealedTests[test.id];
                return (
                  <div
                    key={test.id}
                    className={`rounded-lg border p-3 transition ${
                      isRevealed
                        ? 'bg-slate-950 border-amber-500/50'
                        : 'bg-slate-950/60 border-slate-800'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleMeasure(test.id)}
                      className="w-full text-left flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="text-xs font-semibold text-amber-300">
                        {test.label[lang]}
                      </span>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        {isRevealed
                          ? lang === 'lv'
                            ? 'Izmērīts'
                            : 'Probed'
                          : lang === 'lv'
                          ? 'Mērīt'
                          : 'Measure'}
                      </span>
                    </button>

                    {isRevealed && (
                      <div className="mt-2.5 pt-2 border-t border-slate-800 space-y-1">
                        <div className="text-[11px] text-slate-400">
                          {lang === 'lv' ? 'Tausti:' : 'Probes:'} {test.probePoints[lang]}
                        </div>
                        <div className="font-mono text-sm font-bold text-emerald-400 bg-slate-900 px-2.5 py-1.5 rounded border border-slate-800">
                          {test.reading}
                        </div>
                        <div className="text-xs text-slate-300">{test.interpretation[lang]}</div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Root Cause + Corrective Fix Selection */}
          <div className="rounded-xl border border-slate-700/80 bg-slate-900/80 p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Root Cause */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-sky-300">
                  {lang === 'lv' ? '1. Nosaki kļūdas cēloni:' : '1. Diagnose Root Cause:'}
                </h4>
                {scenario.rootCauseOptions.map((opt) => (
                  <label
                    key={opt.id}
                    className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-xs cursor-pointer transition ${
                      chosenRootCause === opt.id
                        ? 'bg-sky-500/15 border-sky-400 text-slate-100'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-600 text-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`rc-${scenario.id}`}
                      checked={chosenRootCause === opt.id}
                      onChange={() => {
                        setChosenRootCause(opt.id);
                        setSubmitted(false);
                      }}
                      className="mt-0.5 accent-sky-500"
                    />
                    <span>{opt.label[lang]}</span>
                  </label>
                ))}
              </div>

              {/* Fix */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  {lang === 'lv' ? '2. Izvēlies pareizo risinājumu:' : '2. Select Corrective Fix:'}
                </h4>
                {scenario.fixOptions.map((opt) => (
                  <label
                    key={opt.id}
                    className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-xs cursor-pointer transition ${
                      chosenFix === opt.id
                        ? 'bg-emerald-500/15 border-emerald-400 text-slate-100'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-600 text-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`fx-${scenario.id}`}
                      checked={chosenFix === opt.id}
                      onChange={() => {
                        setChosenFix(opt.id);
                        setSubmitted(false);
                      }}
                      className="mt-0.5 accent-emerald-500"
                    />
                    <span>{opt.label[lang]}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                disabled={!chosenRootCause || !chosenFix}
                onClick={handleSubmitDiagnosis}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold cursor-pointer transition"
              >
                {lang === 'lv' ? 'Pārbaudīt diagnozi' : 'Verify Diagnosis'}
              </button>
            </div>

            {submitted && (
              <div
                className={`rounded-xl p-4 border flex items-start gap-3 ${
                  bothCorrect
                    ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-100'
                    : 'bg-rose-950/40 border-rose-500/50 text-rose-100'
                }`}
              >
                {bothCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1 text-xs">
                  <div className="font-bold text-sm">
                    {bothCorrect
                      ? lang === 'lv'
                        ? 'Diagnoze un risinājums ir 100% pareizi!'
                        : 'Diagnosis & Fix 100% Correct!'
                      : lang === 'lv'
                      ? 'Neprecīza diagnoze — pārbaudi multimetra mērījumus un mēģini vēlreiz.'
                      : 'Inaccurate diagnosis — review multimeter readings and retry.'}
                  </div>
                  <p className="opacity-95 leading-relaxed">{scenario.explanation[lang]}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
