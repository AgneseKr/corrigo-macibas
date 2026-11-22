// src/modules/Module3RetrofitWizard.tsx
// Module 3: Retrofit & Replacement Wizard (Legacy E -> Ardo & Third-Party -> Corrigo)
// Uses SENSOR_RETROFIT_MATRIX & PT1000 tools from corrigoArdo28Data.ts.

import React, { useState } from 'react';
import {
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ClipboardCheck,
  Cpu,
  Sliders,
} from 'lucide-react';
import { SENSOR_RETROFIT_MATRIX } from '../data/corrigoArdo28Data';
import {
  ACTUATOR_RETROFIT_OPTIONS,
  RETROFIT_WORKFLOWS,
} from '../data/corrigoModelsData';
import { Pt1000Tool } from '../components/Pt1000Tool';
import type { Language } from '../types/training';

interface Module3RetrofitWizardProps {
  lang: Language;
  isCompleted: boolean;
  onMarkComplete: () => void;
}

export const Module3RetrofitWizard: React.FC<Module3RetrofitWizardProps> = ({
  lang,
  isCompleted,
  onMarkComplete,
}) => {
  const [scenario, setScenario] = useState<'legacy_e_to_ardo' | 'third_party_to_corrigo'>(
    'third_party_to_corrigo'
  );
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [selectedSensor, setSelectedSensor] = useState<string>('NTC10k (Carel / Danfoss)');
  const [selectedActuatorId, setSelectedActuatorId] = useState<string>('act-230v-onoff');

  const steps = RETROFIT_WORKFLOWS[scenario];
  const currentStep = steps[activeStepIdx] ?? steps[0];
  const sensorRule =
    SENSOR_RETROFIT_MATRIX.find((s) => s.sensorType === selectedSensor) ??
    SENSOR_RETROFIT_MATRIX[0];
  const actuatorRule =
    ACTUATOR_RETROFIT_OPTIONS.find((a) => a.id === selectedActuatorId) ??
    ACTUATOR_RETROFIT_OPTIONS[0];

  const toggleCheck = (key: string) => {
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium mb-2">
            <RefreshCw className="w-3.5 h-3.5" />
            {lang === 'lv' ? '3. modulis • Modernizācija & Retrofit' : 'Module 3 • Retrofit Wizard'}
          </div>
          <h2 className="text-2xl font-bold text-slate-100">
            {lang === 'lv'
              ? 'Kontroliera nomaiņas un pirmsdemontāžas audita vednis'
              : 'Retrofit & Replacement Wizard (Third-Party & Legacy -> Corrigo Ardo)'}
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            {lang === 'lv'
              ? 'Soli pa solim darba plūsma, esošo sensoru saderības pārbaude, PT1000 multimetra atsauce un pievadu/releju saskaņošana.'
              : 'Step-by-step field replacement workflow, existing sensor audit, PT1000 resistance verifier, and actuator/relay compatibility.'}
          </p>
        </div>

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

      {/* Scenario Switcher + Step-by-Step Interactive Workflow */}
      <div className="rounded-xl border border-slate-700/80 bg-slate-900/80 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setScenario('legacy_e_to_ardo');
                setActiveStepIdx(0);
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                scenario === 'legacy_e_to_ardo'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {lang === 'lv'
                ? '1. Legacy Corrigo E → Jaunais Corrigo Ardo'
                : '1. Legacy Corrigo E → New Corrigo Ardo'}
            </button>
            <button
              type="button"
              onClick={() => {
                setScenario('third_party_to_corrigo');
                setActiveStepIdx(0);
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                scenario === 'third_party_to_corrigo'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {lang === 'lv'
                ? '2. Cita ražotāja (Siemens / Carel / Danfoss) → Corrigo'
                : '2. Third-Party (Siemens / Carel / Danfoss) → Corrigo'}
            </button>
          </div>

          <div className="flex gap-1.5">
            {steps.map((s, idx) => (
              <button
                key={s.stepNumber}
                type="button"
                onClick={() => setActiveStepIdx(idx)}
                className={`px-3 py-1.5 rounded-md text-xs font-mono font-bold transition cursor-pointer ${
                  activeStepIdx === idx
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {lang === 'lv' ? `Solis ${s.stepNumber}` : `Step ${s.stepNumber}`}
              </button>
            ))}
          </div>
        </div>

        {/* Active Step Content */}
        <div className="space-y-3">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-emerald-400" />
            {currentStep.title[lang]}
          </h3>

          <div className="space-y-2">
            {currentStep.checklist.map((item, idx) => {
              const key = `${scenario}-${currentStep.stepNumber}-${idx}`;
              const checked = !!checkedItems[key];
              return (
                <label
                  key={key}
                  className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition ${
                    checked
                      ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-100'
                      : 'bg-slate-950/70 border-slate-800 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCheck(key)}
                    className="mt-0.5 accent-emerald-500 w-4 h-4 shrink-0"
                  />
                  <span className="text-xs sm:text-sm leading-relaxed">{item[lang]}</span>
                </label>
              );
            })}
          </div>

          {currentStep.criticalWarning && (
            <div className="rounded-lg bg-amber-950/40 border border-amber-500/40 p-3 flex items-start gap-2.5 text-xs text-amber-200">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{currentStep.criticalWarning[lang]}</span>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Pre-Demolition Audit: Sensors + Actuators */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Sensor Compatibility Checker */}
        <div className="rounded-xl border border-slate-700/80 bg-slate-900/80 p-4 space-y-4">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-sky-400" />
            <h3 className="font-semibold text-slate-100">
              {lang === 'lv'
                ? 'Esošo sensoru saderības pārbaudītājs'
                : 'Existing Sensor Compatibility Checker'}
            </h3>
          </div>

          <div className="flex flex-wrap gap-2">
            {SENSOR_RETROFIT_MATRIX.map((item) => (
              <button
                key={item.sensorType}
                type="button"
                onClick={() => setSelectedSensor(item.sensorType)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition cursor-pointer ${
                  selectedSensor === item.sensorType
                    ? 'bg-sky-600 text-white border-sky-400'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                {item.sensorType}
              </button>
            ))}
          </div>

          <div
            className={`rounded-xl p-4 border space-y-2 ${
              sensorRule.status === 'DIRECT_COMPATIBLE'
                ? 'bg-emerald-950/40 border-emerald-500/50'
                : sensorRule.status === 'ADAPTER_REQUIRED'
                ? 'bg-amber-950/40 border-amber-500/50'
                : 'bg-rose-950/40 border-rose-500/50'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-sm text-slate-100">
                {sensorRule.status === 'DIRECT_COMPATIBLE' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : sensorRule.status === 'ADAPTER_REQUIRED' ? (
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-400" />
                )}
                <span>{sensorRule.action[lang]}</span>
              </div>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-950/80 text-slate-300 border border-slate-700">
                {lang === 'lv' ? 'Spaiļu grupa:' : 'Terminal:'} {sensorRule.targetTerminalGroup}
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {sensorRule.technicalNote[lang]}
            </p>
          </div>
        </div>

        {/* Actuator & Heater Compatibility Checker */}
        <div className="rounded-xl border border-slate-700/80 bg-slate-900/80 p-4 space-y-4">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" />
            <h3 className="font-semibold text-slate-100">
              {lang === 'lv'
                ? 'Izpildmehānismu & Sildītāju saderība (0–10 V vs 3-pt vs Releji)'
                : 'Actuator & Heater Compatibility Check'}
            </h3>
          </div>

          <div className="space-y-1.5">
            {ACTUATOR_RETROFIT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedActuatorId(opt.id)}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium border transition cursor-pointer ${
                  selectedActuatorId === opt.id
                    ? 'bg-emerald-500/15 border-emerald-400 text-slate-100'
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-600 text-slate-300'
                }`}
              >
                {opt.label[lang]}
              </button>
            ))}
          </div>

          <div
            className={`rounded-xl p-4 border space-y-1.5 ${
              actuatorRule.compatibility === 'DIRECT'
                ? 'bg-emerald-950/40 border-emerald-500/50'
                : 'bg-amber-950/40 border-amber-500/50'
            }`}
          >
            <div className="text-sm font-bold text-slate-100">{actuatorRule.summary[lang]}</div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {actuatorRule.wiringGuidance[lang]}
            </p>
          </div>
        </div>
      </div>

      {/* Built-in PT1000 Reference Table, Interactive Slider & Multimeter */}
      <Pt1000Tool lang={lang} />
    </div>
  );
};
