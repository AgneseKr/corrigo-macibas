// src/modules/Module4Commissioning.tsx
// Module 4: Commissioning & Tuning Simulator
// Workspace 1: Interactive 4-line E3-DSP / Display Menu Emulator
// Workspace 2: Application Tool PID Tuning Simulator + Airflow q = K*sqrt(ΔP) + Network/BMS

import React, { useState, useMemo } from 'react';
import {
  SlidersHorizontal,
  Monitor,
  Activity,
  Wind,
  Network,
  CheckCircle2,
  Lock,
  Unlock,
  Bell,
} from 'lucide-react';
import type { Language } from '../types/training';

interface Module4CommissioningProps {
  lang: Language;
  commissioningTasks: string[];
  onCompleteTask: (taskId: string) => void;
  isCompleted: boolean;
  onMarkComplete: () => void;
}

type AccessLevel = 'Operator' | 'Service' | 'Admin';
type RunMode = 'Auto' | 'Off' | 'Manual';

type LcdScreen =
  | 'HOME'
  | 'MAIN_MENU'
  | 'ACCESS_LEVEL'
  | 'PIN_ENTRY'
  | 'RUN_MODE'
  | 'MANUAL_IO'
  | 'SETPOINTS'
  | 'TIME_CHANNELS'
  | 'ALARMS';

export const Module4Commissioning: React.FC<Module4CommissioningProps> = ({
  lang,
  commissioningTasks,
  onCompleteTask,
  isCompleted,
  onMarkComplete,
}) => {
  const [workspace, setWorkspace] = useState<'lcd' | 'pid'>('lcd');

  // === WORKSPACE 1: E3-DSP / DISPLAY EMULATOR STATE ===
  const [screen, setScreen] = useState<LcdScreen>('HOME');
  const [cursor, setCursor] = useState<number>(0);
  const [accessLevel, setAccessLevel] = useState<AccessLevel>('Operator');
  const [targetAccessLevel, setTargetAccessLevel] = useState<AccessLevel>('Service');
  const [pinDigits, setPinDigits] = useState<[number, number, number, number]>([2, 2, 2, 2]);
  const [pinPos, setPinPos] = useState<number>(0);
  const [pinError, setPinError] = useState<string>('');

  const [runMode, setRunMode] = useState<RunMode>('Auto');
  const [supplySetpoint, setSupplySetpoint] = useState<number>(21.0);
  const [cascadeEnabled, setCascadeEnabled] = useState<boolean>(true);
  const [supplyMinLimit, setSupplyMinLimit] = useState<number>(15.0);
  const [supplyMaxLimit, setSupplyMaxLimit] = useState<number>(30.0);
  const [scheduleRange, setScheduleRange] = useState<string>('07:00-19:00');
  const [manualOutputs, setManualOutputs] = useState({
    ao1Heat: 0,
    ao2Rotor: 0,
    ao4SupFan: 65,
    do4Pump: false,
  });
  const [activeAlarm, setActiveAlarm] = useState<boolean>(true);

  const mainMenuItems = [
    { id: 'RUN_MODE' as const, label: '1. Operating Mode' },
    { id: 'SETPOINTS' as const, label: '2. Temp & Cascade' },
    { id: 'MANUAL_IO' as const, label: '3. Manual I/O Test' },
    { id: 'TIME_CHANNELS' as const, label: '4. Time Channels' },
    { id: 'ACCESS_LEVEL' as const, label: '5. Access Level' },
  ];

  const handleLcdButton = (btn: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'OK' | 'C' | 'ALARM') => {
    setPinError('');
    if (btn === 'ALARM') {
      setScreen('ALARMS');
      setCursor(0);
      return;
    }

    if (btn === 'C') {
      if (screen === 'HOME') return;
      if (screen === 'MAIN_MENU') setScreen('HOME');
      else setScreen('MAIN_MENU');
      setCursor(0);
      return;
    }

    if (screen === 'HOME') {
      if (btn === 'OK' || btn === 'RIGHT') {
        setScreen('MAIN_MENU');
        setCursor(0);
      }
      return;
    }

    if (screen === 'MAIN_MENU') {
      if (btn === 'DOWN') setCursor((c) => (c + 1) % mainMenuItems.length);
      if (btn === 'UP') setCursor((c) => (c - 1 + mainMenuItems.length) % mainMenuItems.length);
      if (btn === 'OK' || btn === 'RIGHT') {
        const chosen = mainMenuItems[cursor].id;
        setScreen(chosen);
        setCursor(0);
      }
      return;
    }

    if (screen === 'ACCESS_LEVEL') {
      const levels: AccessLevel[] = ['Operator', 'Service', 'Admin'];
      if (btn === 'DOWN') setCursor((c) => (c + 1) % 3);
      if (btn === 'UP') setCursor((c) => (c - 1 + 3) % 3);
      if (btn === 'OK') {
        const picked = levels[cursor];
        if (picked === 'Operator') {
          setAccessLevel('Operator');
          setScreen('MAIN_MENU');
        } else {
          setTargetAccessLevel(picked);
          setPinDigits(picked === 'Service' ? [2, 2, 2, 0] : [1, 1, 1, 0]);
          setPinPos(3);
          setScreen('PIN_ENTRY');
        }
      }
      return;
    }

    if (screen === 'PIN_ENTRY') {
      if (btn === 'LEFT') setPinPos((p) => (p + 3) % 4);
      if (btn === 'RIGHT') setPinPos((p) => (p + 1) % 4);
      if (btn === 'UP') {
        setPinDigits((d) => {
          const next = [...d] as [number, number, number, number];
          next[pinPos] = (next[pinPos] + 1) % 10;
          return next;
        });
      }
      if (btn === 'DOWN') {
        setPinDigits((d) => {
          const next = [...d] as [number, number, number, number];
          next[pinPos] = (next[pinPos] + 9) % 10;
          return next;
        });
      }
      if (btn === 'OK') {
        const code = pinDigits.join('');
        const expected = targetAccessLevel === 'Service' ? '2222' : '1111';
        if (code === expected) {
          setAccessLevel(targetAccessLevel);
          onCompleteTask('lcd-access');
          setScreen('MAIN_MENU');
        } else {
          setPinError(
            lang === 'lv'
              ? `Nepareizs kods! (${targetAccessLevel}: ${expected})`
              : `Invalid code! (${targetAccessLevel}: ${expected})`
          );
        }
      }
      return;
    }

    if (screen === 'RUN_MODE') {
      const modes: RunMode[] = ['Auto', 'Off', 'Manual'];
      if (btn === 'DOWN') setCursor((c) => (c + 1) % 3);
      if (btn === 'UP') setCursor((c) => (c - 1 + 3) % 3);
      if (btn === 'OK') {
        if (accessLevel === 'Operator' && modes[cursor] === 'Manual') {
          setPinError(lang === 'lv' ? 'Nepieciešams Service līmenis (2222)!' : 'Service level (2222) required!');
          return;
        }
        setRunMode(modes[cursor]);
        onCompleteTask('lcd-mode');
        setScreen('HOME');
      }
      return;
    }

    if (screen === 'MANUAL_IO') {
      if (accessLevel === 'Operator') {
        if (btn === 'OK') {
          setPinError(lang === 'lv' ? 'Piekļuve liegta Operator līmenī!' : 'Locked in Operator level!');
        }
        return;
      }
      if (btn === 'DOWN') setCursor((c) => (c + 1) % 4);
      if (btn === 'UP') setCursor((c) => (c - 1 + 4) % 4);
      if (btn === 'RIGHT' || btn === 'OK') {
        setManualOutputs((prev) => {
          onCompleteTask('lcd-manual');
          if (cursor === 0) return { ...prev, ao1Heat: Math.min(100, prev.ao1Heat + 25) };
          if (cursor === 1) return { ...prev, ao2Rotor: Math.min(100, prev.ao2Rotor + 25) };
          if (cursor === 2) return { ...prev, ao4SupFan: Math.min(100, prev.ao4SupFan + 15) };
          return { ...prev, do4Pump: !prev.do4Pump };
        });
      }
      if (btn === 'LEFT') {
        setManualOutputs((prev) => {
          if (cursor === 0) return { ...prev, ao1Heat: Math.max(0, prev.ao1Heat - 25) };
          if (cursor === 1) return { ...prev, ao2Rotor: Math.max(0, prev.ao2Rotor - 25) };
          if (cursor === 2) return { ...prev, ao4SupFan: Math.max(0, prev.ao4SupFan - 15) };
          return { ...prev, do4Pump: !prev.do4Pump };
        });
      }
      return;
    }

    if (screen === 'SETPOINTS') {
      if (btn === 'DOWN') setCursor((c) => (c + 1) % 4);
      if (btn === 'UP') setCursor((c) => (c - 1 + 4) % 4);
      if (btn === 'RIGHT' || btn === 'OK') {
        if (cursor === 0) setSupplySetpoint((v) => Math.min(30, +(v + 0.5).toFixed(1)));
        if (cursor === 1) setCascadeEnabled((v) => !v);
        if (cursor === 2) setSupplyMinLimit((v) => Math.min(22, +(v + 1).toFixed(1)));
        if (cursor === 3) setSupplyMaxLimit((v) => Math.min(40, +(v + 1).toFixed(1)));
      }
      if (btn === 'LEFT') {
        if (cursor === 0) setSupplySetpoint((v) => Math.max(12, +(v - 0.5).toFixed(1)));
        if (cursor === 1) setCascadeEnabled((v) => !v);
        if (cursor === 2) setSupplyMinLimit((v) => Math.max(10, +(v - 1).toFixed(1)));
        if (cursor === 3) setSupplyMaxLimit((v) => Math.max(22, +(v - 1).toFixed(1)));
      }
      return;
    }

    if (screen === 'TIME_CHANNELS') {
      const slots = ['07:00-19:00', '06:00-22:00', '24h Continuous'];
      if (btn === 'RIGHT' || btn === 'UP' || btn === 'DOWN') {
        const idx = (slots.indexOf(scheduleRange) + 1) % slots.length;
        setScheduleRange(slots[idx]);
      }
      if (btn === 'OK') setScreen('MAIN_MENU');
      return;
    }

    if (screen === 'ALARMS') {
      if (btn === 'OK') {
        setActiveAlarm(false);
      }
    }
  };

  const renderLcdLines = (): string[] => {
    switch (screen) {
      case 'HOME':
        return [
          `Sup:${(20.6 + (manualOutputs.ao1Heat > 0 ? 1.8 : 0)).toFixed(1)}C  SP:${supplySetpoint.toFixed(1)}C`,
          `Mode:${runMode.padEnd(6)} Lvl:${accessLevel.slice(0, 4)}`,
          `AO1:${String(manualOutputs.ao1Heat).padStart(3)}% DO4:${manualOutputs.do4Pump ? 'ON ' : 'OFF'}`,
          activeAlarm ? '! ALARM ACTIVE [OK]' : 'Press [OK] -> Menu  ',
        ];
      case 'MAIN_MENU':
        return [0, 1, 2, 3].map((offset) => {
          const idx = (Math.floor(cursor / 4) * 4 + offset) % mainMenuItems.length;
          const prefix = idx === cursor ? '>' : ' ';
          return `${prefix}${mainMenuItems[idx].label}`.slice(0, 20);
        });
      case 'ACCESS_LEVEL':
        return [
          'Select Access Level:',
          `${cursor === 0 ? '>' : ' '} Operator (Read/SP)`,
          `${cursor === 1 ? '>' : ' '} Service  (PIN 2222)`,
          `${cursor === 2 ? '>' : ' '} Admin    (PIN 1111)`,
        ];
      case 'PIN_ENTRY': {
        const dStr = pinDigits.map((d, i) => (i === pinPos ? `[${d}]` : ` ${d} `)).join('');
        return [
          `Enter ${targetAccessLevel} PIN:`,
          dStr,
          '▲▼:Digit  ◀▶:Move',
          'OK:Confirm  C:Back',
        ];
      }
      case 'RUN_MODE':
        return [
          'AHU Operating Mode:',
          `${cursor === 0 ? '>' : ' '} Auto (Time Sched.)`,
          `${cursor === 1 ? '>' : ' '} Off  (Stopped)`,
          `${cursor === 2 ? '>' : ' '} Manual (Service)`,
        ];
      case 'MANUAL_IO':
        if (accessLevel === 'Operator') {
          return [
            'Manual I/O Locked!',
            'Switch Access Level',
            'to Service (2222)',
            'Press C to return',
          ];
        }
        return [
          `${cursor === 0 ? '>' : ' '} AO1 Heat:  ${manualOutputs.ao1Heat}%`,
          `${cursor === 1 ? '>' : ' '} AO2 Rotor: ${manualOutputs.ao2Rotor}%`,
          `${cursor === 2 ? '>' : ' '} AO4 Fan:   ${manualOutputs.ao4SupFan}%`,
          `${cursor === 3 ? '>' : ' '} DO4 Pump:  ${manualOutputs.do4Pump ? 'ON' : 'OFF'}`,
        ];
      case 'SETPOINTS':
        return [
          `${cursor === 0 ? '>' : ' '} Supply SP: ${supplySetpoint.toFixed(1)}C`,
          `${cursor === 1 ? '>' : ' '} Cascade:   ${cascadeEnabled ? 'ON ' : 'OFF'}`,
          `${cursor === 2 ? '>' : ' '} Sup Min:   ${supplyMinLimit.toFixed(1)}C`,
          `${cursor === 3 ? '>' : ' '} Sup Max:   ${supplyMaxLimit.toFixed(1)}C`,
        ];
      case 'TIME_CHANNELS':
        return [
          'Time Channel 1:',
          `Mon-Fri: ${scheduleRange}`,
          '◀▶:Change  OK:Save',
          'Ext Run: 60 min',
        ];
      case 'ALARMS':
        return activeAlarm
          ? [
              'Active Alarms (1):',
              'B: Filter Guard DI5',
              'Press [OK] to Reset',
              'Press [C] to Exit',
            ]
          : [
              'Active Alarms (0):',
              'No active faults.',
              'System Healthy',
              'Press [C] to Exit',
            ];
    }
  };

  // === WORKSPACE 2: PID TUNING SIMULATOR & AIRFLOW CALCULATOR ===
  const [pBand, setPBand] = useState<number>(18);
  const [iTime, setITime] = useState<number>(150);

  const pidSeries = useMemo(() => {
    // Discrete closed-loop thermal coil simulation over 60 steps (10 min window)
    const setpoint = 21.0;
    let temp = 16.0;
    let integral = 0;
    let valve = 30;
    const points: Array<{ step: number; temp: number; valve: number }> = [];
    const dt = 10; // 10 s per step
    let prevValve = 30;

    for (let s = 0; s <= 60; s++) {
      const error = setpoint - temp;
      integral += (error * dt) / Math.max(5, iTime);
      const pTerm = (error / Math.max(0.5, pBand)) * 100;
      const rawValve = Math.max(0, Math.min(100, 35 + pTerm + integral * 32));
      // Actuator travel lag
      valve = prevValve + (rawValve - prevValve) * 0.45;
      prevValve = valve;
      // First-order thermal response + slight dead-time feel
      const targetEq = 13.0 + (valve / 100) * 22.0;
      temp = temp + (targetEq - temp) * 0.22;
      points.push({ step: s, temp: +temp.toFixed(2), valve: +valve.toFixed(1) });
    }
    return points;
  }, [pBand, iTime]);

  const pidDiagnosis = useMemo(() => {
    if (pBand <= 6) {
      return {
        status: 'hunting',
        title: {
          lv: 'Nestabila svārstīšanās (Hunting / Vārsts zāģē!)',
          en: 'Unstable Oscillation (Hunting!)',
        },
        desc: {
          lv: 'P-band ir pārāk šaurs! Neliela temperatūras kļūda izraisa strauju vārsta atvēršanos/aizvēršanos. Palielini P-band uz 15–25 °C.',
          en: 'P-band is too narrow! Small errors slam the valve open and shut. Widen P-band to 15–25 °C.',
        },
      };
    }
    if (iTime >= 240 && pBand >= 28) {
      return {
        status: 'sluggish',
        title: {
          lv: 'Pārāk lēna reakcija (Sluggish Response)',
          en: 'Sluggish Response',
        },
        desc: {
          lv: 'Gan P-band, gan I-time ir pārāk lieli — sistēma ļoti lēni sasniedz 21.0 °C uzdevumu.',
          en: 'Both P-band and I-time are too conservative — supply temp takes too long to settle at 21.0 °C.',
        },
      };
    }
    return {
      status: 'optimal',
      title: {
        lv: 'Stabila un precīza PID regulēšana',
        en: 'Stable & Well-Damped PID Loop',
      },
      desc: {
        lv: 'P-band (15–25 °C) un I-time (100–180 s) nodrošina ātru pāreju uz 21.0 °C bez vārsta nodiluma.',
        en: 'P-band (15–25 °C) and I-time (100–180 s) track 21.0 °C smoothly without actuator wear.',
      },
    };
  }, [pBand, iTime]);

  // Airflow Control Calculator: q = K * sqrt(ΔP)
  const [airflowMode, setAirflowMode] = useState<'pressure' | 'flow'>('flow');
  const [kFactor, setKFactor] = useState<number>(115);
  const [deltaP, setDeltaP] = useState<number>(225);
  const calculatedFlowLs = Math.round((kFactor * Math.sqrt(Math.max(0, deltaP))) / 3.6);
  const calculatedFlowM3h = Math.round(kFactor * Math.sqrt(Math.max(0, deltaP)));

  // Network / BMS Checklist
  const [bmsProtocol, setBmsProtocol] = useState<'modbus_rtu' | 'bacnet_ip' | 'cloudigo'>('modbus_rtu');

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium mb-2">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {lang === 'lv'
              ? '4. modulis • Ieregulēšana & PID'
              : 'Module 4 • Commissioning & PID'}
          </div>
          <h2 className="text-2xl font-bold text-slate-100">
            {lang === 'lv'
              ? 'Displeja simulators (E3-DSP), PID līknes un BMS iestatīšana'
              : 'E3-DSP Display Emulator, PID Tuning & Airflow/BMS Setup'}
          </h2>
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

      {/* Workspace Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setWorkspace('lcd')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
            workspace === 'lcd'
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          <Monitor className="w-4 h-4" />
          {lang === 'lv'
            ? '1. Darba zona: Displeja / E3-DSP Simulators'
            : '1. Workspace: Display / E3-DSP Simulator'}
        </button>
        <button
          type="button"
          onClick={() => setWorkspace('pid')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
            workspace === 'pid'
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          <Activity className="w-4 h-4" />
          {lang === 'lv'
            ? '2. Darba zona: PID Tuning, Gaisa plūsma & Tīkls'
            : '2. Workspace: PID Tuning, Airflow & Network'}
        </button>
      </div>

      {workspace === 'lcd' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Hardware E3-DSP Chassis */}
          <div className="lg:col-span-7 rounded-2xl border-2 border-slate-700 bg-slate-900 p-5 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-emerald-600 text-white text-xs font-black tracking-widest">
                  REGIN
                </span>
                <span className="font-mono text-sm text-slate-300 font-bold">
                  E3-DSP / Ardo DW LCD
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono">
                {accessLevel === 'Operator' ? (
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                ) : (
                  <Unlock className="w-3.5 h-3.5 text-emerald-400" />
                )}
                <span className="text-slate-300">{accessLevel}</span>
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    activeAlarm ? 'bg-rose-500 animate-ping' : 'bg-emerald-500'
                  }`}
                />
              </div>
            </div>

            {/* 4-Line Backlit LCD */}
            <div className="lcd-screen rounded-xl p-4 font-mono text-base sm:text-lg font-bold leading-relaxed tracking-wide select-none">
              {renderLcdLines().map((line, idx) => (
                <div key={idx} className="whitespace-pre overflow-hidden">
                  {line}
                </div>
              ))}
            </div>

            {pinError && (
              <div className="text-xs text-rose-300 bg-rose-950/60 border border-rose-700/60 rounded px-3 py-1.5 font-mono">
                {pinError}
              </div>
            )}

            {/* Tactile Navigation Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-2">
              {/* Action Buttons */}
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => handleLcdButton('C')}
                  className="flex-1 py-3 rounded-lg bg-slate-800 hover:bg-slate-700 active:scale-95 border border-slate-600 font-mono font-bold text-slate-200 cursor-pointer transition"
                >
                  C (ESC)
                </button>
                <button
                  type="button"
                  onClick={() => handleLcdButton('ALARM')}
                  className="flex-1 py-3 rounded-lg bg-rose-900/70 hover:bg-rose-800 active:scale-95 border border-rose-600/70 font-mono font-bold text-rose-100 inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
                >
                  <Bell className="w-4 h-4" />
                  ALARM
                </button>
              </div>

              {/* D-Pad + OK */}
              <div className="grid grid-cols-3 gap-2 max-w-[220px] mx-auto w-full">
                <div />
                <button
                  type="button"
                  onClick={() => handleLcdButton('UP')}
                  className="py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 active:scale-95 border border-slate-600 font-bold text-slate-100 cursor-pointer"
                >
                  ▲
                </button>
                <div />
                <button
                  type="button"
                  onClick={() => handleLcdButton('LEFT')}
                  className="py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 active:scale-95 border border-slate-600 font-bold text-slate-100 cursor-pointer"
                >
                  ◀
                </button>
                <button
                  type="button"
                  onClick={() => handleLcdButton('OK')}
                  className="py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 active:scale-95 border border-emerald-400 font-mono font-bold text-white cursor-pointer"
                >
                  OK
                </button>
                <button
                  type="button"
                  onClick={() => handleLcdButton('RIGHT')}
                  className="py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 active:scale-95 border border-slate-600 font-bold text-slate-100 cursor-pointer"
                >
                  ▶
                </button>
                <div />
                <button
                  type="button"
                  onClick={() => handleLcdButton('DOWN')}
                  className="py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 active:scale-95 border border-slate-600 font-bold text-slate-100 cursor-pointer"
                >
                  ▼
                </button>
                <div />
              </div>
            </div>
          </div>

          {/* Field Practice Checklist */}
          <div className="lg:col-span-5 rounded-xl border border-slate-700/80 bg-slate-900/80 p-4 space-y-4">
            <h3 className="text-sm font-bold text-slate-100">
              {lang === 'lv'
                ? 'Praktiskie uzdevumi uz displeja:'
                : 'Hands-On Display Tasks:'}
            </h3>
            <div className="space-y-2.5 text-xs">
              {[
                {
                  id: 'lcd-access',
                  lv: '1. Atver izvēlni [OK] → 5. Access Level → pārej uz Service (PIN: 2222) vai Admin (PIN: 1111).',
                  en: '1. Open Menu [OK] → 5. Access Level → unlock Service (PIN: 2222) or Admin (PIN: 1111).',
                },
                {
                  id: 'lcd-mode',
                  lv: '2. Pārslēdz darba režīmu uz Manual vai Auto (1. Operating Mode).',
                  en: '2. Switch operating mode to Manual or Auto (1. Operating Mode).',
                },
                {
                  id: 'lcd-manual',
                  lv: '3. Atver 3. Manual I/O Test un piespied AO1 Heat uz 50% vai ieslēdz DO4 sūkni.',
                  en: '3. Enter 3. Manual I/O Test and force AO1 Heat to 50% or toggle DO4 Pump ON.',
                },
              ].map((t) => {
                const done = commissioningTasks.includes(t.id);
                return (
                  <div
                    key={t.id}
                    className={`p-3 rounded-lg border flex items-start gap-2.5 ${
                      done
                        ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                        : 'bg-slate-950/70 border-slate-800 text-slate-300'
                    }`}
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        done ? 'text-emerald-400' : 'text-slate-600'
                      }`}
                    />
                    <span>{t[lang]}</span>
                  </div>
                );
              })}
            </div>

            <div className="rounded-lg bg-slate-950 border border-slate-800 p-3 text-xs text-slate-400 space-y-1">
              <div className="font-semibold text-slate-200">
                {lang === 'lv' ? 'Ātrais ceļvedis:' : 'Quick Reference:'}
              </div>
              <p>
                {lang === 'lv'
                  ? 'Nospied ALARM, lai apskatītu un kvitētu B-klases filtra trauksmi. Izvēlnē "2. Temp & Cascade" vari testēt kaskādi un Min/Max robežas.'
                  : 'Press ALARM to view and reset the Class B filter alert. Inside "2. Temp & Cascade" you can adjust cascade and Min/Max supply bounds.'}
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* WORKSPACE 2: PID TUNING + AIRFLOW + NETWORK */
        <div className="space-y-5">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* PID Controls */}
            <div className="xl:col-span-4 rounded-xl border border-slate-700/80 bg-slate-900/80 p-4 space-y-4">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-emerald-400" />
                <h3 className="font-semibold text-slate-100">
                  {lang === 'lv'
                    ? 'Pieplūdes temperatūras PID regulēšana'
                    : 'Supply Air PID Tuning'}
                </h3>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300">P-band (Proporcionālā josla)</span>
                    <span className="font-mono font-bold text-sky-400">{pBand} °C</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={45}
                    value={pBand}
                    onChange={(e) => {
                      setPBand(Number(e.target.value));
                      onCompleteTask('pid-tuned');
                    }}
                    className="w-full accent-sky-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                    <span>1 °C (Agresīvs)</span>
                    <span>20 °C (Standarts)</span>
                    <span>45 °C (Lēns)</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300">I-time (Integrēšanas laiks)</span>
                    <span className="font-mono font-bold text-amber-400">{iTime} s</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={300}
                    step={5}
                    value={iTime}
                    onChange={(e) => {
                      setITime(Number(e.target.value));
                      onCompleteTask('pid-tuned');
                    }}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                    <span>10 s (Ātrs)</span>
                    <span>150 s (Standarts)</span>
                    <span>300 s (Lēns)</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setPBand(2);
                      setITime(15);
                    }}
                    className="px-2.5 py-1 rounded text-xs bg-rose-950/60 border border-rose-700/60 text-rose-200 cursor-pointer"
                  >
                    {lang === 'lv' ? 'Simulēt zāģēšanu' : 'Demo Hunting'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPBand(20);
                      setITime(150);
                    }}
                    className="px-2.5 py-1 rounded text-xs bg-emerald-950/60 border border-emerald-700/60 text-emerald-200 cursor-pointer"
                  >
                    {lang === 'lv' ? 'Optimāls AHU' : 'Optimal AHU'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPBand(40);
                      setITime(290);
                    }}
                    className="px-2.5 py-1 rounded text-xs bg-amber-950/60 border border-amber-700/60 text-amber-200 cursor-pointer"
                  >
                    {lang === 'lv' ? 'Lēna reakcija' : 'Demo Sluggish'}
                  </button>
                </div>
              </div>

              <div
                className={`rounded-lg p-3 border text-xs space-y-1 ${
                  pidDiagnosis.status === 'optimal'
                    ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-100'
                    : pidDiagnosis.status === 'hunting'
                    ? 'bg-rose-950/40 border-rose-500/40 text-rose-100'
                    : 'bg-amber-950/40 border-amber-500/40 text-amber-100'
                }`}
              >
                <div className="font-bold">{pidDiagnosis.title[lang]}</div>
                <p className="opacity-90">{pidDiagnosis.desc[lang]}</p>
              </div>
            </div>

            {/* Real-Time SVG Trend Chart */}
            <div className="xl:col-span-8 rounded-xl border border-slate-700/80 bg-slate-900/80 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h4 className="text-sm font-semibold text-slate-100">
                  {lang === 'lv'
                    ? 'Reāllaika PID pārejas procesa grafiks (Setpoint = 21.0 °C)'
                    : 'Real-Time PID Step Response Trend (Setpoint = 21.0 °C)'}
                </h4>
                <div className="flex items-center gap-4 text-xs font-mono">
                  <span className="flex items-center gap-1.5 text-sky-400">
                    <span className="w-3 h-0.5 bg-sky-400 inline-block" />
                    Supply Temp (°C)
                  </span>
                  <span className="flex items-center gap-1.5 text-amber-400">
                    <span className="w-3 h-0.5 bg-amber-400 inline-block" />
                    Valve AO1 (%)
                  </span>
                </div>
              </div>

              <svg viewBox="0 0 680 260" className="w-full h-auto bg-slate-950 rounded-lg border border-slate-800">
                {/* Grid lines */}
                {[12, 15, 18, 21, 24, 27, 30].map((t) => {
                  const y = 230 - ((t - 10) / 22) * 200;
                  return (
                    <g key={t}>
                      <line
                        x1="46"
                        y1={y}
                        x2="650"
                        y2={y}
                        stroke={t === 21 ? '#22c55e66' : '#1e293b'}
                        strokeDasharray={t === 21 ? '6 4' : undefined}
                      />
                      <text x="8" y={y + 4} fill="#64748b" fontSize="10" fontFamily="monospace">
                        {t}°C
                      </text>
                    </g>
                  );
                })}

                {/* Valve % polyline */}
                <polyline
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="2"
                  opacity="0.7"
                  points={pidSeries
                    .map((p) => {
                      const x = 46 + (p.step / 60) * 604;
                      const y = 230 - (p.valve / 100) * 200;
                      return `${x.toFixed(1)},${y.toFixed(1)}`;
                    })
                    .join(' ')}
                />

                {/* Supply Air Temp polyline */}
                <polyline
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="3"
                  points={pidSeries
                    .map((p) => {
                      const x = 46 + (p.step / 60) * 604;
                      const y = 230 - ((p.temp - 10) / 22) * 200;
                      return `${x.toFixed(1)},${y.toFixed(1)}`;
                    })
                    .join(' ')}
                />
                <text x="580" y="250" fill="#64748b" fontSize="10" fontFamily="monospace">
                  Time (0 → 10 min)
                </text>
              </svg>
            </div>
          </div>

          {/* Bottom Grid: Airflow K-factor Calculator + Network/BMS Guide */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Airflow Control & K-Factor Calculator */}
            <div className="rounded-xl border border-slate-700/80 bg-slate-900/80 p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Wind className="w-5 h-5 text-cyan-400" />
                  <h3 className="font-semibold text-slate-100">
                    {lang === 'lv'
                      ? 'Gaisa plūsmas regulēšana & K-faktora kalkulators'
                      : 'Airflow Control & K-Factor Calculator'}
                  </h3>
                </div>
                <div className="flex rounded-lg overflow-hidden border border-slate-700 text-xs">
                  <button
                    type="button"
                    onClick={() => setAirflowMode('pressure')}
                    className={`px-2.5 py-1 cursor-pointer ${
                      airflowMode === 'pressure' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    Const Pa
                  </button>
                  <button
                    type="button"
                    onClick={() => setAirflowMode('flow')}
                    className={`px-2.5 py-1 cursor-pointer ${
                      airflowMode === 'flow' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    q = K·√ΔP
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">
                    {lang === 'lv' ? 'Ventilatora K-faktors (m³/h)' : 'Fan K-factor (m³/h)'}
                  </label>
                  <input
                    type="number"
                    value={kFactor}
                    onChange={(e) => setKFactor(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-700 font-mono text-sm text-cyan-300"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">
                    {lang === 'lv' ? 'Izmērītais ΔP (Pa)' : 'Measured ΔP (Pa)'}
                  </label>
                  <input
                    type="number"
                    value={deltaP}
                    onChange={(e) => setDeltaP(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-700 font-mono text-sm text-emerald-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-950 border border-slate-800 p-3 font-mono">
                <div>
                  <div className="text-[11px] text-slate-400">q = K × √ΔP (m³/h)</div>
                  <div className="text-xl font-bold text-cyan-400">{calculatedFlowM3h} m³/h</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">q (l/s)</div>
                  <div className="text-xl font-bold text-emerald-400">{calculatedFlowLs} l/s</div>
                </div>
              </div>

              <p className="text-xs text-slate-400">
                {airflowMode === 'pressure'
                  ? lang === 'lv'
                    ? 'Pastāvīga spiediena (Pa) režīmā VAV vārstiem aizveroties, Corrigo uztur kanālā nemainīgu statisko spiedienu (piem., 180 Pa).'
                    : 'In Constant Pressure mode, Corrigo maintains fixed duct static pressure (e.g., 180 Pa) as VAV dampers modulate.'
                  : lang === 'lv'
                  ? 'Pastāvīgas plūsmas (CAV) režīmā Corrigo izmanto ventilatora ieplūdes spiedienu ΔP un ražotāja K-faktoru (piem., Ziehl-Abegg/ebm-papst), lai aprēķinātu precīzu m³/h vai l/s.'
                  : 'In Constant Airflow mode, Corrigo uses fan inlet ΔP and manufacturer K-factor to compute exact m³/h or l/s.'}
              </p>
            </div>

            {/* Network & BMS Setup Guide */}
            <div className="rounded-xl border border-slate-700/80 bg-slate-900/80 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Network className="w-5 h-5 text-emerald-400" />
                  <h3 className="font-semibold text-slate-100">
                    {lang === 'lv'
                      ? 'Tīkla, Modbus RTU & CLOUDigo ceļvedis'
                      : 'Network, Modbus RTU & CLOUDigo Checklist'}
                  </h3>
                </div>
              </div>

              <div className="flex gap-1.5">
                {(
                  [
                    { id: 'modbus_rtu', label: 'Modbus RTU (RS485)' },
                    { id: 'bacnet_ip', label: 'TCP/IP & BACnet/IP' },
                    { id: 'cloudigo', label: 'CLOUDigo' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setBmsProtocol(tab.id)}
                    className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                      bmsProtocol === tab.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="rounded-lg bg-slate-950 border border-slate-800 p-3.5 text-xs text-slate-300 space-y-2">
                {bmsProtocol === 'modbus_rtu' && (
                  <>
                    <div className="font-mono text-emerald-400 font-bold">
                      Port 1 (60: A+ / 61: B- / 62: N)
                    </div>
                    <ul className="list-disc pl-4 space-y-1">
                      <li>Baud Rate: 9600 / 19200 / 38400 bps (jāsakrīt ar BMS Master)</li>
                      <li>Parity & Stop: parasti 8E1 (Even, 1 Stop) vai 8N1</li>
                      <li>Slave ID: unikāla adrese 1–247 uz katra kontroliera</li>
                      <li>120 Ω terminācijas rezistors abos RS485 kopnes galos</li>
                    </ul>
                  </>
                )}
                {bmsProtocol === 'bacnet_ip' && (
                  <>
                    <div className="font-mono text-sky-400 font-bold">
                      RJ45 Ethernet — Default IP: 10.0.48.94 (or DHCP)
                    </div>
                    <ul className="list-disc pl-4 space-y-1">
                      <li>Pārbaudi kontroliera IP uz displeja: System → TCP/IP Settings</li>
                      <li>BACnet/IP UDP ports: 47808 (0xBAC0), unikāls Device Instance ID</li>
                      <li>Modbus TCP ports: 502 (atbalsta vienlaicīgu Web UI un BMS aptauju)</li>
                      <li>Application Tool automātiski atrod Ardo lokālajā tīklā</li>
                    </ul>
                  </>
                )}
                {bmsProtocol === 'cloudigo' && (
                  <>
                    <div className="font-mono text-amber-400 font-bold">
                      Regin CLOUDigo Cloud Portal
                    </div>
                    <ul className="list-disc pl-4 space-y-1">
                      <li>Nepieciešams interneta savienojums uz Ardo RJ45 porta (Gateway + DNS)</li>
                      <li>Iespējo CLOUDigo komunikāciju Application Tool → Communication</li>
                      <li>Reģistrē kontroliera sērijas numuru / PIN CLOUDigo portālā</li>
                      <li>Nodrošina attālinātu trendu, trauksmju un iestatījumu uzraudzību bez VPN</li>
                    </ul>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
