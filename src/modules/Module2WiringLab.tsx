// src/modules/Module2WiringLab.tsx
// Module 2: Interactive Wiring & Sensor Connection Lab (Wiring Sandbox)
// Powered directly by corrigoArdo28Data.ts as the single source of truth.

import React, { useState, useMemo } from 'react';
import {
  Cable,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Trash2,
  Zap,
  ShieldAlert,
  Layers,
} from 'lucide-react';
import {
  AHU_WIRING_PRESETS,
  CORRIGO_ARDO_28_TERMINALS,
  type TerminalBlockGroup,
  type TerminalPin,
} from '../data/corrigoArdo28Data';
import { HARDWARE_ASSETS } from '../data/hardwareAssets';
import {
  getTerminalsForController,
  TERMINAL_COORDS_ARDO15,
  TERMINAL_COORDS_ARDO28,
  WIRING_COMPONENTS,
  validateWiring,
  type WiringComponent,
  type WiringValidationResult,
} from '../data/corrigoModelsData';
import { ControllerViewport, type ActiveWire } from '../components/ControllerViewport';
import type { ControllerVariantId, Language } from '../types/training';

interface Module2WiringLabProps {
  lang: Language;
  validatedSchematics: string[];
  onValidateSchematic: (presetId: string) => void;
  isCompleted: boolean;
  onMarkComplete: () => void;
}

const BLOCK_BADGE: Record<TerminalBlockGroup, string> = {
  POWER: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  AI: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
  UI: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
  DI: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  AO: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  DO: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
  COMM: 'bg-teal-500/20 text-teal-300 border-teal-500/40',
};

export const Module2WiringLab: React.FC<Module2WiringLabProps> = ({
  lang,
  validatedSchematics,
  onValidateSchematic,
  isCompleted,
  onMarkComplete,
}) => {
  const [controller, setController] = useState<ControllerVariantId>('ardo28');
  const [selectedComponent, setSelectedComponent] = useState<WiringComponent>(
    WIRING_COMPONENTS[2] // Supply PT1000 default
  );
  const [selectedTerminal, setSelectedTerminal] = useState<TerminalPin | null>(
    CORRIGO_ARDO_28_TERMINALS.find((t) => t.id === 'AI1') ?? null
  );
  const [sharedGroundConnected, setSharedGroundConnected] = useState<boolean>(true);
  const [contactLogic, setContactLogic] = useState<'NC' | 'NO'>('NC');
  const [direct230VToDO, setDirect230VToDO] = useState<boolean>(false);

  const [wires, setWires] = useState<ActiveWire[]>([]);
  const [feedback, setFeedback] = useState<WiringValidationResult | null>(null);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  const terminals = useMemo(() => getTerminalsForController(controller), [controller]);

  const asset =
    controller === 'ardo15'
      ? HARDWARE_ASSETS['ardo-15']
      : controller === 'e28'
      ? HARDWARE_ASSETS['corrigo-e28']
      : HARDWARE_ASSETS['ardo-28'];

  const coords =
    controller === 'ardo15' ? TERMINAL_COORDS_ARDO15 : TERMINAL_COORDS_ARDO28;

  const groupedTerminals = useMemo(() => {
    const groups: Record<TerminalBlockGroup, TerminalPin[]> = {
      POWER: [],
      AI: [],
      UI: [],
      DI: [],
      AO: [],
      DO: [],
      COMM: [],
    };
    terminals.forEach((t) => groups[t.block].push(t));
    return groups;
  }, [terminals]);

  const handleWireToTerminal = (term: TerminalPin) => {
    setSelectedTerminal(term);
    setActivePresetId(null);

    const validation = validateWiring(selectedComponent, term, {
      sharedGroundConnected,
      contactLogic,
      direct230VToDO,
    });
    setFeedback(validation);

    if (validation.severity !== 'error') {
      const newWire: ActiveWire = {
        id: `${selectedComponent.id}-${term.id}-${Date.now()}`,
        terminalId: term.id,
        secondaryTerminalId: sharedGroundConnected ? term.referenceTerminal : undefined,
        label: selectedComponent.name[lang],
        wireColor: selectedComponent.wireColor,
        status: validation.severity,
      };
      setWires((prev) => [
        ...prev.filter((w) => w.terminalId !== term.id),
        newWire,
      ]);
    }
  };

  const handleLoadPreset = (presetId: string) => {
    const preset = AHU_WIRING_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;

    // Switch to Ardo 28 if preset uses terminals outside Ardo 15
    const validIds = new Set(terminals.map((t) => t.id));
    const needs28 = preset.connections.some((c) => !validIds.has(c.terminalId));
    if (needs28 && controller === 'ardo15') {
      setController('ardo28');
    }

    const loadedWires: ActiveWire[] = preset.connections.map((conn, idx) => ({
      id: `preset-${preset.id}-${idx}`,
      terminalId: conn.terminalId,
      secondaryTerminalId: conn.secondaryTerminalId,
      label: conn.componentLabel[lang],
      wireColor: conn.wireColor,
      status: 'ok',
    }));

    setWires(loadedWires);
    setActivePresetId(preset.id);
    onValidateSchematic(preset.id);
    setFeedback({
      severity: 'ok',
      title: {
        lv: `Ielādēta shēma: ${preset.name.lv}`,
        en: `Loaded Schematic: ${preset.name.en}`,
      },
      message: preset.description,
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium mb-2">
            <Cable className="w-3.5 h-3.5" />
            {lang === 'lv' ? '2. modulis • Slēgumu laboratorija' : 'Module 2 • Wiring Sandbox'}
          </div>
          <h2 className="text-2xl font-bold text-slate-100">
            {lang === 'lv'
              ? 'Interaktīvā spaiļu un sensoru pieslēgšanas laboratorija'
              : 'Interactive Wiring & Sensor Connection Lab'}
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            {lang === 'lv'
              ? 'Izvēlies komponenti kreisajā pusē un noklikšķini uz spailes kontroliera attēlā vai spaiļu joslā, lai pārbaudītu slēguma pareizību reāllaikā.'
              : 'Select a field component on the left, then click a terminal on the controller graphic or rack below to validate wiring in real time.'}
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

      {/* Controller Selector + Preset Schematics Bar */}
      <div className="rounded-xl border border-slate-700/80 bg-slate-900/80 p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mr-1">
            {lang === 'lv' ? 'Kontrolieris:' : 'Controller:'}
          </span>
          {(
            [
              { id: 'ardo28', label: 'Corrigo Ardo 28 I/O' },
              { id: 'ardo15', label: 'Corrigo Ardo 15 I/O' },
              { id: 'e28', label: 'Corrigo E28 (Legacy)' },
            ] as const
          ).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setController(c.id);
                setWires([]);
                setFeedback(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                controller === c.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-amber-300 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5" />
            {lang === 'lv' ? 'Ielādēt pareizo shēmu:' : 'Load Correct Schematic:'}
          </span>
          {AHU_WIRING_PRESETS.map((preset, idx) => {
            const done = validatedSchematics.includes(preset.id);
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleLoadPreset(preset.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                  activePresetId === preset.id
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-slate-800 border-slate-700 hover:border-slate-500 text-slate-200'
                }`}
              >
                {idx + 1}. {preset.name[lang]} {done ? '✓' : ''}
              </button>
            );
          })}
          {wires.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setWires([]);
                setActivePresetId(null);
                setFeedback(null);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs bg-rose-950/60 hover:bg-rose-900/70 text-rose-300 border border-rose-800/60 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {lang === 'lv' ? 'Notīrīt' : 'Clear'}
            </button>
          )}
        </div>
      </div>

      {controller === 'e28' && (
        <div className="rounded-lg border border-sky-500/40 bg-sky-950/30 px-4 py-2.5 text-xs text-sky-200 flex items-center gap-2">
          <Zap className="w-4 h-4 text-sky-400 shrink-0" />
          {lang === 'lv'
            ? 'Salīdzināšanas režīms (Legacy Corrigo E28): ievēro, ka vecā E sērija izmanto identisku spaiļu loģiku (AI 10–15, DI 20–29, UI 30–35, AO 40–45, DO 50–57), bet Ardo standartizē 45: AGnd un iebūvēto TCP/IP!'
            : 'Legacy E28 Comparison Mode: notice terminal groups match (AI 10–15, DI 20–29, UI 30–35, AO 40–45, DO 50–57), while Ardo standardizes pin 45 AGnd and native TCP/IP!'}
        </div>
      )}

      {/* Main Sandbox Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left Column: Component Catalog & Wiring Options */}
        <div className="xl:col-span-4 space-y-4">
          <div className="rounded-xl border border-slate-700/80 bg-slate-900/80 p-3.5 space-y-2.5">
            <h3 className="text-sm font-semibold text-slate-100">
              {lang === 'lv' ? '1. Izvēlies AHU komponenti' : '1. Pick AHU Component'}
            </h3>
            <div className="space-y-1.5 max-h-[340px] overflow-y-auto pr-1">
              {WIRING_COMPONENTS.map((comp) => {
                const active = selectedComponent.id === comp.id;
                return (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => setSelectedComponent(comp)}
                    className={`w-full text-left p-2.5 rounded-lg border transition flex items-start gap-2.5 cursor-pointer ${
                      active
                        ? 'bg-emerald-500/15 border-emerald-400 text-slate-100'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-600 text-slate-300'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full shrink-0 mt-1 border border-white/40"
                      style={{ backgroundColor: comp.wireColor }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold leading-snug">
                        {comp.name[lang]}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{comp.hint[lang]}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Field Technician Wiring Options (Triggers realistic validation warnings!) */}
          <div className="rounded-xl border border-slate-700/80 bg-slate-900/80 p-3.5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              {lang === 'lv' ? '2. Montāžas parametri (Pārbaude)' : '2. Wiring Conditions (Test Rules)'}
            </h3>

            <label className="flex items-center justify-between gap-2 text-xs text-slate-300 cursor-pointer">
              <span>
                {lang === 'lv'
                  ? 'Kopējā zeme AGnd / G0 pievienota:'
                  : 'Common Ground AGnd / G0 linked:'}
              </span>
              <input
                type="checkbox"
                checked={sharedGroundConnected}
                onChange={(e) => setSharedGroundConnected(e.target.checked)}
                className="accent-emerald-500 w-4 h-4"
              />
            </label>

            <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
              <span>{lang === 'lv' ? 'DI kontakta loģika:' : 'DI Contact Logic:'}</span>
              <div className="flex rounded-md overflow-hidden border border-slate-700">
                {(['NC', 'NO'] as const).map((logic) => (
                  <button
                    key={logic}
                    type="button"
                    onClick={() => setContactLogic(logic)}
                    className={`px-2.5 py-1 font-mono text-xs cursor-pointer ${
                      contactLogic === logic
                        ? logic === 'NC'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-rose-600 text-white'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {logic}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between gap-2 text-xs text-rose-300 cursor-pointer">
              <span>
                {lang === 'lv'
                  ? 'Simulēt 230 V tiešo slodzi uz DO (bez releja):'
                  : 'Simulate direct 230 V load on DO (no relay):'}
              </span>
              <input
                type="checkbox"
                checked={direct230VToDO}
                onChange={(e) => setDirect230VToDO(e.target.checked)}
                className="accent-rose-500 w-4 h-4"
              />
            </label>
          </div>
        </div>

        {/* Right Column: Interactive Controller + Feedback + Wired List */}
        <div className="xl:col-span-8 space-y-4">
          <ControllerViewport
            asset={asset}
            lang={lang}
            mode="wiring"
            terminals={terminals}
            terminalCoords={coords}
            selectedTerminalId={selectedTerminal?.id}
            wires={wires}
            onSelectTerminal={handleWireToTerminal}
          />

          {/* Real-Time Validation Banner */}
          {feedback && (
            <div
              className={`rounded-xl border p-4 flex items-start gap-3 ${
                feedback.severity === 'ok'
                  ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-100'
                  : feedback.severity === 'warning'
                  ? 'bg-amber-950/50 border-amber-500/60 text-amber-100'
                  : 'bg-rose-950/50 border-rose-500/60 text-rose-100'
              }`}
            >
              {feedback.severity === 'ok' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : feedback.severity === 'warning' ? (
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <div className="font-bold text-sm">{feedback.title[lang]}</div>
                <div className="text-xs leading-relaxed opacity-95">{feedback.message[lang]}</div>
              </div>
            </div>
          )}

          {/* Selected Terminal Detail + Interactive Terminal Strip Rack */}
          <div className="rounded-xl border border-slate-700/80 bg-slate-900/80 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-100">
                {lang === 'lv'
                  ? 'Spaiļu bloki (klikšķini spaili, lai pievienotu izvēlēto komponenti)'
                  : 'Terminal Blocks (click any pin to wire selected component)'}
              </h3>
              <span className="text-xs font-mono text-slate-400">
                {lang === 'lv' ? 'Aktīvie vadi:' : 'Wired connections:'}{' '}
                <strong className="text-emerald-400">{wires.length}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(Object.keys(groupedTerminals) as TerminalBlockGroup[]).map((group) => {
                const pins = groupedTerminals[group];
                if (pins.length === 0) return null;
                return (
                  <div
                    key={group}
                    className="rounded-lg bg-slate-950/70 border border-slate-800 p-2.5 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold border ${BLOCK_BADGE[group]}`}
                      >
                        {group}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {pins.length} {lang === 'lv' ? 'spailes' : 'pins'}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {pins.map((pin) => {
                        const wire = wires.find((w) => w.terminalId === pin.id);
                        const isSelected = selectedTerminal?.id === pin.id;
                        return (
                          <button
                            key={pin.id}
                            type="button"
                            onClick={() => handleWireToTerminal(pin)}
                            title={pin.defaultAhuFunction[lang]}
                            className={`px-2 py-1 rounded text-xs font-mono border transition cursor-pointer flex items-center gap-1.5 ${
                              isSelected
                                ? 'border-white bg-slate-800 text-white'
                                : wire
                                ? 'border-emerald-500/60 bg-emerald-950/40 text-emerald-200'
                                : 'border-slate-700 bg-slate-900 hover:border-slate-500 text-slate-300'
                            }`}
                          >
                            {wire && (
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: wire.wireColor }}
                              />
                            )}
                            <span>{pin.marking}</span>
                            <span className="text-[10px] text-slate-500">#{pin.pinNumber}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {selectedTerminal && (
              <div className="rounded-lg bg-slate-950 border border-slate-800 p-3 text-xs space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-emerald-400">
                    {selectedTerminal.marking} (#{selectedTerminal.pinNumber})
                  </span>
                  <span className="text-slate-200 font-semibold">
                    {selectedTerminal.defaultAhuFunction[lang]}
                  </span>
                </div>
                <p className="text-slate-400">{selectedTerminal.wiringTip[lang]}</p>
              </div>
            )}

            {/* Connected Wires Summary */}
            {wires.length > 0 && (
              <div className="pt-2 border-t border-slate-800">
                <div className="text-xs font-semibold text-slate-300 mb-2">
                  {lang === 'lv' ? 'Pievienotie vadi shēmā:' : 'Connected Schematic Wires:'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-44 overflow-y-auto">
                  {wires.map((w) => (
                    <div
                      key={w.id}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded bg-slate-950 border border-slate-800 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: w.wireColor }}
                        />
                        <span className="font-mono text-emerald-300 shrink-0">
                          {w.terminalId}
                          {w.secondaryTerminalId ? ` ↔ ${w.secondaryTerminalId}` : ''}
                        </span>
                        <span className="truncate text-slate-300">{w.label}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setWires((prev) => prev.filter((item) => item.id !== w.id))}
                        className="text-slate-500 hover:text-rose-400 cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
