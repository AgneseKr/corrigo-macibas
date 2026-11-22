// src/modules/AhuLiveVisualizer.tsx
// Interactive BMS/SCADA 2.5D Cutaway AHU Visualization side-by-side with a clickable ("spaidāms")
// Regin Corrigo Ardo 28 controller.
// Includes:
// - Mini ON/OFF/% switches directly INSIDE every HUD box on the AHU schematic + fine % slider bar
// - Independent Intake & Exhaust Damper % control, independent Supply & Extract Fan % control
// - Real-time physical & aerodynamic consequences (pressure balance, vacuum/overpressure, thermal drop, frost)
// - 4 Saveable Training Variants (persisted in localStorage) + "Troubleshoot Mystery Mode" + "Reset to Normal"

import React, { useState, useMemo, useEffect } from 'react';
import {
  Power,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  Zap,
  Bell,
  Snowflake,
  Flame,
  Droplets,
  Fan,
  Wind,
  Thermometer,
  RotateCcw,
  Save,
  Sliders,
  Maximize2,
  Minimize2,
  Columns2,
} from 'lucide-react';
import { AHU_WIRING_PRESETS } from '../data/corrigoArdo28Data';
import type { Language } from '../types/training';

interface AhuLiveVisualizerProps {
  lang: Language;
}

type AhuVariantId = 'rotary-water' | 'plate-electric' | 'cooling-co2';

type FaultId =
  | 'none'
  | 'fire_nc_open'
  | 'missing_gdo'
  | 'supply_pt1000_open'
  | 'fan_dp_detached'
  | 'missing_agnd_valve'
  | 'frost_pump_off'
  | 'capillary_frost_trip'
  | 'rotor_belt_broken'
  | 'heater_klixon_trip';

type TempControlMode = 'supply' | 'extract_cascade';
type FanControlMode = 'fixed' | 'co2_dcv';
type LcdMenuPage =
  | 'STATUS'
  | 'CTRL_MODE'
  | 'SETPOINT'
  | 'CO2_PPM'
  | 'OUTDOOR_EXT'
  | 'MANUAL_IO'
  | 'ALARM_VIEW';

type OverrideState<T> = 'AUTO' | T;

interface ManualOverridesState {
  intakeDamper: OverrideState<number>;  // 'AUTO' | 0..100
  exhaustDamper: OverrideState<number>; // 'AUTO' | 0..100
  recovery: OverrideState<number>;      // 'AUTO' | 0..100
  ao1Heat: OverrideState<number>;       // 'AUTO' | 0..100
  ao3Cool: OverrideState<number>;       // 'AUTO' | 0..100
  do4Pump: OverrideState<boolean>;      // 'AUTO' | true | false
  do6CoolPump: OverrideState<boolean>;  // 'AUTO' | true | false
  supplyFan: OverrideState<number>;     // 'AUTO' | 0..100
  extractFan: OverrideState<number>;    // 'AUTO' | 0..100
}

interface SavedSnapshot {
  slot: number;
  label: string;
  variant: AhuVariantId;
  powerOn: boolean;
  activeFault: FaultId;
  tempControlMode: TempControlMode;
  fanControlMode: FanControlMode;
  supplySetpoint: number;
  extractSetpoint: number;
  outdoorTemp: number;
  extractTemp: number;
  co2Ppm: number;
  co2SetpointPpm: number;
  overrides: ManualOverridesState;
}

const SLOTS_STORAGE_KEY = 'regin-ahu-saved-variants-v1';

const DEFAULT_OVERRIDES: ManualOverridesState = {
  intakeDamper: 'AUTO',
  exhaustDamper: 'AUTO',
  recovery: 'AUTO',
  ao1Heat: 'AUTO',
  ao3Cool: 'AUTO',
  do4Pump: 'AUTO',
  do6CoolPump: 'AUTO',
  supplyFan: 'AUTO',
  extractFan: 'AUTO',
};

const INITIAL_SAVED_SLOTS: Array<SavedSnapshot | null> = [
  {
    slot: 1,
    label: 'Izmešanas žalūzija 10% + Pārspiediens',
    variant: 'cooling-co2',
    powerOn: true,
    activeFault: 'none',
    tempControlMode: 'supply',
    fanControlMode: 'fixed',
    supplySetpoint: 21.0,
    extractSetpoint: 22.0,
    outdoorTemp: 4.0,
    extractTemp: 21.5,
    co2Ppm: 650,
    co2SetpointPpm: 800,
    overrides: {
      ...DEFAULT_OVERRIDES,
      exhaustDamper: 10,
      supplyFan: 85,
      extractFan: 70,
    },
  },
  {
    slot: 2,
    label: 'Ziema -10°C: Rotors OFF + Vārsts 100%',
    variant: 'rotary-water',
    powerOn: true,
    activeFault: 'none',
    tempControlMode: 'supply',
    fanControlMode: 'fixed',
    supplySetpoint: 22.0,
    extractSetpoint: 22.0,
    outdoorTemp: -10.0,
    extractTemp: 21.0,
    co2Ppm: 500,
    co2SetpointPpm: 800,
    overrides: {
      ...DEFAULT_OVERRIDES,
      recovery: 0,
    },
  },
  null,
  null,
];

interface HudCallout {
  id: string;
  terminal: string;
  title: { lv: string; en: string };
  location: { lv: string; en: string };
  cardX: number;
  cardY: number;
  cardW: number;
  targetX: number;
  targetY: number;
  variants: AhuVariantId[];
  controlKind: 'percent' | 'valve_pump' | 'fault_toggle' | 'readonly';
}

const HUD_CALLOUTS: HudCallout[] = [
  // === TOP HUD ROW (cardY = 8, ends at y = 70) ===
  {
    id: 'exhaust_damper',
    terminal: 'DO3 / AO',
    title: { lv: 'Izmešanas žalūzija', en: 'Exhaust Damper' },
    location: { lv: 'Izmešanas gaisa atvere (augšējā stāvā)', en: 'Upper deck exhaust louver' },
    cardX: 10,
    cardY: 8,
    cardW: 164,
    targetX: 116,
    targetY: 139,
    variants: ['rotary-water', 'plate-electric', 'cooling-co2'],
    controlKind: 'percent',
  },
  {
    id: 'extract_fan',
    terminal: 'AO5 / DO2 / DI4',
    title: { lv: 'Nosūces ventilators', en: 'Extract Fan' },
    location: { lv: 'Augšējais izplūdes kanāls', en: 'Upper extract/exhaust duct' },
    cardX: 186,
    cardY: 8,
    cardW: 168,
    targetX: 285,
    targetY: 140,
    variants: ['rotary-water', 'plate-electric', 'cooling-co2'],
    controlKind: 'percent',
  },
  {
    id: 'rotor',
    terminal: 'AO2 / DO5 / DI6',
    title: { lv: 'Rotora rekuperators', en: 'Rotary Exchanger' },
    location: { lv: 'Centrālā siltummaiņa sekcija', en: 'Central heat recovery wheel' },
    cardX: 366,
    cardY: 8,
    cardW: 190,
    targetX: 440,
    targetY: 148,
    variants: ['rotary-water', 'cooling-co2'],
    controlKind: 'percent',
  },
  {
    id: 'plate_ex',
    terminal: 'AO2 + UI4 (PT1000)',
    title: { lv: 'Plākšņu rekuperators', en: 'Plate Exchanger' },
    location: { lv: 'Centrālā sekcija + Bypass + Izplūde', en: 'Central core + Bypass + Exhaust T°' },
    cardX: 366,
    cardY: 8,
    cardW: 190,
    targetX: 440,
    targetY: 148,
    variants: ['plate-electric'],
    controlKind: 'percent',
  },
  {
    id: 'extract_sensor',
    terminal: 'AI3 + AGnd',
    title: { lv: 'Nosūces T° (PT1000)', en: 'Extract Temp (PT1000)' },
    location: { lv: 'Nosūces kanālā pirms rekuperatora', en: 'Extract duct before exchanger' },
    cardX: 568,
    cardY: 8,
    cardW: 174,
    targetX: 640,
    targetY: 118,
    variants: ['rotary-water', 'plate-electric', 'cooling-co2'],
    controlKind: 'readonly',
  },
  {
    id: 'co2_sensor',
    terminal: 'UI3 + AGnd (0–10V)',
    title: { lv: 'CO₂ Sensors (0–10V)', en: 'CO₂ Sensor (0–10V)' },
    location: { lv: 'Nosūces kanālā / apkalpojamā telpā', en: 'Extract duct / occupied zone' },
    cardX: 754,
    cardY: 8,
    cardW: 186,
    targetX: 820,
    targetY: 118,
    variants: ['rotary-water', 'plate-electric', 'cooling-co2'],
    controlKind: 'readonly',
  },
  {
    id: 'fire_alarm',
    terminal: 'DI1 + +C (NC)',
    title: { lv: 'Ugunsdrošība (NC)', en: 'Fire Interlock (NC)' },
    location: { lv: 'Ēkas ugunsgrēka paneļa NC ķēde', en: 'Building fire alarm NC loop' },
    cardX: 952,
    cardY: 8,
    cardW: 198,
    targetX: 730,
    targetY: 118,
    variants: ['rotary-water', 'plate-electric', 'cooling-co2'],
    controlKind: 'fault_toggle',
  },

  // === SINGLE BOTTOM HUD ROW (cardY = 368, ends at y = 430 — fits 1 screen!) ===
  {
    id: 'outdoor_sensor',
    terminal: 'AI2 + AGnd',
    title: { lv: 'Āra gaisa T°', en: 'Outdoor Air T°' },
    location: { lv: 'Āra gaisa ieplūdē pirms žalūzijas', en: 'Outdoor intake before damper' },
    cardX: 8,
    cardY: 368,
    cardW: 122,
    targetX: 86,
    targetY: 238,
    variants: ['rotary-water', 'plate-electric', 'cooling-co2'],
    controlKind: 'readonly',
  },
  {
    id: 'intake_damper',
    terminal: 'DO3 / AO',
    title: { lv: 'Ieņemšanas žalūzija', en: 'Intake Damper' },
    location: { lv: 'Āra gaisa ieplūdes atvere (apakšējā stāvā)', en: 'Lower deck fresh air louver' },
    cardX: 136,
    cardY: 368,
    cardW: 132,
    targetX: 116,
    targetY: 250,
    variants: ['rotary-water', 'plate-electric', 'cooling-co2'],
    controlKind: 'percent',
  },
  {
    id: 'water_heater',
    terminal: 'AO1 + AGnd / DO4',
    title: { lv: '3-gaitas vārsts & Sūknis', en: '3-Way Valve & Pump' },
    location: { lv: 'Aiz rekuperatora + cauruļvadu mezgls', en: 'Downstream of exchanger + pump loop' },
    cardX: 274,
    cardY: 368,
    cardW: 164,
    targetX: 534,
    targetY: 320,
    variants: ['rotary-water', 'cooling-co2'],
    controlKind: 'valve_pump',
  },
  {
    id: 'el_heater',
    terminal: 'AO1 (TTC) + DI2 (NC)',
    title: { lv: 'El. sildītājs (TTC) + NC', en: 'Elec. Heater (TTC) + NC' },
    location: { lv: 'Aiz plākšņu rekuperatora', en: 'Downstream of plate exchanger' },
    cardX: 274,
    cardY: 368,
    cardW: 164,
    targetX: 546,
    targetY: 251,
    variants: ['plate-electric'],
    controlKind: 'percent',
  },
  {
    id: 'frost_water',
    terminal: 'AI4 + AGnd (PT1000)',
    title: { lv: 'Atgaitas T° (Aizs.)', en: 'Frost Return PT1000' },
    location: { lv: 'Uz kalorifera atgaitas caurules ar termopastu', en: 'Clamped on coil return pipe' },
    cardX: 444,
    cardY: 368,
    cardW: 132,
    targetX: 550,
    targetY: 297,
    variants: ['rotary-water', 'cooling-co2'],
    controlKind: 'readonly',
  },
  {
    id: 'frost_capillary',
    terminal: 'DI2 + +C (NC)',
    title: { lv: 'Kapilārais term. (NC)', en: 'Capillary Frost (NC)' },
    location: { lv: 'Kapilārā caurulīte aiz ūdens kalorifera', en: 'Capillary tube across coil face' },
    cardX: 582,
    cardY: 368,
    cardW: 138,
    targetX: 568,
    targetY: 204,
    variants: ['rotary-water', 'cooling-co2'],
    controlKind: 'fault_toggle',
  },
  {
    id: 'cooler',
    terminal: 'AO3 + AGnd / DO6',
    title: { lv: 'Dzesēšana (Vārsts/Sūkn.)', en: 'Cooling (Valve/Pump)' },
    location: { lv: 'Starp sildītāju un pieplūdes vent.', en: 'Between heating coil & supply fan' },
    cardX: 726,
    cardY: 368,
    cardW: 164,
    targetX: 650,
    targetY: 320,
    variants: ['cooling-co2'],
    controlKind: 'valve_pump',
  },
  {
    id: 'supply_fan',
    terminal: 'AO4 / DO1 / DI3 (ΔP)',
    title: { lv: 'Pieplūdes vent. + ΔP', en: 'Supply Fan + ΔP' },
    location: { lv: 'Pieplūdes ventilatora sekcija', en: 'Supply fan chamber' },
    cardX: 896,
    cardY: 368,
    cardW: 128,
    targetX: 808,
    targetY: 250,
    variants: ['rotary-water', 'plate-electric', 'cooling-co2'],
    controlKind: 'percent',
  },
  {
    id: 'supply_sensor',
    terminal: 'AI1 + AGnd',
    title: { lv: 'Pieplūdes T°', en: 'Supply Temp (PT1000)' },
    location: { lv: 'Pieplūdes kanāla izejā aiz vent.', en: 'Supply discharge duct after fan' },
    cardX: 1030,
    cardY: 368,
    cardW: 122,
    targetX: 940,
    targetY: 242,
    variants: ['rotary-water', 'plate-electric', 'cooling-co2'],
    controlKind: 'fault_toggle',
  },
];

const FAULT_SCENARIOS: Array<{
  id: FaultId;
  label: { lv: string; en: string };
  variants: AhuVariantId[] | 'ALL';
  badTerminal: string;
  badNodeId: string;
  symptomTitle: { lv: string; en: string };
  symptomDetail: { lv: string; en: string };
  displayLine: string;
}> = [
  {
    id: 'none',
    label: { lv: 'Nav kļūdu (Normāla darbība)', en: 'No Faults (Healthy Run)' },
    variants: 'ALL',
    badTerminal: '',
    badNodeId: '',
    symptomTitle: { lv: 'Sistēma darbojas korekti', en: 'System Running Normally' },
    symptomDetail: {
      lv: 'Spied mazos slēdžus tieši kvadrātos uz AHU shēmas vai kontrolierī, saglabā 4 variantos un pārbaudi kas notiek!',
      en: 'Click the mini switches directly inside the AHU HUD boxes or on Corrigo, save up to 4 variants, and observe real consequences!',
    },
    displayLine: 'Status: Auto Run OK',
  },
  {
    id: 'fire_nc_open',
    label: { lv: '1. Atvērta Ugunsdrošības NC ķēde (DI1)', en: '1. Open Fire Alarm NC Loop (DI1)' },
    variants: 'ALL',
    badTerminal: 'DI1',
    badNodeId: 'fire_alarm',
    symptomTitle: { lv: 'IEKĀRTA NEIESLĒDZAS — Fire Alarm!', en: 'UNIT LOCKED OUT — Fire Alarm!' },
    symptomDetail: {
      lv: 'Uz DI1 nepienāk +24 V no +C. Ventilatori, sildītāji un abas žalūzijas paliek bloķēti pie 0%.',
      en: 'DI1 receives no +24 V from +C. Fans, heaters, and both dampers stay locked at 0%.',
    },
    displayLine: 'ALARM: Fire Alarm A',
  },
  {
    id: 'missing_gdo',
    label: { lv: '2. Aizmirsts pārmetnis G → GDO (50)', en: '2. Missing G → GDO (50) Jumper' },
    variants: 'ALL',
    badTerminal: 'GDO',
    badNodeId: 'intake_damper',
    symptomTitle: { lv: 'DO1–DO7 nedod 24 V — Žalūzijas & Sūkņi nestrādā!', en: 'DO1–DO7 Dead — Dampers & Pumps Off!' },
    symptomDetail: {
      lv: 'Spailē 50 (GDO) nav 24 V pārmetņa no G, tāpēc neviena DO izeja nepadod spriegumu!',
      en: 'Pin 50 (GDO) lacks 24 V jumper from G, so all DO outputs remain unpowered!',
    },
    displayLine: 'DO3=ON (0V output!)',
  },
  {
    id: 'supply_pt1000_open',
    label: { lv: '3. Pārrauts pieplūdes PT1000 vads (AI1)', en: '3. Broken Supply PT1000 Wire (AI1)' },
    variants: 'ALL',
    badTerminal: 'AI1',
    badNodeId: 'supply_sensor',
    symptomTitle: { lv: 'Sensora kļūda: Pieplūde rāda +150.0 °C!', en: 'Sensor Fault: Supply Reads +150.0 °C!' },
    symptomDetail: {
      lv: 'Vaļīga spaile AI1/AGnd vai pārrauts kabelis dod bezgalīgu pretestību (OL) -> +150 °C.',
      en: 'Loose AI1/AGnd wire causes open circuit (OL) -> +150 °C.',
    },
    displayLine: 'AI1 Sup: +150.0C ERR',
  },
  {
    id: 'fan_dp_detached',
    label: { lv: '4. Norauta ΔP presostata caurulīte (DI3)', en: '4. Detached Fan ΔP Tube (DI3)' },
    variants: 'ALL',
    badTerminal: 'DI3',
    badNodeId: 'supply_fan',
    symptomTitle: { lv: 'Pēc 30 sek. izlec "Supply Fan Fault"!', en: '"Supply Fan Fault" Trips After 30 s!' },
    symptomDetail: {
      lv: 'DI3 nesaņem plūsmas kontaktu no ΔP presostata 30 s laikā.',
      en: 'DI3 fails to close from the ΔP switch within 30 s.',
    },
    displayLine: 'ALARM: Sup.Fan Fault',
  },
  {
    id: 'missing_agnd_valve',
    label: { lv: '5. Nav AGnd/G0 atsauces uz 0–10 V vārstu (AO1/AO3)', en: '5. Missing AGnd/G0 on 0–10 V Valve' },
    variants: ['rotary-water', 'cooling-co2'],
    badTerminal: 'AGND_AO',
    badNodeId: 'water_heater',
    symptomTitle: { lv: '0–10 V vārsts aiziet uz 100% un pārsilda!', en: '0–10 V Valve Saturates at 100%!' },
    symptomDetail: {
      lv: 'Pievadam trūkst kopējas zemes ar AGnd (45) — signāls peld pie 10 V.',
      en: 'Actuator lacks AGnd (45) common reference — signal floats to 10 V.',
    },
    displayLine: 'AO1=20% -> Valve 100%',
  },
  {
    id: 'frost_pump_off',
    label: { lv: '6. Apstājies sildītāja sūknis (nav plūsmas / AI4 < 7 °C)', en: '6. Heating Pump Stopped (No Flow / AI4 < 7 °C)' },
    variants: ['rotary-water', 'cooling-co2'],
    badTerminal: 'AI4',
    badNodeId: 'frost_water',
    symptomTitle: { lv: 'Apturēta sūkņa plūsma → Krīt atgaitas T° → Aizsalšanas trauksme!', en: 'No Pump Flow → Return Water Drops → Frost Alarm!' },
    symptomDetail: {
      lv: 'Sūknis (DO4) stāv! AI4 nokrīt uz +4.1 °C (< 7 °C), Corrigo aptur ventilatorus un piespiež 3-gaitas vārstu uz 100%!',
      en: 'Pump (DO4) is stopped! AI4 drops to +4.1 °C (< 7 °C), halting fans and driving 3-way valve to 100%!',
    },
    displayLine: 'ALARM: Frost Prot. A',
  },
  {
    id: 'capillary_frost_trip',
    label: { lv: '7. Nostrādājis kapilārais pretaizsalšanas termostats (DI2 NC)', en: '7. Capillary Frost Thermostat Tripped (DI2 NC)' },
    variants: ['rotary-water', 'cooling-co2'],
    badTerminal: 'DI2',
    badNodeId: 'frost_capillary',
    symptomTitle: { lv: 'Kapilārā aizsardzība DI2 atvērta (< +5 °C)!', en: 'Capillary Frost Stat DI2 Open (< +5 °C)!' },
    symptomDetail: {
      lv: 'Kapilārais NC kontakts atvērās — Corrigo aptur ventilatorus, aizver abas žalūzijas, ieslēdz sūkni un atver vārstu 100%!',
      en: 'Capillary NC opened — Corrigo stops fans, closes both dampers, runs pump, and opens valve 100%!',
    },
    displayLine: 'ALARM: Capil. Frost DI2',
  },
  {
    id: 'rotor_belt_broken',
    label: { lv: '8. Pārplīsusi rotora siksna (DI6 = 0 impulsi)', en: '8. Broken Rotor Belt (DI6 = 0 pulses)' },
    variants: ['rotary-water', 'cooling-co2'],
    badTerminal: 'DI6',
    badNodeId: 'rotor',
    symptomTitle: { lv: 'Rotors stāv — Zema siltuma atgūšana!', en: 'Rotor Stationary — Low Recovery!' },
    symptomDetail: {
      lv: 'Pārplīsušas siksnas dēļ DI6 magnētiskais devējs neredz impulsus.',
      en: 'Broken belt leaves DI6 proximity pickup at zero pulses.',
    },
    displayLine: 'ALARM: Rotor Guard',
  },
  {
    id: 'heater_klixon_trip',
    label: { lv: '9. Nostrādājis el. sildītāja pārkaršanas Klixon (DI2)', en: '9. Electric Heater Overheat Klixon (DI2)' },
    variants: ['plate-electric'],
    badTerminal: 'DI2',
    badNodeId: 'el_heater',
    symptomTitle: { lv: 'El. sildītājs auksts — Pārkaršanas bloķējums!', en: 'Electric Heater Cold — Overheat Trip!' },
    symptomDetail: {
      lv: 'Manuālais Klixon termostats uz DI2 atvērts pēc nepietiekama ventilatoru izskrējiena.',
      en: 'Manual Klixon thermostat on DI2 tripped open.',
    },
    displayLine: 'ALARM: Heater Overheat',
  },
];

function loadSavedSlots(): Array<SavedSnapshot | null> {
  try {
    const raw = localStorage.getItem(SLOTS_STORAGE_KEY);
    if (!raw) return INITIAL_SAVED_SLOTS;
    const parsed = JSON.parse(raw) as Array<SavedSnapshot | null>;
    if (Array.isArray(parsed) && parsed.length === 4) return parsed;
    return INITIAL_SAVED_SLOTS;
  } catch {
    return INITIAL_SAVED_SLOTS;
  }
}

export const AhuLiveVisualizer: React.FC<AhuLiveVisualizerProps> = ({ lang }) => {
  const [variant, setVariant] = useState<AhuVariantId>('cooling-co2');
  const [powerOn, setPowerOn] = useState<boolean>(true);
  const [activeFault, setActiveFault] = useState<FaultId>('none');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('rotor');

  const [tempControlMode, setTempControlMode] = useState<TempControlMode>('supply');
  const [fanControlMode, setFanControlMode] = useState<FanControlMode>('co2_dcv');

  const [supplySetpoint, setSupplySetpoint] = useState<number>(22.0);
  const [extractSetpoint, setExtractSetpoint] = useState<number>(22.5);
  const [outdoorTemp, setOutdoorTemp] = useState<number>(2.0);
  const [extractTemp, setExtractTemp] = useState<number>(21.0);
  const [co2Ppm, setCo2Ppm] = useState<number>(780);
  const [co2SetpointPpm, setCo2SetpointPpm] = useState<number>(800);

  const [lcdPage, setLcdPage] = useState<LcdMenuPage>('STATUS');
  const [cursorIdx, setCursorIdx] = useState<number>(0);
  const [damperDelaySec, setDamperDelaySec] = useState<number>(0);

  const [overrides, setOverrides] = useState<ManualOverridesState>(DEFAULT_OVERRIDES);

  // 4 Saveable Training Variants + Instructor Troubleshoot Mystery Mode + View Mode (Split vs Fullscreen)
  const [savedSlots, setSavedSlots] = useState<Array<SavedSnapshot | null>>(loadSavedSlots);
  const [slotNameInput, setSlotNameInput] = useState<string>('');
  const [troubleshootBlindMode, setTroubleshootBlindMode] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'split' | 'fullscreen'>('split');
  const [showEmbeddedController, setShowEmbeddedController] = useState<boolean>(true);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && viewMode === 'fullscreen') {
        setViewMode('split');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode]);

  useEffect(() => {
    try {
      localStorage.setItem(SLOTS_STORAGE_KEY, JSON.stringify(savedSlots));
    } catch {
      // ignore storage errors
    }
  }, [savedSlots]);

  const hasAnyManualOverride = Object.values(overrides).some((v) => v !== 'AUTO');

  const currentPreset = useMemo(
    () => AHU_WIRING_PRESETS.find((p) => p.id === variant) ?? AHU_WIRING_PRESETS[0],
    [variant]
  );

  const availableFaults = useMemo(
    () => FAULT_SCENARIOS.filter((f) => f.variants === 'ALL' || f.variants.includes(variant)),
    [variant]
  );

  const currentFault = useMemo(() => {
    const found = availableFaults.find((f) => f.id === activeFault);
    return found ?? FAULT_SCENARIOS[0];
  }, [availableFaults, activeFault]);

  const visibleCallouts = useMemo(
    () => HUD_CALLOUTS.filter((n) => n.variants.includes(variant)),
    [variant]
  );

  const selectedNode =
    visibleCallouts.find((n) => n.id === selectedNodeId) ?? visibleCallouts[0];

  // === EFFECTIVE TARGET SUPPLY TEMPERATURE ===
  const effectiveSupplyTarget = useMemo(() => {
    if (tempControlMode === 'supply') return supplySetpoint;
    const extractError = extractSetpoint - extractTemp;
    const shifted = extractSetpoint + extractError * 2.5;
    return +Math.max(15.0, Math.min(30.0, shifted)).toFixed(1);
  }, [tempControlMode, supplySetpoint, extractSetpoint, extractTemp]);

  useEffect(() => {
    if (!powerOn) {
      setDamperDelaySec(0);
      return;
    }
    setDamperDelaySec(2);
    const timer = window.setInterval(() => {
      setDamperDelaySec((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [powerOn]);

  // === OPERATIONAL INTERLOCKS ===
  const isBlockedStop =
    !powerOn ||
    currentFault.id === 'fire_nc_open' ||
    currentFault.id === 'missing_gdo' ||
    currentFault.id === 'fan_dp_detached' ||
    currentFault.id === 'frost_pump_off' ||
    currentFault.id === 'capillary_frost_trip';

  // Separate Intake & Exhaust Damper % (0..100%)
  const intakeDamperPct = useMemo(() => {
    if (!powerOn) return 0;
    if (
      currentFault.id === 'fire_nc_open' ||
      currentFault.id === 'missing_gdo' ||
      currentFault.id === 'capillary_frost_trip' ||
      currentFault.id === 'frost_pump_off'
    ) {
      return 0;
    }
    if (overrides.intakeDamper !== 'AUTO') return overrides.intakeDamper;
    return 100;
  }, [powerOn, currentFault.id, overrides.intakeDamper]);

  const exhaustDamperPct = useMemo(() => {
    if (!powerOn) return 0;
    if (
      currentFault.id === 'fire_nc_open' ||
      currentFault.id === 'missing_gdo' ||
      currentFault.id === 'capillary_frost_trip' ||
      currentFault.id === 'frost_pump_off'
    ) {
      return 0;
    }
    if (overrides.exhaustDamper !== 'AUTO') return overrides.exhaustDamper;
    return 100;
  }, [powerOn, currentFault.id, overrides.exhaustDamper]);

  // Auto fan base speed
  const autoFanPct = useMemo(() => {
    if (fanControlMode === 'fixed') return 70;
    const minPpm = Math.max(400, co2SetpointPpm - 200);
    const maxPpm = co2SetpointPpm + 600;
    const ratio = (co2Ppm - minPpm) / Math.max(100, maxPpm - minPpm);
    return Math.round(Math.max(35, Math.min(100, 35 + ratio * 65)));
  }, [fanControlMode, co2Ppm, co2SetpointPpm]);

  // Independent Supply & Extract Fan speeds (Note: if manually forced > 0% even with damper shut, user sees real vacuum/overpressure!)
  const supplyFanPct = useMemo(() => {
    if (isBlockedStop || damperDelaySec > 0) return 0;
    if (overrides.supplyFan !== 'AUTO') return overrides.supplyFan;
    if (intakeDamperPct === 0) return 0; // Auto interlock shuts fan if intake damper closed
    return autoFanPct;
  }, [isBlockedStop, damperDelaySec, overrides.supplyFan, intakeDamperPct, autoFanPct]);

  const extractFanPct = useMemo(() => {
    if (isBlockedStop || damperDelaySec > 0) return 0;
    if (overrides.extractFan !== 'AUTO') return overrides.extractFan;
    if (exhaustDamperPct === 0) return 0; // Auto interlock shuts fan if exhaust damper closed
    return autoFanPct;
  }, [isBlockedStop, damperDelaySec, overrides.extractFan, exhaustDamperPct, autoFanPct]);

  const supplyFlowEffectivePct = Math.round((supplyFanPct * Math.max(5, intakeDamperPct)) / 100);
  const extractFlowEffectivePct = Math.round((extractFanPct * Math.max(5, exhaustDamperPct)) / 100);
  const supplySpinning = powerOn && supplyFanPct > 0;
  const extractSpinning = powerOn && extractFanPct > 0;

  // === AERODYNAMIC & PHYSICAL CONSEQUENCES ===
  const physicalConsequences = useMemo(() => {
    const issues: Array<{ severity: 'err' | 'warn'; msg: { lv: string; en: string } }> = [];
    if (!powerOn) return issues;

    if (supplyFanPct > 0 && intakeDamperPct <= 20) {
      issues.push({
        severity: 'err',
        msg: {
          lv: `Vakuums pieplūdes kanālā! Pieplūdes ventilators strādā (${supplyFanPct}%), bet ieņemšanas žalūzija ir tikai ${intakeDamperPct}% — trūkst gaisa, DI3 ΔP krītas!`,
          en: `Supply duct vacuum! Supply fan at ${supplyFanPct}% while intake damper is only ${intakeDamperPct}% — starved airflow / DI3 fault!`,
        },
      });
    }
    if (extractFanPct > 0 && exhaustDamperPct <= 20) {
      issues.push({
        severity: 'err',
        msg: {
          lv: `Pārspiediens izplūdes kanālā! Nosūces ventilators spiež (${extractFanPct}%), bet izmešanas žalūzija ir ${exhaustDamperPct}% — nosūces gaiss neizplūst, rekuperācija krītas!`,
          en: `Exhaust duct overpressure! Extract fan at ${extractFanPct}% against ${exhaustDamperPct}% exhaust damper — trapped air & lost recovery!`,
        },
      });
    }
    const imbalance = supplyFlowEffectivePct - extractFlowEffectivePct;
    if (supplySpinning && Math.abs(imbalance) >= 25) {
      issues.push({
        severity: 'warn',
        msg: {
          lv:
            imbalance > 0
              ? `Ēkas spiediena disbalanss (+${imbalance}% pārspiediens): pieplūde būtiski pārsniedz nosūci (durvis grūti aizvērt, siltuma zudumi).`
              : `Ēkas spiediena disbalanss (${imbalance}% vakuums): nosūce pārsniedz pieplūdi (velk aukstu āra gaisu pa spraugām).`,
          en:
            imbalance > 0
              ? `Building overpressure (+${imbalance}%): supply exceeds extract.`
              : `Building underpressure (${imbalance}%): extract exceeds supply (cold infiltration).`,
        },
      });
    }
    return issues;
  }, [
    powerOn,
    supplyFanPct,
    intakeDamperPct,
    extractFanPct,
    exhaustDamperPct,
    supplyFlowEffectivePct,
    extractFlowEffectivePct,
    supplySpinning,
  ]);

  // === HEAT RECOVERY ===
  const recoveryDemand = useMemo(() => {
    if (!powerOn || (!supplySpinning && !extractSpinning)) return 0;
    if (overrides.recovery !== 'AUTO') return overrides.recovery;
    if (effectiveSupplyTarget > outdoorTemp + 0.5 && extractTemp > outdoorTemp) {
      const neededDelta = effectiveSupplyTarget - outdoorTemp;
      const maxRecDelta = (extractTemp - outdoorTemp) * 0.78;
      return Math.min(100, Math.round((neededDelta / Math.max(1, maxRecDelta)) * 100));
    }
    if (outdoorTemp > extractTemp && effectiveSupplyTarget < outdoorTemp) return 100;
    return 0;
  }, [powerOn, supplySpinning, extractSpinning, overrides.recovery, effectiveSupplyTarget, outdoorTemp, extractTemp]);

  const rotorSpinning =
    powerOn &&
    variant !== 'plate-electric' &&
    currentFault.id !== 'rotor_belt_broken' &&
    recoveryDemand > 5;

  const afterExchangerTemp = useMemo(() => {
    if (!supplySpinning) return outdoorTemp;
    if (variant !== 'plate-electric' && currentFault.id === 'rotor_belt_broken') return outdoorTemp;
    // If extract flow is choked (exhaust damper/fan off), heat exchanger cannot transfer extract heat!
    const flowBalanceFactor = Math.min(1, extractFlowEffectivePct / Math.max(15, supplyFlowEffectivePct));
    const eff = (recoveryDemand / 100) * 0.78 * flowBalanceFactor;
    return outdoorTemp + (extractTemp - outdoorTemp) * eff;
  }, [supplySpinning, outdoorTemp, extractTemp, recoveryDemand, variant, currentFault.id, extractFlowEffectivePct, supplyFlowEffectivePct]);

  // === HEATING & COOLING ===
  const heatingValvePct = useMemo(() => {
    if (!powerOn) return 0;
    if (currentFault.id === 'missing_agnd_valve') return 100;
    if (currentFault.id === 'frost_pump_off' || currentFault.id === 'capillary_frost_trip') return 100;
    if (overrides.ao1Heat !== 'AUTO') return overrides.ao1Heat;
    if (!supplySpinning) return 0;
    const deficit = effectiveSupplyTarget - afterExchangerTemp;
    if (deficit <= 0.2) return 0;
    return Math.min(100, Math.round((deficit / 12) * 100));
  }, [powerOn, currentFault.id, overrides.ao1Heat, supplySpinning, effectiveSupplyTarget, afterExchangerTemp]);

  const coolingValvePct = useMemo(() => {
    if (!powerOn || variant !== 'cooling-co2') return 0;
    if (overrides.ao3Cool !== 'AUTO') return overrides.ao3Cool;
    if (!supplySpinning) return 0;
    const excess = afterExchangerTemp - effectiveSupplyTarget;
    if (excess <= 0.3) return 0;
    return Math.min(100, Math.round((excess / 10) * 100));
  }, [powerOn, variant, overrides.ao3Cool, supplySpinning, afterExchangerTemp, effectiveSupplyTarget]);

  const heatingPumpOn = useMemo(() => {
    if (!powerOn || variant === 'plate-electric') return false;
    if (currentFault.id === 'frost_pump_off' || currentFault.id === 'missing_gdo' || currentFault.id === 'fire_nc_open') {
      return false;
    }
    if (currentFault.id === 'capillary_frost_trip') return true;
    if (overrides.do4Pump !== 'AUTO') return overrides.do4Pump;
    return supplySpinning && (heatingValvePct > 3 || outdoorTemp <= 5);
  }, [powerOn, variant, currentFault.id, overrides.do4Pump, supplySpinning, heatingValvePct, outdoorTemp]);

  const coolingPumpOn = useMemo(() => {
    if (!powerOn || variant !== 'cooling-co2') return false;
    if (currentFault.id === 'missing_gdo' || currentFault.id === 'fire_nc_open') return false;
    if (overrides.do6CoolPump !== 'AUTO') return overrides.do6CoolPump;
    return supplySpinning && coolingValvePct > 5;
  }, [powerOn, variant, currentFault.id, overrides.do6CoolPump, supplySpinning, coolingValvePct]);

  const liveSupplyTemp = useMemo(() => {
    if (!powerOn) return null;
    if (currentFault.id === 'supply_pt1000_open') return 150.0;
    if (!supplySpinning || intakeDamperPct <= 5) return outdoorTemp;
    let temp = afterExchangerTemp;
    if (variant === 'plate-electric') {
      if (currentFault.id !== 'heater_klixon_trip') temp += (heatingValvePct / 100) * 14;
    } else if (heatingPumpOn || currentFault.id === 'missing_agnd_valve') {
      temp += (heatingValvePct / 100) * 15;
    }
    if (coolingPumpOn) temp -= (coolingValvePct / 100) * 12;
    return +temp.toFixed(1);
  }, [powerOn, currentFault.id, supplySpinning, intakeDamperPct, outdoorTemp, afterExchangerTemp, variant, heatingValvePct, heatingPumpOn, coolingPumpOn, coolingValvePct]);

  const returnWaterTemp = useMemo(() => {
    if (!powerOn) return 18.0;
    if (currentFault.id === 'frost_pump_off' || (!heatingPumpOn && outdoorTemp <= 0 && supplySpinning)) {
      return 4.1;
    }
    if (!heatingPumpOn) return Math.max(8, outdoorTemp + 8);
    return +(38 + (heatingValvePct / 100) * 16).toFixed(1);
  }, [powerOn, currentFault.id, heatingPumpOn, outdoorTemp, supplySpinning, heatingValvePct]);

  const co2Voltage = +Math.min(10, Math.max(0, (co2Ppm / 2000) * 10)).toFixed(1);

  // === RESET TO NORMAL ===
  const resetToNormal = () => {
    setPowerOn(true);
    setActiveFault('none');
    setOverrides(DEFAULT_OVERRIDES);
    setTroubleshootBlindMode(false);
    setTempControlMode('supply');
    setSupplySetpoint(21.5);
    setOutdoorTemp(2.0);
    setExtractTemp(21.5);
    setCo2Ppm(720);
    setLcdPage('STATUS');
  };

  // === SAVE / LOAD 4 TRAINING VARIANTS ===
  const handleSaveSlot = (slotIdx: number) => {
    const defaultLabel =
      lang === 'lv'
        ? `Variants #${slotIdx + 1} (${currentPreset.name.lv.slice(0, 18)})`
        : `Variant #${slotIdx + 1}`;
    const snap: SavedSnapshot = {
      slot: slotIdx + 1,
      label: slotNameInput.trim() || defaultLabel,
      variant,
      powerOn,
      activeFault,
      tempControlMode,
      fanControlMode,
      supplySetpoint,
      extractSetpoint,
      outdoorTemp,
      extractTemp,
      co2Ppm,
      co2SetpointPpm,
      overrides: { ...overrides },
    };
    setSavedSlots((prev) => {
      const next = [...prev];
      next[slotIdx] = snap;
      return next;
    });
    setSlotNameInput('');
  };

  const handleLoadSlot = (slotIdx: number) => {
    const snap = savedSlots[slotIdx];
    if (!snap) return;
    setVariant(snap.variant);
    setPowerOn(snap.powerOn);
    setActiveFault(snap.activeFault);
    setTempControlMode(snap.tempControlMode);
    setFanControlMode(snap.fanControlMode);
    setSupplySetpoint(snap.supplySetpoint);
    setExtractSetpoint(snap.extractSetpoint);
    setOutdoorTemp(snap.outdoorTemp);
    setExtractTemp(snap.extractTemp);
    setCo2Ppm(snap.co2Ppm);
    setCo2SetpointPpm(snap.co2SetpointPpm);
    setOverrides({ ...DEFAULT_OVERRIDES, ...snap.overrides });
  };

  // === MINI SWITCH HANDLERS INSIDE HUD BOXES ===
  const adjustBoxPercent = (id: string, delta: number) => {
    const clamp = (v: number) => Math.max(0, Math.min(100, v));
    setOverrides((prev) => {
      if (id === 'intake_damper') {
        const cur = prev.intakeDamper === 'AUTO' ? intakeDamperPct : prev.intakeDamper;
        return { ...prev, intakeDamper: clamp(cur + delta) };
      }
      if (id === 'exhaust_damper') {
        const cur = prev.exhaustDamper === 'AUTO' ? exhaustDamperPct : prev.exhaustDamper;
        return { ...prev, exhaustDamper: clamp(cur + delta) };
      }
      if (id === 'supply_fan') {
        const cur = prev.supplyFan === 'AUTO' ? supplyFanPct : prev.supplyFan;
        return { ...prev, supplyFan: clamp(cur + delta) };
      }
      if (id === 'extract_fan') {
        const cur = prev.extractFan === 'AUTO' ? extractFanPct : prev.extractFan;
        return { ...prev, extractFan: clamp(cur + delta) };
      }
      if (id === 'rotor' || id === 'plate_ex') {
        const cur = prev.recovery === 'AUTO' ? recoveryDemand : prev.recovery;
        return { ...prev, recovery: clamp(cur + delta) };
      }
      if (id === 'water_heater' || id === 'el_heater') {
        const cur = prev.ao1Heat === 'AUTO' ? heatingValvePct : prev.ao1Heat;
        return { ...prev, ao1Heat: clamp(cur + delta) };
      }
      if (id === 'cooler') {
        const cur = prev.ao3Cool === 'AUTO' ? coolingValvePct : prev.ao3Cool;
        return { ...prev, ao3Cool: clamp(cur + delta) };
      }
      return prev;
    });
  };

  const toggleBoxOnOffAuto = (id: string) => {
    setOverrides((prev) => {
      if (id === 'intake_damper') {
        const next: OverrideState<number> =
          prev.intakeDamper === 'AUTO' ? 0 : prev.intakeDamper === 0 ? 100 : 'AUTO';
        return { ...prev, intakeDamper: next };
      }
      if (id === 'exhaust_damper') {
        const next: OverrideState<number> =
          prev.exhaustDamper === 'AUTO' ? 0 : prev.exhaustDamper === 0 ? 100 : 'AUTO';
        return { ...prev, exhaustDamper: next };
      }
      if (id === 'supply_fan') {
        const next: OverrideState<number> =
          prev.supplyFan === 'AUTO' ? 0 : prev.supplyFan === 0 ? 100 : 'AUTO';
        return { ...prev, supplyFan: next };
      }
      if (id === 'extract_fan') {
        const next: OverrideState<number> =
          prev.extractFan === 'AUTO' ? 0 : prev.extractFan === 0 ? 100 : 'AUTO';
        return { ...prev, extractFan: next };
      }
      if (id === 'rotor' || id === 'plate_ex') {
        const next: OverrideState<number> =
          prev.recovery === 'AUTO' ? 0 : prev.recovery === 0 ? 100 : 'AUTO';
        return { ...prev, recovery: next };
      }
      if (id === 'water_heater' || id === 'el_heater') {
        const next: OverrideState<number> =
          prev.ao1Heat === 'AUTO' ? 0 : prev.ao1Heat === 0 ? 100 : 'AUTO';
        return { ...prev, ao1Heat: next };
      }
      if (id === 'cooler') {
        const next: OverrideState<number> =
          prev.ao3Cool === 'AUTO' ? 0 : prev.ao3Cool === 0 ? 100 : 'AUTO';
        return { ...prev, ao3Cool: next };
      }
      return prev;
    });
  };

  const toggleBoxFault = (id: string) => {
    if (id === 'fire_alarm') {
      setActiveFault((f) => (f === 'fire_nc_open' ? 'none' : 'fire_nc_open'));
    } else if (id === 'frost_capillary') {
      setActiveFault((f) => (f === 'capillary_frost_trip' ? 'none' : 'capillary_frost_trip'));
    } else if (id === 'supply_sensor') {
      setActiveFault((f) => (f === 'supply_pt1000_open' ? 'none' : 'supply_pt1000_open'));
    }
  };

  const getBoxValueAndMode = (id: string): { pct: number; isManual: boolean } => {
    switch (id) {
      case 'intake_damper':
        return { pct: intakeDamperPct, isManual: overrides.intakeDamper !== 'AUTO' };
      case 'exhaust_damper':
        return { pct: exhaustDamperPct, isManual: overrides.exhaustDamper !== 'AUTO' };
      case 'supply_fan':
        return { pct: supplyFanPct, isManual: overrides.supplyFan !== 'AUTO' };
      case 'extract_fan':
        return { pct: extractFanPct, isManual: overrides.extractFan !== 'AUTO' };
      case 'rotor':
      case 'plate_ex':
        return { pct: recoveryDemand, isManual: overrides.recovery !== 'AUTO' };
      case 'water_heater':
      case 'el_heater':
        return { pct: heatingValvePct, isManual: overrides.ao1Heat !== 'AUTO' };
      case 'cooler':
        return { pct: coolingValvePct, isManual: overrides.ao3Cool !== 'AUTO' };
      default:
        return { pct: 0, isManual: false };
    }
  };

  // === CORRIGO LCD KEYPAD ===
  const menuOrder: LcdMenuPage[] = [
    'STATUS',
    'CTRL_MODE',
    'SETPOINT',
    'CO2_PPM',
    'OUTDOOR_EXT',
    'MANUAL_IO',
  ];

  const handleKeypad = (btn: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'OK' | 'C' | 'ALARM') => {
    if (!powerOn) return;
    if (btn === 'ALARM') {
      setLcdPage('ALARM_VIEW');
      setCursorIdx(0);
      return;
    }
    if (btn === 'C') {
      setLcdPage('STATUS');
      setCursorIdx(0);
      return;
    }
    if (btn === 'LEFT' || btn === 'RIGHT') {
      const idx = menuOrder.indexOf(lcdPage);
      const next =
        btn === 'RIGHT'
          ? menuOrder[(idx + 1 + menuOrder.length) % menuOrder.length]
          : menuOrder[(idx - 1 + menuOrder.length) % menuOrder.length];
      setLcdPage(next ?? 'STATUS');
      setCursorIdx(0);
      return;
    }
    if (lcdPage === 'STATUS') {
      if (btn === 'UP') {
        if (tempControlMode === 'supply') setSupplySetpoint((s) => Math.min(32, +(s + 1).toFixed(1)));
        else setExtractSetpoint((s) => Math.min(28, +(s + 0.5).toFixed(1)));
      }
      if (btn === 'DOWN') {
        if (tempControlMode === 'supply') setSupplySetpoint((s) => Math.max(12, +(s - 1).toFixed(1)));
        else setExtractSetpoint((s) => Math.max(16, +(s - 0.5).toFixed(1)));
      }
      if (btn === 'OK') {
        setLcdPage('CTRL_MODE');
        setCursorIdx(0);
      }
      return;
    }
    if (lcdPage === 'CTRL_MODE') {
      if (btn === 'UP' || btn === 'DOWN') setCursorIdx((c) => (c + 1) % 2);
      if (btn === 'OK') {
        if (cursorIdx === 0) setTempControlMode((m) => (m === 'supply' ? 'extract_cascade' : 'supply'));
        else setFanControlMode((m) => (m === 'fixed' ? 'co2_dcv' : 'fixed'));
      }
      return;
    }
    if (lcdPage === 'SETPOINT') {
      if (btn === 'UP') {
        if (tempControlMode === 'supply') setSupplySetpoint((s) => Math.min(32, +(s + 1).toFixed(1)));
        else setExtractSetpoint((s) => Math.min(28, +(s + 0.5).toFixed(1)));
      }
      if (btn === 'DOWN') {
        if (tempControlMode === 'supply') setSupplySetpoint((s) => Math.max(12, +(s - 1).toFixed(1)));
        else setExtractSetpoint((s) => Math.max(16, +(s - 0.5).toFixed(1)));
      }
      if (btn === 'OK') setLcdPage('CO2_PPM');
      return;
    }
    if (lcdPage === 'CO2_PPM') {
      if (btn === 'OK') setCursorIdx((c) => (c + 1) % 2);
      if (btn === 'UP') {
        if (cursorIdx === 0) setCo2SetpointPpm((p) => Math.min(1400, p + 50));
        else setCo2Ppm((p) => Math.min(2000, p + 100));
      }
      if (btn === 'DOWN') {
        if (cursorIdx === 0) setCo2SetpointPpm((p) => Math.max(500, p - 50));
        else setCo2Ppm((p) => Math.max(400, p - 100));
      }
      return;
    }
    if (lcdPage === 'OUTDOOR_EXT') {
      if (btn === 'OK') setCursorIdx((c) => (c + 1) % 2);
      if (btn === 'UP') {
        if (cursorIdx === 0) setOutdoorTemp((t) => Math.min(34, t + 2));
        else setExtractTemp((t) => Math.min(30, +(t + 1).toFixed(1)));
      }
      if (btn === 'DOWN') {
        if (cursorIdx === 0) setOutdoorTemp((t) => Math.max(-20, t - 2));
        else setExtractTemp((t) => Math.max(14, +(t - 1).toFixed(1)));
      }
      return;
    }
    if (lcdPage === 'MANUAL_IO') {
      if (btn === 'DOWN') setCursorIdx((c) => (c + 1) % 8);
      if (btn === 'UP') setCursorIdx((c) => (c - 1 + 8) % 8);
      if (btn === 'OK') {
        if (cursorIdx === 0) toggleBoxOnOffAuto('rotor');
        else if (cursorIdx === 1) toggleBoxOnOffAuto('water_heater');
        else if (cursorIdx === 2) toggleBoxOnOffAuto('cooler');
        else if (cursorIdx === 3) {
          setOverrides((p) => ({
            ...p,
            do4Pump: p.do4Pump === 'AUTO' ? false : p.do4Pump === false ? true : 'AUTO',
          }));
        } else if (cursorIdx === 4) toggleBoxOnOffAuto('supply_fan');
        else if (cursorIdx === 5) toggleBoxOnOffAuto('extract_fan');
        else if (cursorIdx === 6) toggleBoxOnOffAuto('intake_damper');
        else setOverrides(DEFAULT_OVERRIDES);
      }
      return;
    }
    if (lcdPage === 'ALARM_VIEW' && btn === 'OK') {
      setActiveFault('none');
      setLcdPage('STATUS');
    }
  };

  const getLcdLines = (): string[] => {
    if (!powerOn) {
      return [
        '[ POWER OFF — 0 V AC ]',
        'Nospied pogu augšā,',
        'lai ieslēgtu 24 V!',
        '                      ',
      ];
    }
    const supStr = liveSupplyTemp !== null ? `${liveSupplyTemp.toFixed(1)}°` : '--.-';
    switch (lcdPage) {
      case 'STATUS':
        return [
          `Sup:${supStr} Tgt:${effectiveSupplyTarget.toFixed(1)}°`,
          `InDmp:${intakeDamperPct}% ExDmp:${exhaustDamperPct}%`,
          `SFan:${supplyFanPct}% EFan:${extractFanPct}%`,
          currentFault.id !== 'none'
            ? currentFault.displayLine
            : damperDelaySec > 0
            ? `Damper Delay: ${damperDelaySec}s...`
            : hasAnyManualOverride
            ? 'Mode: MANUAL OVERRIDE'
            : 'Status: Auto Run OK',
        ];
      case 'CTRL_MODE':
        return [
          '== CONTROL MODE ==',
          `${cursorIdx === 0 ? '>' : ' '} Temp: ${tempControlMode === 'supply' ? 'Supply T°' : 'Extract Casc'}`,
          `${cursorIdx === 1 ? '>' : ' '} Fans: ${fanControlMode === 'co2_dcv' ? 'CO2 (ppm)' : 'Fixed 70%'}`,
          'OK:Toggle  ◀▶:Page',
        ];
      case 'SETPOINT':
        return [
          tempControlMode === 'supply' ? '== SUPPLY SETPOINT ==' : '== EXTRACT CASCADE ==',
          tempControlMode === 'supply'
            ? `Supply SP:  ${supplySetpoint.toFixed(1)} °C`
            : `Extract SP: ${extractSetpoint.toFixed(1)} °C`,
          `Target Sup: ${effectiveSupplyTarget.toFixed(1)} °C`,
          `Rec:${recoveryDemand}% Heat:${heatingValvePct}%`,
        ];
      case 'CO2_PPM':
        return [
          '== CO2 DCV (UI3) ==',
          `${cursorIdx === 0 ? '>' : ' '} CO2 SP : ${co2SetpointPpm} ppm`,
          `${cursorIdx === 1 ? '>' : ' '} Room CO2: ${co2Ppm} ppm`,
          `Fans: ${autoFanPct}% (${co2Voltage}V)`,
        ];
      case 'OUTDOOR_EXT':
        return [
          '== SENSORS SIMUL. ==',
          `${cursorIdx === 0 ? '>' : ' '} Outdoor AI2: ${outdoorTemp.toFixed(1)}°C`,
          `${cursorIdx === 1 ? '>' : ' '} Extract AI3: ${extractTemp.toFixed(1)}°C`,
          'OK:Select  ▲▼:Edit',
        ];
      case 'MANUAL_IO': {
        const rows = [
          `AO2 Recov:  ${overrides.recovery === 'AUTO' ? 'AUTO' : `${overrides.recovery}%`}`,
          `AO1 Heat:   ${overrides.ao1Heat === 'AUTO' ? 'AUTO' : `${overrides.ao1Heat}%`}`,
          `AO3 Cool:   ${overrides.ao3Cool === 'AUTO' ? 'AUTO' : `${overrides.ao3Cool}%`}`,
          `DO4 Pump:   ${overrides.do4Pump === 'AUTO' ? 'AUTO' : overrides.do4Pump ? 'ON' : 'OFF'}`,
          `AO4 SupFan: ${overrides.supplyFan === 'AUTO' ? 'AUTO' : `${overrides.supplyFan}%`}`,
          `AO5 ExtFan: ${overrides.extractFan === 'AUTO' ? 'AUTO' : `${overrides.extractFan}%`}`,
          `In Damper:  ${overrides.intakeDamper === 'AUTO' ? 'AUTO' : `${overrides.intakeDamper}%`}`,
          `RESET ALL TO AUTO`,
        ];
        const start = Math.max(0, Math.min(rows.length - 4, cursorIdx - 1));
        return rows.slice(start, start + 4).map((r, i) => `${start + i === cursorIdx ? '>' : ' '} ${r}`);
      }
      case 'ALARM_VIEW':
        return currentFault.id === 'none'
          ? ['Active Alarms: 0', 'All interlocks OK', 'Press [C] to exit', '                    ']
          : ['ACTIVE ALARM:', currentFault.displayLine, 'Press [OK] to Reset', 'Press [C] to Exit'];
    }
  };

  const getCardReading = (id: string): { text: string; status: 'ok' | 'warn' | 'err' | 'off' } => {
    if (!powerOn) return { text: 'OFF (0 V)', status: 'off' };
    switch (id) {
      case 'fire_alarm':
        return currentFault.id === 'fire_nc_open'
          ? { text: 'OPEN TRIP!', status: 'err' }
          : { text: 'NC Closed (OK)', status: 'ok' };
      case 'extract_fan':
        if (exhaustDamperPct <= 20 && extractFanPct > 0) {
          return { text: `Choked! ${extractFanPct}%`, status: 'err' };
        }
        return extractSpinning
          ? { text: `Run • ${extractFanPct}%`, status: overrides.extractFan !== 'AUTO' ? 'warn' : 'ok' }
          : { text: 'OFF • 0%', status: overrides.extractFan === 0 ? 'warn' : 'off' };
      case 'extract_sensor':
        return { text: `${extractTemp.toFixed(1)} °C`, status: 'ok' };
      case 'co2_sensor':
        return {
          text: `${co2Ppm} ppm (${co2Voltage}V)`,
          status: fanControlMode === 'co2_dcv' && co2Ppm > co2SetpointPpm + 250 ? 'warn' : 'ok',
        };
      case 'outdoor_sensor':
        return { text: `${outdoorTemp.toFixed(1)} °C`, status: 'ok' };
      case 'intake_damper':
        if (currentFault.id === 'missing_gdo') return { text: '0% (No GDO!)', status: 'err' };
        if (damperDelaySec > 0 && intakeDamperPct > 0) return { text: `Opening (${damperDelaySec}s)`, status: 'warn' };
        return {
          text: intakeDamperPct === 0 ? 'SHUT • 0%' : `Open • ${intakeDamperPct}%`,
          status:
            intakeDamperPct === 0
              ? 'err'
              : overrides.intakeDamper !== 'AUTO'
              ? 'warn'
              : 'ok',
        };
      case 'exhaust_damper':
        if (currentFault.id === 'missing_gdo') return { text: '0% (No GDO!)', status: 'err' };
        if (damperDelaySec > 0 && exhaustDamperPct > 0) return { text: `Opening (${damperDelaySec}s)`, status: 'warn' };
        return {
          text: exhaustDamperPct === 0 ? 'SHUT • 0%' : `Open • ${exhaustDamperPct}%`,
          status:
            exhaustDamperPct === 0
              ? 'err'
              : overrides.exhaustDamper !== 'AUTO'
              ? 'warn'
              : 'ok',
        };
      case 'rotor':
        if (currentFault.id === 'rotor_belt_broken') return { text: '0 rpm (Belt!)', status: 'err' };
        if (overrides.recovery === 0) return { text: 'OFF • 0%', status: 'warn' };
        return rotorSpinning
          ? { text: `Run • ${recoveryDemand}%`, status: overrides.recovery !== 'AUTO' ? 'warn' : 'ok' }
          : { text: 'Idle • 0%', status: 'off' };
      case 'plate_ex':
        if (overrides.recovery === 0) return { text: 'OFF • 0%', status: 'warn' };
        return { text: `Eff • ${recoveryDemand}%`, status: recoveryDemand > 0 ? 'ok' : 'off' };
      case 'water_heater':
        if (currentFault.id === 'frost_pump_off') return { text: 'PUMP SEIZED!', status: 'err' };
        if (currentFault.id === 'missing_agnd_valve') return { text: 'Vlv 100% (No AGnd)', status: 'err' };
        return {
          text: `Vlv ${heatingValvePct}% • P:${heatingPumpOn ? 'ON' : 'OFF'}`,
          status:
            heatingValvePct > 0 && !heatingPumpOn
              ? 'warn'
              : overrides.ao1Heat !== 'AUTO' || overrides.do4Pump !== 'AUTO'
              ? 'warn'
              : heatingPumpOn
              ? 'ok'
              : 'off',
        };
      case 'el_heater':
        if (currentFault.id === 'heater_klixon_trip') return { text: 'Klixon TRIP!', status: 'err' };
        return supplySpinning && heatingValvePct > 0
          ? { text: `TTC • ${heatingValvePct}%`, status: overrides.ao1Heat !== 'AUTO' ? 'warn' : 'ok' }
          : { text: 'OFF • 0%', status: 'off' };
      case 'cooler':
        return {
          text: `Vlv ${coolingValvePct}% • P:${coolingPumpOn ? 'ON' : 'OFF'}`,
          status: overrides.ao3Cool !== 'AUTO' || overrides.do6CoolPump !== 'AUTO' ? 'warn' : coolingPumpOn ? 'ok' : 'off',
        };
      case 'frost_water':
        if (returnWaterTemp < 7) return { text: `${returnWaterTemp}°C (<7° TRIP)`, status: 'err' };
        return { text: `${returnWaterTemp} °C (OK)`, status: 'ok' };
      case 'frost_capillary':
        if (currentFault.id === 'capillary_frost_trip') return { text: 'OPEN (<5° TRIP)', status: 'err' };
        return { text: 'NC Closed (OK)', status: 'ok' };
      case 'supply_fan':
        if (currentFault.id === 'fan_dp_detached') return { text: 'DI3=0 (ΔP Fault)', status: 'err' };
        if (supplyFanPct > 0 && intakeDamperPct <= 20) return { text: `Vacuum! ${supplyFanPct}%`, status: 'err' };
        if (damperDelaySec > 0 && !isBlockedStop) return { text: `Wait DO3 (${damperDelaySec}s)`, status: 'warn' };
        return supplySpinning
          ? { text: `Run • ${supplyFanPct}%`, status: overrides.supplyFan !== 'AUTO' ? 'warn' : 'ok' }
          : { text: 'OFF • 0%', status: overrides.supplyFan === 0 ? 'warn' : 'off' };
      case 'supply_sensor':
        if (currentFault.id === 'supply_pt1000_open') return { text: '+150.0 °C (OL)', status: 'err' };
        return {
          text: `${liveSupplyTemp?.toFixed(1)} °C`,
          status: currentFault.id === 'missing_agnd_valve' ? 'warn' : 'ok',
        };
      default:
        return { text: 'OK', status: 'ok' };
    }
  };

  const startupSteps = [
    {
      id: 's1',
      label: { lv: '1. Barošana 24V (G/G0)', en: '1. 24V Supply (G/G0)' },
      status: powerOn ? 'ok' : 'off',
    },
    {
      id: 's2',
      label: { lv: '2. Drošības NC (DI1/DI2)', en: '2. Safety NC (DI1/DI2)' },
      status: !powerOn
        ? 'off'
        : currentFault.id === 'fire_nc_open' ||
          currentFault.id === 'heater_klixon_trip' ||
          currentFault.id === 'capillary_frost_trip'
        ? 'err'
        : 'ok',
    },
    {
      id: 's3',
      label: { lv: '3. Žalūzijas (Ieņ./Izm.)', en: '3. Intake & Exhaust Dampers' },
      status: !powerOn
        ? 'off'
        : intakeDamperPct === 0 || exhaustDamperPct === 0
        ? 'err'
        : intakeDamperPct < 50 || exhaustDamperPct < 50
        ? 'warn'
        : 'ok',
    },
    {
      id: 's4',
      label: { lv: '4. Ventilatori (Sup/Ext)', en: '4. Fans (Supply/Extract)' },
      status: !powerOn
        ? 'off'
        : currentFault.id === 'fan_dp_detached' ||
          (supplyFanPct > 0 && intakeDamperPct <= 20) ||
          (extractFanPct > 0 && exhaustDamperPct <= 20)
        ? 'err'
        : supplySpinning && extractSpinning
        ? 'ok'
        : 'warn',
    },
    {
      id: 's5',
      label: { lv: '5. Rekuperācija (AO2)', en: '5. Heat Recovery (AO2)' },
      status: !powerOn
        ? 'off'
        : currentFault.id === 'rotor_belt_broken'
        ? 'err'
        : overrides.recovery === 0
        ? 'warn'
        : recoveryDemand > 0
        ? 'ok'
        : 'off',
    },
    {
      id: 's6',
      label: { lv: '6. Vārsti & Sūkņi', en: '6. Valves & Pumps' },
      status: !powerOn
        ? 'off'
        : currentFault.id === 'missing_agnd_valve' ||
          currentFault.id === 'frost_pump_off' ||
          returnWaterTemp < 7
        ? 'err'
        : heatingPumpOn || coolingPumpOn
        ? 'ok'
        : 'off',
    },
  ];

  const controllerTerminals = [
    { id: 'PWR_G', label: '1: G / 2: G0' },
    { id: 'GDO', label: '50: GDO (24V)' },
    { id: 'DO3', label: `53: In:${intakeDamperPct}% Ex:${exhaustDamperPct}%` },
    { id: 'AO1', label: `40: AO1 (${heatingValvePct}%)` },
    { id: 'AO2', label: `41: AO2 (${recoveryDemand}%)` },
    { id: 'AO3', label: `42: AO3 (${coolingValvePct}%)` },
    { id: 'AO4', label: `43: AO4 Sup (${supplyFanPct}%)` },
    { id: 'AO5', label: `44: AO5 Ext (${extractFanPct}%)` },
    { id: 'DO4', label: `54: DO4 (${heatingPumpOn ? 'ON' : 'OFF'})` },
    { id: 'DO6', label: `56: DO6 (${coolingPumpOn ? 'ON' : 'OFF'})` },
    { id: 'AI1', label: `10: AI1 (${liveSupplyTemp ?? '--'}°)` },
    { id: 'AI4', label: `14: AI4 (${returnWaterTemp}°)` },
    { id: 'DI1', label: '20: DI1 Fire NC' },
    { id: 'DI2', label: '21: DI2 Frost NC' },
  ];

  const selectedBoxState = getBoxValueAndMode(selectedNode.id);

  // Reusable Corrigo Ardo 28 Interactive Controller Panel (used in both Split View & Embedded inside Fullscreen!)
  const renderControllerPanel = (compact = false) => (
    <div
      className={`rounded-2xl border border-slate-700/80 bg-slate-900/95 ${
        compact ? 'p-3 space-y-2.5' : 'p-4 space-y-3'
      } flex flex-col justify-between shadow-2xl bms-dark-stage`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-[#009a44] text-white text-xs font-black tracking-wider">
            REGIN
          </span>
          <span className="text-xs font-mono font-bold text-slate-200">Corrigo Ardo 28 I/O</span>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-mono">
          <span className={`w-2.5 h-2.5 rounded-full ${powerOn ? 'bg-emerald-400' : 'bg-slate-600'}`} />
          <span>PWR</span>
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              powerOn && (currentFault.id !== 'none' || physicalConsequences.length > 0)
                ? 'bg-rose-500 animate-ping'
                : 'bg-slate-600'
            }`}
          />
          <span>ALM</span>
        </div>
      </div>

      <div
        className={`rounded-xl ${compact ? 'p-2.5 text-xs' : 'p-3.5 text-sm'} font-mono font-bold leading-relaxed transition ${
          powerOn ? 'lcd-screen' : 'bg-slate-950 text-slate-600 border-2 border-slate-800'
        }`}
      >
        {getLcdLines().map((line, i) => (
          <div key={i} className="whitespace-pre overflow-hidden">
            {line}
          </div>
        ))}
      </div>

      <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-2.5 space-y-2">
        <div className="flex flex-wrap gap-1">
          {(
            [
              { id: 'STATUS', label: 'Status' },
              { id: 'CTRL_MODE', label: 'Vadība' },
              { id: 'SETPOINT', label: 'T° SP' },
              { id: 'CO2_PPM', label: 'CO₂ ppm' },
              { id: 'OUTDOOR_EXT', label: 'Sensori' },
              { id: 'MANUAL_IO', label: 'Manuāli' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                if (!powerOn) return;
                setLcdPage(tab.id);
                setCursorIdx(0);
              }}
              className={`px-2 py-1 rounded text-[10px] font-mono font-bold cursor-pointer transition ${
                lcdPage === tab.id ? 'bg-[#009a44] text-white' : 'bg-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-5 gap-1.5">
          <button type="button" onClick={() => handleKeypad('C')} className="py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 font-mono text-xs font-bold text-slate-200 cursor-pointer">C</button>
          <button type="button" onClick={() => handleKeypad('LEFT')} className="py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 font-bold text-slate-100 cursor-pointer">◀</button>
          <button type="button" onClick={() => handleKeypad('UP')} className="py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 font-bold text-slate-100 cursor-pointer">▲</button>
          <button type="button" onClick={() => handleKeypad('DOWN')} className="py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 font-bold text-slate-100 cursor-pointer">▼</button>
          <button type="button" onClick={() => handleKeypad('RIGHT')} className="py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 font-bold text-slate-100 cursor-pointer">▶</button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => handleKeypad('OK')} className="py-2 rounded-lg bg-[#009a44] hover:bg-emerald-500 border border-emerald-400 font-mono text-xs font-bold text-white cursor-pointer">
            OK / {lang === 'lv' ? 'MAINĪT' : 'EDIT'}
          </button>
          <button type="button" onClick={() => handleKeypad('ALARM')} className="py-2 rounded-lg bg-rose-900/70 hover:bg-rose-800 border border-rose-600/70 font-mono text-xs font-bold text-rose-100 inline-flex items-center justify-center gap-1 cursor-pointer">
            <Bell className="w-3.5 h-3.5" />
            ALARM / RESET
          </button>
        </div>
      </div>

      {/* Live Terminals */}
      <div className="grid grid-cols-2 gap-1.5">
        {controllerTerminals.map((term) => {
          const isFaultPin = powerOn && currentFault.badTerminal === term.id;
          const isSelectedMatch = selectedNode.terminal.includes(term.id);
          return (
            <button
              key={term.id}
              type="button"
              onClick={() => {
                const match = visibleCallouts.find((n) => n.terminal.includes(term.id));
                if (match) setSelectedNodeId(match.id);
              }}
              className={`px-2 py-1 rounded text-[10.5px] font-mono font-semibold border text-left transition cursor-pointer ${
                isFaultPin
                  ? 'bg-rose-950 border-rose-400 text-rose-200 animate-pulse'
                  : isSelectedMatch
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                  : 'bg-slate-950 border-slate-800 hover:border-slate-600 text-slate-300'
              }`}
            >
              {term.label}
            </button>
          );
        })}
      </div>

      {!troubleshootBlindMode ? (
        <div
          className={`rounded-xl p-2.5 border flex items-start gap-2 ${
            !powerOn
              ? 'bg-slate-950 border-slate-800 text-slate-400'
              : currentFault.id === 'none'
              ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-100'
              : 'bg-rose-950/50 border-rose-500/60 text-rose-100'
          }`}
        >
          {!powerOn ? (
            <Power className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          ) : currentFault.id === 'none' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          )}
          <div className="space-y-0.5 text-xs">
            <div className="font-bold">
              {!powerOn ? 'Automātika izslēgta' : currentFault.symptomTitle[lang]}
            </div>
            <p className="opacity-95 leading-snug">
              {!powerOn ? 'Ieslēdz barošanu, lai testētu.' : currentFault.symptomDetail[lang]}
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-xl p-2.5 border border-amber-500/50 bg-amber-950/30 text-xs text-amber-200">
          <strong>{lang === 'lv' ? 'Troubleshoot Uzdevuma Režīms:' : 'Troubleshoot Task Mode:'}</strong>{' '}
          {lang === 'lv'
            ? 'Skaidrojums ir paslēpts! Izpēti AHU simptomus un Corrigo spailes, lai atrastu problēmu.'
            : 'Hints are hidden! Inspect AHU symptoms and Corrigo terminals to fix the issue.'}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Header + 2 View Options (Nr.1 Standarta vs Nr.2 Fullscreen) + Reset + Power */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-medium mb-2">
            <Eye className="w-3.5 h-3.5" />
            {lang === 'lv'
              ? '3D Cutaway BMS + Manuālie slēdži kvadrātos + 4 Saglabājamie Varianti'
              : '3D Cutaway BMS + In-Box Switches + 4 Saved Variants'}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-100">
            {lang === 'lv'
              ? 'AHU-01 Interaktīvais Treniņu & Troubleshoot Stends'
              : 'AHU-01 Interactive Training & Troubleshooting Bench'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {lang === 'lv'
              ? 'Izvēlies Nr.1 (Blakus skats) vai Nr.2 (Fullscreen ar ienestu kontrolieri). Spied mazos slēdžus tieši kvadrātos uz shēmas vai kontrolierī!'
              : 'Choose Option 1 (Split View) or Option 2 (Fullscreen with embedded controller). Click mini switches inside boxes or on Corrigo!'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* 2 View Options Switcher */}
          <div className="flex rounded-xl overflow-hidden border border-slate-700 bg-slate-900 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('split')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold cursor-pointer transition ${
                viewMode === 'split'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              {lang === 'lv' ? 'Nr.1 Blakus skats' : '1. Split View'}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('fullscreen')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold cursor-pointer transition ${
                viewMode === 'fullscreen'
                  ? 'bg-cyan-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Maximize2 className="w-3.5 h-3.5" />
              {lang === 'lv' ? 'Nr.2 Fullscreen + Kontrolieris' : '2. Fullscreen + Controller'}
            </button>
          </div>

          <button
            type="button"
            onClick={resetToNormal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl font-bold text-xs bg-sky-600 hover:bg-sky-500 text-white border border-sky-400 shadow-lg cursor-pointer transition"
          >
            <RotateCcw className="w-4 h-4" />
            {lang === 'lv' ? 'Reset to Normal' : 'Reset to Normal'}
          </button>

          <button
            type="button"
            onClick={() => setPowerOn((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl font-bold text-xs shadow-lg transition cursor-pointer border ${
              powerOn
                ? 'bg-[#009a44] hover:bg-emerald-500 text-white border-emerald-400'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-600'
            }`}
          >
            <Power className="w-4 h-4" />
            {powerOn ? '24V ON' : 'POWER OFF'}
          </button>
        </div>
      </div>

      {/* 4 SAVABLE TRAINING VARIANTS + TROUBLESHOOT MYSTERY MODE BAR */}
      <div className="rounded-xl border border-amber-500/30 bg-slate-900/90 p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
            <Save className="w-4 h-4" />
            {lang === 'lv'
              ? 'Saglabātie 4 Treniņu / Troubleshoot Varianti:'
              : '4 Saved Training / Troubleshoot Variants:'}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={slotNameInput}
              onChange={(e) => setSlotNameInput(e.target.value)}
              placeholder={lang === 'lv' ? 'Nosaukums (piem. Vārsts ciet)...' : 'Scenario label...'}
              className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-100 w-52 focus:outline-none focus:border-amber-400"
            />
            <button
              type="button"
              onClick={() => setTroubleshootBlindMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition ${
                troubleshootBlindMode
                  ? 'bg-rose-600 text-white border-rose-400'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              {troubleshootBlindMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {troubleshootBlindMode
                ? lang === 'lv'
                  ? 'Troubleshoot: Kļūda paslēpta!'
                  : 'Troubleshoot: Hidden!'
                : lang === 'lv'
                ? 'Slēpt diagnostiku (Troubleshoot)'
                : 'Hide Hints (Troubleshoot)'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {[0, 1, 2, 3].map((idx) => {
            const snap = savedSlots[idx];
            return (
              <div
                key={idx}
                className="rounded-lg bg-slate-950 border border-slate-800 p-2.5 flex flex-col justify-between gap-2"
              >
                <div className="text-xs">
                  <span className="font-mono font-bold text-amber-400 mr-1.5">#{idx + 1}</span>
                  <span className="text-slate-200 font-medium">
                    {snap
                      ? troubleshootBlindMode
                        ? lang === 'lv'
                          ? `Uzdevums #${idx + 1} (Paslēpts)`
                          : `Task #${idx + 1} (Hidden)`
                        : snap.label
                      : lang === 'lv'
                      ? 'Tukšs slots'
                      : 'Empty slot'}
                  </span>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    disabled={!snap}
                    onClick={() => handleLoadSlot(idx)}
                    className="flex-1 py-1 rounded bg-emerald-600/25 hover:bg-emerald-600/40 disabled:opacity-30 text-emerald-200 border border-emerald-500/40 text-[11px] font-semibold cursor-pointer disabled:cursor-not-allowed"
                  >
                    {lang === 'lv' ? 'Ielādēt' : 'Load'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveSlot(idx)}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-[11px] font-semibold cursor-pointer"
                  >
                    {lang === 'lv' ? 'Saglabāt' : 'Save'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Variant & Strategy Bar */}
      <div className="rounded-xl border border-cyan-900/60 bg-[#071224] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {AHU_WIRING_PRESETS.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setVariant(p.id as AhuVariantId);
                  setActiveFault('none');
                  setOverrides(DEFAULT_OVERRIDES);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                  variant === p.id
                    ? 'bg-cyan-600/30 text-cyan-100 border-cyan-400'
                    : 'bg-slate-950/80 text-slate-300 border-slate-700 hover:border-slate-500'
                }`}
              >
                {idx + 1}. {p.name[lang]}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-lg overflow-hidden border border-slate-700 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setTempControlMode('supply')}
                className={`px-2.5 py-1 cursor-pointer ${
                  tempControlMode === 'supply' ? 'bg-emerald-600 text-white' : 'bg-slate-950 text-slate-300'
                }`}
              >
                <Thermometer className="w-3 h-3 inline mr-1" />
                {lang === 'lv' ? 'Pieplūde (AI1)' : 'Supply'}
              </button>
              <button
                type="button"
                onClick={() => setTempControlMode('extract_cascade')}
                className={`px-2.5 py-1 cursor-pointer ${
                  tempControlMode === 'extract_cascade' ? 'bg-emerald-600 text-white' : 'bg-slate-950 text-slate-300'
                }`}
              >
                {lang === 'lv' ? 'Nosūces T° (AI3)' : 'Extract (AI3)'}
              </button>
            </div>

            <div className="flex rounded-lg overflow-hidden border border-slate-700 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setFanControlMode('fixed')}
                className={`px-2.5 py-1 cursor-pointer ${
                  fanControlMode === 'fixed' ? 'bg-cyan-600 text-white' : 'bg-slate-950 text-slate-300'
                }`}
              >
                70%
              </button>
              <button
                type="button"
                onClick={() => setFanControlMode('co2_dcv')}
                className={`px-2.5 py-1 cursor-pointer ${
                  fanControlMode === 'co2_dcv' ? 'bg-cyan-600 text-white' : 'bg-slate-950 text-slate-300'
                }`}
              >
                <Wind className="w-3 h-3 inline mr-1" />
                CO₂ ppm
              </button>
            </div>
          </div>
        </div>

        {/* Sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-slate-800/80 text-xs">
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-slate-300 font-semibold">
                {tempControlMode === 'supply' ? 'Pieplūdes SP:' : 'Nosūces SP:'}
              </span>
              <span className="font-mono font-bold text-emerald-400">
                {tempControlMode === 'supply'
                  ? `${supplySetpoint.toFixed(1)} °C`
                  : `${extractSetpoint.toFixed(1)}° (→${effectiveSupplyTarget}°)`}
              </span>
            </div>
            <input
              type="range"
              min={12}
              max={32}
              step={0.5}
              value={tempControlMode === 'supply' ? supplySetpoint : extractSetpoint}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (tempControlMode === 'supply') setSupplySetpoint(v);
                else setExtractSetpoint(v);
              }}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="text-slate-300 font-semibold">CO₂ (UI3):</span>
              <span className="font-mono font-bold text-cyan-400">{co2Ppm} ppm</span>
            </div>
            <input
              type="range"
              min={400}
              max={2000}
              step={50}
              value={co2Ppm}
              onChange={(e) => setCo2Ppm(Number(e.target.value))}
              className="w-full accent-cyan-500 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="text-slate-300 font-semibold">Āra T° (AI2):</span>
              <span className="font-mono font-bold text-sky-400">{outdoorTemp.toFixed(1)} °C</span>
            </div>
            <input
              type="range"
              min={-25}
              max={34}
              step={1}
              value={outdoorTemp}
              onChange={(e) => setOutdoorTemp(Number(e.target.value))}
              className="w-full accent-sky-500 cursor-pointer"
            />
          </div>

          <div>
            <div className="text-amber-300 font-semibold mb-1 flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" />
              {lang === 'lv' ? 'Kļūdas simulācija:' : 'Fault Simulation:'}
            </div>
            <select
              value={currentFault.id}
              onChange={(e) => setActiveFault(e.target.value as FaultId)}
              className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-xs text-slate-100 cursor-pointer"
            >
              {availableFaults.map((f) => (
                <option key={f.id} value={f.id}>
                  {troubleshootBlindMode && f.id !== 'none' ? `Fault Active` : f.label[lang]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* MAIN BMS STAGE: OPTION 1 (SPLIT VIEW) vs OPTION 2 (FULLSCREEN WITH EMBEDDED CONTROLLER) */}
      <div
        className={
          viewMode === 'fullscreen'
            ? 'fixed inset-0 z-50 bg-[#030814] p-2 sm:p-3 overflow-y-auto lg:overflow-hidden flex flex-col gap-2'
            : 'grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch'
        }
      >
        {viewMode === 'fullscreen' && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-slate-900/95 border border-cyan-500/40 bms-dark-stage shrink-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono font-black text-sm text-white">AHU-01 FULLSCREEN BMS</span>
              <div className="flex gap-1">
                {[0, 1, 2, 3].map((idx) =>
                  savedSlots[idx] ? (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleLoadSlot(idx)}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-emerald-700 text-[11px] font-mono text-amber-300 border border-slate-700 cursor-pointer"
                    >
                      #{idx + 1}
                    </button>
                  ) : null
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowEmbeddedController((v) => !v)}
                className="px-3 py-1.5 rounded-lg bg-emerald-600/25 hover:bg-emerald-600/40 border border-emerald-400/50 text-emerald-200 text-xs font-bold cursor-pointer"
              >
                {showEmbeddedController
                  ? lang === 'lv'
                    ? 'Paslēpt kontrolieri'
                    : 'Hide Controller'
                  : lang === 'lv'
                  ? 'Parādīt kontrolieri'
                  : 'Show Controller'}
              </button>
              <button
                type="button"
                onClick={resetToNormal}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={() => setPowerOn((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  powerOn ? 'bg-[#009a44] text-white' : 'bg-slate-700 text-slate-300'
                }`}
              >
                {powerOn ? '24V ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('split')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                {lang === 'lv' ? 'Iziet (ESC)' : 'Exit (ESC)'}
              </button>
            </div>
          </div>
        )}

        <div
          className={
            viewMode === 'fullscreen'
              ? 'flex-1 flex flex-col lg:flex-row gap-3 items-stretch min-h-0'
              : 'xl:col-span-8 flex flex-col'
          }
        >
        {/* 2.5D CUTAWAY BMS GRAPHIC WITH MINI IN-BOX SWITCHES */}
        <div
          className={`flex-1 rounded-2xl border border-cyan-500/40 bg-[#040c1a] shadow-2xl flex flex-col justify-between bms-dark-stage min-w-0 min-h-0 ${
            viewMode === 'fullscreen' ? 'p-2 sm:p-2.5 space-y-1.5' : 'p-3 space-y-3'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-1.5 border-b border-cyan-900/60 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-mono font-black text-base text-white tracking-wide shrink-0">AHU-01</span>
              <span className="text-xs font-mono uppercase tracking-widest text-cyan-400 truncate">
                {currentPreset.name[lang]}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-mono">
              {hasAnyManualOverride && !troubleshootBlindMode && (
                <span className="px-2 py-0.5 rounded bg-amber-950/70 border border-amber-500/60 text-amber-300">
                  MANUAL OVERRIDE
                </span>
              )}
              <span
                className={`px-2 py-0.5 rounded border ${
                  !powerOn
                    ? 'bg-slate-900 border-slate-700 text-slate-400'
                    : currentFault.id === 'none' && physicalConsequences.length === 0
                    ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300'
                    : 'bg-rose-950/80 border-rose-500 text-rose-300 animate-pulse'
                }`}
              >
                {!powerOn
                  ? 'POWER OFF'
                  : currentFault.id === 'none' && physicalConsequences.length === 0
                  ? 'SYSTEM NORMAL'
                  : 'ALARM / FAULT'}
              </span>
            </div>
          </div>

          <div
            className={
              viewMode === 'fullscreen'
                ? 'w-full flex-1 min-h-0 flex items-center justify-center overflow-x-auto rounded-xl'
                : 'w-full overflow-x-auto rounded-xl'
            }
          >
          <svg
            viewBox="0 0 1160 440"
            preserveAspectRatio="xMidYMid meet"
            className={
              viewMode === 'fullscreen'
                ? 'w-full h-full max-h-[calc(100vh-175px)] min-w-[780px] md:min-w-0 rounded-xl select-none'
                : 'w-full min-w-[680px] md:min-w-0 h-auto rounded-xl select-none'
            }
            style={{
              background:
                'radial-gradient(circle at 50% 45%, #0b2242 0%, #050f22 65%, #030814 100%)',
            }}
          >
            <defs>
              <pattern id="bmsGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1e3a5f" strokeWidth="0.6" opacity="0.35" />
              </pattern>
              <linearGradient id="metalTop" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#cbd5e1" />
                <stop offset="100%" stopColor="#64748b" />
              </linearGradient>
              <linearGradient id="metalFront" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#94a3b8" />
                <stop offset="50%" stopColor="#475569" />
                <stop offset="100%" stopColor="#334155" />
              </linearGradient>
              <linearGradient id="ductInside" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0f172a" />
                <stop offset="55%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
            </defs>

            <rect x="0" y="0" width="1160" height="440" fill="url(#bmsGrid)" />

            {/* === UPPER DUCT DECK === */}
            <polygon points="56,92 1036,92 1050,106 70,106" fill="url(#metalTop)" stroke="#94a3b8" strokeWidth="1" />
            <rect x="70" y="106" width="980" height="68" fill="url(#ductInside)" stroke="#475569" strokeWidth="1.5" />
            <rect x="70" y="170" width="980" height="9" fill="url(#metalFront)" />

            {/* === LOWER DUCT DECK === */}
            <polygon points="56,200 1076,200 1090,214 70,214" fill="url(#metalTop)" stroke="#94a3b8" strokeWidth="1" />
            <rect x="70" y="214" width="1020" height="72" fill="url(#ductInside)" stroke="#475569" strokeWidth="1.5" />
            <rect x="70" y="282" width="1020" height="10" fill="url(#metalFront)" />

            <text x="140" y="122" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">← EXHAUST (EHA)</text>
            <text x="920" y="122" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">← EXTRACT (ETA)</text>
            <text x="136" y="230" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">OUTDOOR (ODA) →</text>
            <text x="972" y="230" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">SUPPLY (SUP) →</text>

            {/* === ANIMATED AIRFLOW STREAMLINES (proportional to actual damper + fan flow!) === */}
            {supplySpinning && intakeDamperPct > 15 && (
              <line
                x1="80"
                y1="250"
                x2="1030"
                y2="250"
                fill="none"
                stroke={coolingValvePct > 15 ? '#22d3ee' : heatingValvePct > 15 ? '#fb923c' : '#38bdf8'}
                strokeWidth={supplyFlowEffectivePct >= 75 ? 2.8 : 1.8}
                strokeDasharray="8 8"
                opacity="0.8"
              >
                <animate
                  attributeName="stroke-dashoffset"
                  from="32"
                  to="0"
                  dur={supplyFlowEffectivePct >= 75 ? '0.45s' : '1.1s'}
                  repeatCount="indefinite"
                />
              </line>
            )}
            {extractSpinning && exhaustDamperPct > 15 && (
              <line
                x1="980"
                y1="140"
                x2="80"
                y2="140"
                fill="none"
                stroke="#a78bfa"
                strokeWidth={extractFlowEffectivePct >= 75 ? 2.8 : 1.8}
                strokeDasharray="8 8"
                opacity="0.8"
              >
                <animate
                  attributeName="stroke-dashoffset"
                  from="32"
                  to="0"
                  dur={extractFlowEffectivePct >= 75 ? '0.45s' : '1.1s'}
                  repeatCount="indefinite"
                />
              </line>
            )}

            {/* === INDEPENDENT 3D LOUVERED DAMPERS (Exhaust Upper + Intake Lower) === */}
            {[
              { x: 104, y: 112, h: 54, pct: exhaustDamperPct, fanPct: extractFanPct },
              { x: 104, y: 220, h: 60, pct: intakeDamperPct, fanPct: supplyFanPct },
            ].map((d, i) => {
              const bladeTiltY = ((100 - d.pct) / 100) * 14;
              const isChoked = powerOn && d.fanPct > 0 && d.pct <= 20;
              return (
                <g key={i} transform={`translate(${d.x}, ${d.y})`}>
                  <rect
                    x="0"
                    y="0"
                    width="24"
                    height={d.h}
                    fill="#1e293b"
                    stroke={isChoked ? '#ef4444' : '#94a3b8'}
                    strokeWidth="1.5"
                  />
                  {[0.22, 0.48, 0.74].map((ratio, bIdx) => (
                    <line
                      key={bIdx}
                      x1="3"
                      y1={d.h * ratio}
                      x2="21"
                      y2={d.h * ratio + bladeTiltY}
                      stroke={
                        isChoked || (currentFault.id === 'missing_gdo' && powerOn)
                          ? '#ef4444'
                          : d.pct === 0
                          ? '#94a3b8'
                          : d.pct < 100
                          ? '#f59e0b'
                          : '#22c55e'
                      }
                      strokeWidth="3.2"
                    />
                  ))}
                </g>
              );
            })}

            {/* === PLEATED GREEN FILTERS === */}
            <g transform="translate(238, 218)">
              <polygon points="0,0 16,6 16,62 0,66" fill="#064e3b" stroke="#34d399" strokeWidth="1.5" />
              <polyline points="2,8 14,16 2,24 14,32 2,40 14,48 2,56" fill="none" stroke="#6ee7b7" strokeWidth="1.8" />
            </g>

            {/* === CENTRAL HEAT RECOVERY === */}
            {variant === 'plate-electric' ? (
              <g>
                <polygon
                  points="405,106 475,106 475,286 405,286"
                  fill="#0f2942"
                  stroke={overrides.recovery === 0 ? '#f59e0b' : '#38bdf8'}
                  strokeWidth="2"
                />
                <line x1="405" y1="106" x2="475" y2="286" stroke="#7dd3fc" strokeWidth="1.5" />
                <line x1="475" y1="106" x2="405" y2="286" stroke="#7dd3fc" strokeWidth="1.5" />
              </g>
            ) : (
              <g>
                <rect
                  x="400"
                  y="100"
                  width="80"
                  height="192"
                  rx="6"
                  fill="#16283e"
                  stroke={
                    powerOn && currentFault.id === 'rotor_belt_broken'
                      ? '#ef4444'
                      : overrides.recovery === 0
                      ? '#f59e0b'
                      : '#10b981'
                  }
                  strokeWidth="2"
                />
                <ellipse
                  cx="440"
                  cy="196"
                  rx="25"
                  ry="72"
                  fill="#064e3b"
                  stroke={rotorSpinning ? '#34d399' : '#64748b'}
                  strokeWidth="3"
                  strokeDasharray="10 6"
                >
                  {rotorSpinning && (
                    <animate
                      attributeName="stroke-dashoffset"
                      from="32"
                      to="0"
                      dur={recoveryDemand > 70 ? '0.6s' : '1.2s'}
                      repeatCount="indefinite"
                    />
                  )}
                </ellipse>
                <text x="440" y="200" fill="#d1fae5" fontSize="9.5" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
                  {recoveryDemand === 0 ? 'OFF' : `${recoveryDemand}%`}
                </text>
              </g>
            )}

            {/* === HEATING SECTION === */}
            {variant === 'plate-electric' ? (
              <g transform="translate(530, 220)">
                <rect
                  x="0"
                  y="0"
                  width="32"
                  height="62"
                  rx="3"
                  fill={heatingValvePct > 20 && currentFault.id !== 'heater_klixon_trip' ? '#7c2d12' : '#431407'}
                  stroke="#fb923c"
                  strokeWidth="2"
                />
                {[12, 24, 36, 48].map((yy) => (
                  <line
                    key={yy}
                    x1="5"
                    y1={yy}
                    x2="27"
                    y2={yy}
                    stroke={
                      currentFault.id === 'heater_klixon_trip'
                        ? '#ef4444'
                        : heatingValvePct > 0
                        ? '#fb923c'
                        : '#64748b'
                    }
                    strokeWidth="3"
                  />
                ))}
              </g>
            ) : (
              <g>
                <g transform="translate(526, 220)">
                  <rect
                    x="0"
                    y="0"
                    width="32"
                    height="62"
                    rx="3"
                    fill={
                      currentFault.id === 'missing_agnd_valve' && powerOn
                        ? '#7f1d1d'
                        : heatingValvePct > 10 && heatingPumpOn
                        ? '#7c2d12'
                        : '#1e293b'
                    }
                    stroke="#f97316"
                    strokeWidth="2"
                  />
                  <polyline
                    points="6,8 26,14 6,22 26,30 6,38 26,46 6,54"
                    fill="none"
                    stroke={heatingValvePct > 10 ? '#fb923c' : '#94a3b8'}
                    strokeWidth="2.4"
                  />
                </g>

                <polyline points="534,282 534,338 452,338" fill="none" stroke="#c2410c" strokeWidth="5" />
                <polyline points="550,282 550,312 452,312" fill="none" stroke="#0369a1" strokeWidth="4.5" />

                <rect
                  x="544"
                  y="291"
                  width="12"
                  height="12"
                  rx="2"
                  fill={returnWaterTemp < 7 && powerOn ? '#ef4444' : '#f97316'}
                  stroke="#fed7aa"
                  strokeWidth="1.2"
                />

                <polyline
                  points="568,206 568,224 576,232 564,242 576,252 564,262 576,272 568,280"
                  fill="none"
                  stroke={currentFault.id === 'capillary_frost_trip' && powerOn ? '#ef4444' : '#fbbf24'}
                  strokeWidth="1.8"
                />
                <rect
                  x="560"
                  y="192"
                  width="16"
                  height="12"
                  rx="2"
                  fill={currentFault.id === 'capillary_frost_trip' && powerOn ? '#dc2626' : '#ea580c'}
                  stroke="#fde68a"
                  strokeWidth="1"
                />

                {heatingPumpOn && heatingValvePct > 0 && (
                  <polyline
                    points="452,338 534,338 534,282"
                    fill="none"
                    stroke="#fde047"
                    strokeWidth="2.5"
                    strokeDasharray="6 8"
                  >
                    <animate attributeName="stroke-dashoffset" from="28" to="0" dur="0.7s" repeatCount="indefinite" />
                  </polyline>
                )}

                <g transform="translate(534, 320)">
                  <circle
                    cx="0"
                    cy="0"
                    r="11"
                    fill={
                      currentFault.id === 'missing_agnd_valve' && powerOn
                        ? '#dc262699'
                        : heatingValvePct > 0
                        ? '#f59e0b44'
                        : '#0f172a88'
                    }
                    stroke={heatingValvePct > 0 ? '#fbbf24' : '#94a3b8'}
                    strokeWidth="2"
                  />
                  <rect x="-20" y="13" width="40" height="14" rx="3" fill="#0f172a" stroke="#f59e0b" />
                  <text x="0" y="23" fill="#fde68a" fontSize="8.5" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
                    {heatingValvePct}%
                  </text>
                </g>

                <g
                  transform="translate(474, 326)"
                  className="cursor-pointer"
                  onClick={() =>
                    setOverrides((p) => ({ ...p, do4Pump: p.do4Pump === false ? 'AUTO' : false }))
                  }
                >
                  <circle
                    cx="0"
                    cy="0"
                    r="12"
                    fill={
                      currentFault.id === 'frost_pump_off' && powerOn
                        ? '#991b1b'
                        : overrides.do4Pump === false
                        ? '#b45309'
                        : heatingPumpOn
                        ? '#0284c7'
                        : '#334155'
                    }
                    stroke="#e2e8f0"
                    strokeWidth="1.8"
                  />
                  <g stroke="#ffffff" strokeWidth="2">
                    <line x1="-6" y1="0" x2="6" y2="0" />
                    <line x1="0" y1="-6" x2="0" y2="6" />
                    {heatingPumpOn && (
                      <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="0.6s" repeatCount="indefinite" />
                    )}
                  </g>
                </g>
              </g>
            )}

            {/* === COOLING SECTION === */}
            {variant === 'cooling-co2' && (
              <g>
                <g transform="translate(642, 220)">
                  <rect
                    x="0"
                    y="0"
                    width="30"
                    height="62"
                    rx="3"
                    fill={coolingValvePct > 10 && coolingPumpOn ? '#0c4a6e' : '#0f172a'}
                    stroke="#38bdf8"
                    strokeWidth="2"
                  />
                  <polyline
                    points="6,8 24,14 6,22 24,30 6,38 24,46 6,54"
                    fill="none"
                    stroke={coolingValvePct > 10 ? '#22d3ee' : '#64748b'}
                    strokeWidth="2.2"
                  />
                </g>
                <polyline points="650,282 650,336 720,336" fill="none" stroke="#0284c7" strokeWidth="4.5" />
                <polyline points="664,282 664,312 720,312" fill="none" stroke="#0ea5e9" strokeWidth="4" />

                {coolingPumpOn && coolingValvePct > 0 && (
                  <polyline
                    points="720,336 650,336 650,282"
                    fill="none"
                    stroke="#67e8f9"
                    strokeWidth="2.5"
                    strokeDasharray="6 8"
                  >
                    <animate attributeName="stroke-dashoffset" from="28" to="0" dur="0.7s" repeatCount="indefinite" />
                  </polyline>
                )}

                <g transform="translate(650, 320)">
                  <circle
                    cx="0"
                    cy="0"
                    r="10"
                    fill={coolingValvePct > 0 ? '#0ea5e955' : '#0f172a'}
                    stroke="#38bdf8"
                    strokeWidth="1.8"
                  />
                  <rect x="-18" y="13" width="36" height="14" rx="3" fill="#0f172a" stroke="#38bdf8" />
                  <text x="0" y="23" fill="#bae6fd" fontSize="8.5" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
                    {coolingValvePct}%
                  </text>
                </g>

                <g
                  transform="translate(702, 324)"
                  className="cursor-pointer"
                  onClick={() =>
                    setOverrides((p) => ({ ...p, do6CoolPump: p.do6CoolPump === false ? 'AUTO' : false }))
                  }
                >
                  <circle cx="0" cy="0" r="11" fill={coolingPumpOn ? '#06b6d4' : '#334155'} stroke="#e2e8f0" strokeWidth="1.5" />
                  <g stroke="#ffffff" strokeWidth="2">
                    <line x1="-5" y1="0" x2="5" y2="0" />
                    <line x1="0" y1="-5" x2="0" y2="5" />
                    {coolingPumpOn && (
                      <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="0.6s" repeatCount="indefinite" />
                    )}
                  </g>
                </g>
              </g>
            )}

            {/* === CENTRIFUGAL FANS (Independent speeds!) === */}
            {[
              { x: 285, y: 140, label: 'EXT', pct: extractFanPct, spinning: extractSpinning },
              { x: 808, y: 250, label: 'SUP', pct: supplyFanPct, spinning: supplySpinning },
            ].map((fan) => (
              <g key={fan.label} transform={`translate(${fan.x}, ${fan.y})`}>
                <rect x="-24" y="-24" width="48" height="48" rx="10" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
                <circle
                  cx="0"
                  cy="0"
                  r="18"
                  fill="#0f172a"
                  stroke={
                    fan.label === 'SUP' && currentFault.id === 'fan_dp_detached' && powerOn
                      ? '#ef4444'
                      : fan.spinning
                      ? '#22c55e'
                      : '#64748b'
                  }
                  strokeWidth="2"
                />
                <g stroke={fan.spinning ? '#4ade80' : '#94a3b8'} strokeWidth="2.5">
                  <line x1="-11" y1="0" x2="11" y2="0" />
                  <line x1="0" y1="-11" x2="0" y2="11" />
                  {fan.spinning && (
                    <animateTransform
                      attributeName="transform"
                      type="rotate"
                      from="0 0 0"
                      to="360 0 0"
                      dur={fan.pct >= 80 ? '0.35s' : fan.pct >= 45 ? '0.7s' : '1.3s'}
                      repeatCount="indefinite"
                    />
                  )}
                </g>
              </g>
            ))}

            {/* === DUCT-MOUNTED SENSOR PROBES === */}
            {[
              { x: 86, y: 200, probeH: 38 },
              { x: 640, y: 92, probeH: 34 },
              { x: 820, y: 92, probeH: 34 },
              { x: 940, y: 200, probeH: 42 },
            ].map((s, idx) => (
              <g key={idx}>
                <line x1={s.x} y1={s.y + 10} x2={s.x} y2={s.y + s.probeH} stroke="#cbd5e1" strokeWidth="2" />
                <rect x={s.x - 8} y={s.y - 2} width="16" height="12" rx="2" fill="#ea580c" stroke="#fed7aa" strokeWidth="1" />
              </g>
            ))}

            {/* === FLOATING HUD CALLOUT BOXES WITH MINI IN-BOX SWITCHES (ON/OFF/%/-/+ ) === */}
            {visibleCallouts.map((c) => {
              const reading = getCardReading(c.id);
              const isFault = powerOn && currentFault.badNodeId === c.id;
              const isSelected = selectedNode.id === c.id;

              const boxH = c.controlKind === 'readonly' ? 48 : 62;
              const cx = c.cardX + c.cardW / 2;
              const cy = c.cardY < 200 ? c.cardY + boxH : c.cardY;

              const borderColor = isFault
                ? '#ef4444'
                : isSelected
                ? '#22d3ee'
                : '#334155';

              const statusColor =
                reading.status === 'err'
                  ? '#f87171'
                  : reading.status === 'warn'
                  ? '#fbbf24'
                  : reading.status === 'ok'
                  ? '#34d399'
                  : '#94a3b8';

              const boxVal = getBoxValueAndMode(c.id);

              return (
                <g
                  key={c.id}
                  className="cursor-pointer"
                  onClick={() => setSelectedNodeId(c.id)}
                >
                  <line
                    x1={cx}
                    y1={cy}
                    x2={c.targetX}
                    y2={c.targetY}
                    stroke={isFault ? '#ef4444' : isSelected ? '#22d3ee' : '#64748b'}
                    strokeWidth={isSelected || isFault ? 1.8 : 1.1}
                    strokeDasharray={isSelected ? undefined : '3 3'}
                  />
                  <circle
                    cx={c.targetX}
                    cy={c.targetY}
                    r={isFault ? 6 : 4}
                    fill={isFault ? '#ef4444' : isSelected ? '#22d3ee' : '#38bdf8'}
                    stroke="#ffffff"
                    strokeWidth="1"
                  />

                  <rect
                    x={c.cardX}
                    y={c.cardY}
                    width={c.cardW}
                    height={boxH}
                    rx="6"
                    fill={isFault ? '#450a0ae6' : '#061124eb'}
                    stroke={borderColor}
                    strokeWidth={isSelected || isFault ? 2 : 1.2}
                  />
                  <text x={c.cardX + 7} y={c.cardY + 13} fill="#e2e8f0" fontSize="8.8" fontFamily="sans-serif" fontWeight="bold">
                    {c.title[lang]}
                  </text>
                  <text x={c.cardX + 7} y={c.cardY + 25} fill="#38bdf8" fontSize="8" fontFamily="monospace">
                    {c.terminal.split(' ')[0]}
                  </text>
                  <text x={c.cardX + 7} y={c.cardY + 37} fill={statusColor} fontSize="9" fontFamily="monospace" fontWeight="bold">
                    {reading.text}
                  </text>

                  {/* === MINI CLICKABLE SWITCHES INSIDE THIS BOX === */}
                  {(c.controlKind === 'percent' || c.controlKind === 'valve_pump') && (
                    <g transform={`translate(${c.cardX + 6}, ${c.cardY + 42})`}>
                      {/* [ - ] button */}
                      <g
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedNodeId(c.id);
                          adjustBoxPercent(c.id, -25);
                        }}
                      >
                        <rect x="0" y="0" width="24" height="15" rx="3" fill="#1e293b" stroke="#475569" />
                        <text x="12" y="11" fill="#e2e8f0" fontSize="10.5" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
                          -
                        </text>
                      </g>
                      {/* [ + ] button */}
                      <g
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedNodeId(c.id);
                          adjustBoxPercent(c.id, 25);
                        }}
                      >
                        <rect x="27" y="0" width="24" height="15" rx="3" fill="#1e293b" stroke="#475569" />
                        <text x="39" y="11" fill="#e2e8f0" fontSize="10.5" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
                          +
                        </text>
                      </g>
                      {/* [ ON/OFF/A ] button */}
                      <g
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedNodeId(c.id);
                          toggleBoxOnOffAuto(c.id);
                        }}
                      >
                        <rect
                          x="54"
                          y="0"
                          width={c.controlKind === 'valve_pump' ? 42 : 52}
                          height="15"
                          rx="3"
                          fill={boxVal.isManual ? '#b45309' : '#065f46'}
                          stroke={boxVal.isManual ? '#fbbf24' : '#34d399'}
                        />
                        <text
                          x={c.controlKind === 'valve_pump' ? 75 : 80}
                          y="10.5"
                          fill="#ffffff"
                          fontSize="8"
                          fontFamily="monospace"
                          fontWeight="bold"
                          textAnchor="middle"
                        >
                          {boxVal.isManual ? (boxVal.pct === 0 ? 'OFF' : 'MAN') : 'AUTO'}
                        </text>
                      </g>

                      {/* Optional Pump [P] switch inside Valve & Pump boxes */}
                      {c.controlKind === 'valve_pump' && (
                        <g
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedNodeId(c.id);
                            if (c.id === 'water_heater') {
                              setOverrides((p) => ({
                                ...p,
                                do4Pump: p.do4Pump === false ? true : p.do4Pump === true ? 'AUTO' : false,
                              }));
                            } else {
                              setOverrides((p) => ({
                                ...p,
                                do6CoolPump: p.do6CoolPump === false ? true : p.do6CoolPump === true ? 'AUTO' : false,
                              }));
                            }
                          }}
                        >
                          <rect
                            x="100"
                            y="0"
                            width="48"
                            height="15"
                            rx="3"
                            fill={
                              (c.id === 'water_heater' ? heatingPumpOn : coolingPumpOn)
                                ? '#0369a1'
                                : '#7f1d1d'
                            }
                            stroke="#7dd3fc"
                          />
                          <text x="124" y="10.5" fill="#ffffff" fontSize="8" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
                            P:{(c.id === 'water_heater' ? heatingPumpOn : coolingPumpOn) ? 'ON' : 'OFF'}
                          </text>
                        </g>
                      )}
                    </g>
                  )}

                  {c.controlKind === 'fault_toggle' && (
                    <g
                      transform={`translate(${c.cardX + 6}, ${c.cardY + 42})`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedNodeId(c.id);
                        toggleBoxFault(c.id);
                      }}
                    >
                      <rect
                        x="0"
                        y="0"
                        width={c.cardW - 12}
                        height="15"
                        rx="3"
                        fill={isFault ? '#991b1b' : '#065f46'}
                        stroke={isFault ? '#f87171' : '#34d399'}
                      />
                      <text
                        x={(c.cardW - 12) / 2}
                        y="10.5"
                        fill="#ffffff"
                        fontSize="8"
                        fontFamily="monospace"
                        fontWeight="bold"
                        textAnchor="middle"
                      >
                        {isFault ? 'RESET OK' : 'SIM. TRIP / OFF'}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
          </div>

          {/* Fine % Slider Strip for the Currently Selected HUD Box */}
          <div
            className={`rounded-xl bg-slate-950/95 border border-cyan-500/30 space-y-1.5 text-xs shrink-0 ${
              viewMode === 'fullscreen' ? 'px-3 py-2' : 'p-3'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-cyan-400" />
                <span className="font-mono font-bold text-cyan-300">[{selectedNode.terminal}]</span>
                <span className="font-bold text-slate-100">{selectedNode.title[lang]}</span>
                <span className="text-slate-400 hidden sm:inline">— {selectedNode.location[lang]}</span>
              </div>

              {(selectedNode.controlKind === 'percent' || selectedNode.controlKind === 'valve_pump') && (
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-amber-300">
                    {selectedBoxState.pct}% ({selectedBoxState.isManual ? 'MANUAL' : 'AUTO'})
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={selectedBoxState.pct}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setOverrides((prev) => {
                        if (selectedNode.id === 'intake_damper') return { ...prev, intakeDamper: val };
                        if (selectedNode.id === 'exhaust_damper') return { ...prev, exhaustDamper: val };
                        if (selectedNode.id === 'supply_fan') return { ...prev, supplyFan: val };
                        if (selectedNode.id === 'extract_fan') return { ...prev, extractFan: val };
                        if (selectedNode.id === 'rotor' || selectedNode.id === 'plate_ex') return { ...prev, recovery: val };
                        if (selectedNode.id === 'water_heater' || selectedNode.id === 'el_heater') return { ...prev, ao1Heat: val };
                        if (selectedNode.id === 'cooler') return { ...prev, ao3Cool: val };
                        return prev;
                      });
                    }}
                    className="w-32 accent-amber-400 cursor-pointer"
                  />
                  {selectedBoxState.isManual && (
                    <button
                      type="button"
                      onClick={() => {
                        setOverrides((prev) => {
                          if (selectedNode.id === 'intake_damper') return { ...prev, intakeDamper: 'AUTO' };
                          if (selectedNode.id === 'exhaust_damper') return { ...prev, exhaustDamper: 'AUTO' };
                          if (selectedNode.id === 'supply_fan') return { ...prev, supplyFan: 'AUTO' };
                          if (selectedNode.id === 'extract_fan') return { ...prev, extractFan: 'AUTO' };
                          if (selectedNode.id === 'rotor' || selectedNode.id === 'plate_ex') return { ...prev, recovery: 'AUTO' };
                          if (selectedNode.id === 'water_heater' || selectedNode.id === 'el_heater') return { ...prev, ao1Heat: 'AUTO' };
                          if (selectedNode.id === 'cooler') return { ...prev, ao3Cool: 'AUTO' };
                          return prev;
                        });
                      }}
                      className="px-2 py-0.5 rounded bg-emerald-600/30 border border-emerald-400 text-emerald-200 font-mono text-[10px] cursor-pointer"
                    >
                      AUTO
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Real-Time Physical Consequences Feed ("Kas šobrīd notiek sistēmā?") */}
            {physicalConsequences.length > 0 && (
              <div className="space-y-1 pt-1 border-t border-slate-800">
                {physicalConsequences.map((con, idx) => (
                  <div
                    key={idx}
                    className={`rounded-lg px-2.5 py-1.5 flex items-start gap-2 text-xs ${
                      con.severity === 'err'
                        ? 'bg-rose-950/60 border border-rose-500/50 text-rose-200'
                        : 'bg-amber-950/50 border border-amber-500/40 text-amber-200'
                    }`}
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{con.msg[lang]}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* EMBEDDED CONTROLLER IN FULLSCREEN MODE (INSIDE THE CANVAS) */}
        {viewMode === 'fullscreen' && showEmbeddedController && (
          <div className="w-full lg:w-[340px] shrink-0 lg:max-h-full lg:overflow-y-auto">
            {renderControllerPanel(true)}
          </div>
        )}
        </div>

        {/* SIDE-BY-SIDE CONTROLLER IN SPLIT MODE (OPCIJA NR. 1) */}
        {viewMode === 'split' && (
          <div className="xl:col-span-4">
            {renderControllerPanel(false)}
          </div>
        )}
      </div>

      {/* Bottom 6-Step Startup Sequence Strip */}
      <div className="rounded-xl border border-slate-700/80 bg-slate-900/80 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {lang === 'lv' ? 'Ieslēgšanās & Darbības Diagnostika:' : 'Startup & Operational Diagnostics:'}
          </span>
          <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
            <span className="flex items-center gap-1"><Fan className="w-3.5 h-3.5 text-emerald-400" /> Sup:{supplyFanPct}% / Ext:{extractFanPct}%</span>
            <span className="flex items-center gap-1"><Flame className="w-3.5 h-3.5 text-orange-400" /> {heatingValvePct}%</span>
            <span className="flex items-center gap-1"><Droplets className="w-3.5 h-3.5 text-sky-400" /> P:{heatingPumpOn ? 'ON' : 'OFF'}</span>
            {variant === 'cooling-co2' && (
              <span className="flex items-center gap-1"><Snowflake className="w-3.5 h-3.5 text-cyan-400" /> {coolingValvePct}%</span>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {startupSteps.map((st) => (
            <div
              key={st.id}
              className={`rounded-lg p-2.5 border text-xs flex items-center gap-2 ${
                st.status === 'ok'
                  ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                  : st.status === 'err'
                  ? 'bg-rose-950/50 border-rose-500/60 text-rose-200'
                  : st.status === 'warn'
                  ? 'bg-amber-950/40 border-amber-500/50 text-amber-200'
                  : 'bg-slate-950 border-slate-800 text-slate-500'
              }`}
            >
              {st.status === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : st.status === 'err' ? (
                <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
              ) : st.status === 'warn' ? (
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              ) : (
                <span className="w-3.5 h-3.5 rounded-full border border-slate-700 shrink-0" />
              )}
              <span className="font-medium leading-tight">{st.label[lang]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
