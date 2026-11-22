// src/modules/AhuConstructor.tsx
// Modular AHU Constructor based on the "AHU Complete Engineering Guide" layout & logic,
// with live start/run simulation, sizing/SFP/ΔP engineering calculator, and a complete
// point-to-point cable wiring schedule & diagram showing terminals on BOTH ends
// (Field Sensor/Actuator <-> Regin Corrigo Ardo 28).

import React, { useState, useMemo, useEffect } from 'react';
import {
  Wrench,
  Play,
  Square,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  AlertTriangle,
  CheckCircle2,
  Cable,
  Download,
  Printer,
  RotateCcw,
  Calculator,
  Thermometer,
  Flame,
} from 'lucide-react';
import type { Language } from '../types/training';

interface AhuConstructorProps {
  lang: Language;
}

export type SectionTypeId =
  | 'louver'
  | 'mixing_box'
  | 'pre_filter'
  | 'plate_hx'
  | 'rotary_hx'
  | 'bag_filter'
  | 'cooling_coil'
  | 'heating_coil_water'
  | 'heating_coil_elec'
  | 'humidifier'
  | 'fan_section'
  | 'silencer';

interface SectionCatalogItem {
  id: SectionTypeId;
  name: { lv: string; en: string };
  shortLabel: string;
  deck: 'both' | 'lower' | 'upper';
  typicalDpPa: number;
  dpRange: string;
  velocityRange: string;
  lengthMm: number;
  orderRank: number;
  color: string;
}

const SECTION_CATALOG: SectionCatalogItem[] = [
  {
    id: 'louver',
    name: { lv: 'Ieplūdes/Izmešanas žalūzijas (Louver)', en: 'Fresh/Exhaust Louvers & Dampers' },
    shortLabel: 'LOUVER',
    deck: 'both',
    typicalDpPa: 35,
    dpRange: '20–50 Pa',
    velocityRange: '1.5–2.5 m/s',
    lengthMm: 350,
    orderRank: 1,
    color: '#64748b',
  },
  {
    id: 'mixing_box',
    name: { lv: 'Recirkulācijas maisīšanas kamera', en: 'Mixing Box (Recirculation)' },
    shortLabel: 'MIX BOX',
    deck: 'both',
    typicalDpPa: 25,
    dpRange: '10–40 Pa',
    velocityRange: '2.0–3.0 m/s',
    lengthMm: 600,
    orderRank: 2,
    color: '#475569',
  },
  {
    id: 'pre_filter',
    name: { lv: 'Rupjais priekšfiltrs (G4)', en: 'Pre-Filter (G4)' },
    shortLabel: 'G4 FILT',
    deck: 'both',
    typicalDpPa: 60,
    dpRange: '40–80 Pa',
    velocityRange: '1.5–2.5 m/s',
    lengthMm: 500,
    orderRank: 3,
    color: '#10b981',
  },
  {
    id: 'plate_hx',
    name: { lv: 'Plākšņu rekuperators (Plate HX)', en: 'Plate Heat Exchanger' },
    shortLabel: 'PLATE HX',
    deck: 'both',
    typicalDpPa: 140,
    dpRange: '80–200 Pa',
    velocityRange: '2.0–3.0 m/s',
    lengthMm: 900,
    orderRank: 4,
    color: '#0ea5e9',
  },
  {
    id: 'rotary_hx',
    name: { lv: 'Rotācijas rekuperators (Rotary HX)', en: 'Rotary Heat Exchanger' },
    shortLabel: 'ROTOR HX',
    deck: 'both',
    typicalDpPa: 130,
    dpRange: '80–180 Pa',
    velocityRange: '2.0–3.0 m/s',
    lengthMm: 750,
    orderRank: 4,
    color: '#14b8a6',
  },
  {
    id: 'bag_filter',
    name: { lv: 'Maisveida smalkais filtrs (F7)', en: 'Bag Filter (F7)' },
    shortLabel: 'F7 BAG',
    deck: 'lower',
    typicalDpPa: 130,
    dpRange: '80–180 Pa',
    velocityRange: '1.5–2.2 m/s',
    lengthMm: 750,
    orderRank: 5,
    color: '#22c55e',
  },
  {
    id: 'cooling_coil',
    name: { lv: 'Dzesēšanas kalorifers (CHW 7/12°C)', en: 'Cooling Coil (CHW 7/12°C)' },
    shortLabel: 'COOL COIL',
    deck: 'lower',
    typicalDpPa: 85,
    dpRange: '40–120 Pa',
    velocityRange: '2.0–2.7 m/s',
    lengthMm: 450,
    orderRank: 6,
    color: '#38bdf8',
  },
  {
    id: 'heating_coil_water',
    name: { lv: 'Ūdens sildītājs (HW 60/40°C)', en: 'Water Heating Coil (HW)' },
    shortLabel: 'H2O HEAT',
    deck: 'lower',
    typicalDpPa: 40,
    dpRange: '20–60 Pa',
    velocityRange: '2.5–3.5 m/s',
    lengthMm: 400,
    orderRank: 7,
    color: '#f97316',
  },
  {
    id: 'heating_coil_elec',
    name: { lv: 'Elektriskais sildītājs (TTC/Pulser)', en: 'Electric Heater (TTC/Pulser)' },
    shortLabel: 'EL HEAT',
    deck: 'lower',
    typicalDpPa: 25,
    dpRange: '15–40 Pa',
    velocityRange: '2.5–3.5 m/s',
    lengthMm: 400,
    orderRank: 7,
    color: '#fb923c',
  },
  {
    id: 'humidifier',
    name: { lv: 'Tvaika mitrinātājs (Humidifier)', en: 'Steam Humidifier' },
    shortLabel: 'HUMID',
    deck: 'lower',
    typicalDpPa: 20,
    dpRange: '10–30 Pa',
    velocityRange: '2.0–3.0 m/s',
    lengthMm: 500,
    orderRank: 8,
    color: '#6366f1',
  },
  {
    id: 'fan_section',
    name: { lv: 'Plug-Fan ventilatoru sekcija (EC/VFD)', en: 'Plug-Fan Section (Supply & Return)' },
    shortLabel: 'PLUG FANS',
    deck: 'both',
    typicalDpPa: 0,
    dpRange: 'Fan Gain',
    velocityRange: '6.0–9.0 m/s',
    lengthMm: 1400,
    orderRank: 9,
    color: '#eab308',
  },
  {
    id: 'silencer',
    name: { lv: 'Trokšņu slāpētājs (Silencer)', en: 'Sound Attenuator (Silencer)' },
    shortLabel: 'SILENCER',
    deck: 'both',
    typicalDpPa: 55,
    dpRange: '30–80 Pa',
    velocityRange: '6.0–7.0 m/s',
    lengthMm: 900,
    orderRank: 10,
    color: '#94a3b8',
  },
];

const REFERENCE_POSTER_LAYOUT: SectionTypeId[] = [
  'louver',
  'pre_filter',
  'plate_hx',
  'bag_filter',
  'cooling_coil',
  'heating_coil_water',
  'fan_section',
  'silencer',
];

interface CableConnectionRow {
  id: string;
  sectionTag: string;
  deviceName: { lv: string; en: string };
  mountLocation: { lv: string; en: string };
  deviceTerminals: string;
  cableSpec: string;
  cores: Array<{
    colorName: string;
    colorHex: string;
    fromPin: string;
    toPin: string;
    signal: string;
  }>;
  corrigoPort: string;
  note: { lv: string; en: string };
}

export const AhuConstructor: React.FC<AhuConstructorProps> = ({ lang }) => {
  const [sections, setSections] = useState<SectionTypeId[]>(REFERENCE_POSTER_LAYOUT);
  const [airflowM3h, setAirflowM3h] = useState<number>(12000);
  const [unitWidthM, setUnitWidthM] = useState<number>(1.5);
  const [unitHeightM, setUnitHeightM] = useState<number>(1.1);
  const [espPa, setEspPa] = useState<number>(350);

  // === THERMAL & CO2 OPERATING CONDITIONS (-20°C Outdoor, +29°C SP, 400ppm) ===
  const [tempControlMode, setTempControlMode] = useState<'supply' | 'extract_cascade'>('supply');
  const [outdoorTempC, setOutdoorTempC] = useState<number>(-20);
  const [extractTempC, setExtractTempC] = useState<number>(22);
  const [extractSetpointC, setExtractSetpointC] = useState<number>(24.5);
  const [supplySetpointC, setSupplySetpointC] = useState<number>(29);
  const [minSupplyLimitC, setMinSupplyLimitC] = useState<number>(16);
  const [maxSupplyLimitC, setMaxSupplyLimitC] = useState<number>(32);
  const [co2Ppm, setCo2Ppm] = useState<number>(400);
  const [co2SetpointPpm, setCo2SetpointPpm] = useState<number>(800);
  const [dcvEnabled, setDcvEnabled] = useState<boolean>(true);
  const [hwSupplyC, setHwSupplyC] = useState<number>(60);
  const [hwReturnC, setHwReturnC] = useState<number>(40);

  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [startupStage, setStartupStage] = useState<number>(0); // 0=Off, 1=Damper PreOpen, 2=Running
  const [selectedCableId, setSelectedCableId] = useState<string>('cab-supply-pt1000');

  // === ENGINEERING CALCULATIONS (POSTER SECTIONS 3, 4, 5, 6, 7) ===
  const sectionObjects = useMemo(
    () =>
      sections
        .map((id) => SECTION_CATALOG.find((s) => s.id === id))
        .filter((s): s is SectionCatalogItem => Boolean(s)),
    [sections]
  );

  const areaM2 = +(unitWidthM * unitHeightM).toFixed(2);
  const airflowM3s = +(airflowM3h / 3600).toFixed(2);
  const faceVelocity = +(airflowM3s / Math.max(0.2, areaM2)).toFixed(2);

  const internalDpPa = useMemo(
    () => sectionObjects.reduce((sum, s) => sum + s.typicalDpPa, 0),
    [sectionObjects]
  );
  const totalFanPressurePa = internalDpPa + espPa;
  const fanEfficiency = 0.65;
  const fanPowerKw = +(
    (airflowM3h * totalFanPressurePa) /
    (3600 * fanEfficiency * 1000)
  ).toFixed(2);
  const sfp = +(fanPowerKw / Math.max(0.1, airflowM3s)).toFixed(2);
  const totalLengthMm = useMemo(
    () => sectionObjects.reduce((sum, s) => sum + s.lengthMm, 0),
    [sectionObjects]
  );

  // === THERMODYNAMIC & CO2 DCV LOGIC ACROSS HEAT EXCHANGER & HEATING COIL ===
  const effectiveSupplyTargetC = useMemo(() => {
    if (tempControlMode === 'supply') return supplySetpointC;
    // Corrigo Extract Cascade: extract error (Extract SP - AI3) shifts Supply target between Min/Max limits
    const extractError = extractSetpointC - extractTempC;
    const shifted = extractSetpointC + extractError * 2.5;
    return +Math.max(minSupplyLimitC, Math.min(maxSupplyLimitC, shifted)).toFixed(1);
  }, [tempControlMode, supplySetpointC, extractSetpointC, extractTempC, minSupplyLimitC, maxSupplyLimitC]);

  const thermalModel = useMemo(() => {
    // 1. Airflow reduction under CO2 DCV (at 400 ppm, fans modulate to 35% min fresh air)
    const minPpm = Math.max(400, co2SetpointPpm - 200);
    const maxPpm = co2SetpointPpm + 600;
    const dcvRatio = dcvEnabled
      ? Math.max(0.35, Math.min(1.0, 0.35 + ((co2Ppm - minPpm) / Math.max(100, maxPpm - minPpm)) * 0.65))
      : 1.0;
    const activeFanPct = Math.round(dcvRatio * 100);
    const activeAirflowM3h = Math.round(airflowM3h * dcvRatio);
    const activeAirflowM3s = activeAirflowM3h / 3600;

    const hasPlate = sections.includes('plate_hx');
    const hasRotor = sections.includes('rotary_hx');
    const hasWaterHeat = sections.includes('heating_coil_water');
    const hasElecHeat = sections.includes('heating_coil_elec');
    const hasAnyHeat = hasWaterHeat || hasElecHeat;
    const hasCool = sections.includes('cooling_coil');

    // 2. Heat Exchanger Stage + De-icing logic at -20 °C
    let hxEff = 0;
    let deIcingBypassActive = false;
    let afterHxTemp = outdoorTempC;
    let exhaustTemp = extractTempC;

    if (hasRotor) {
      hxEff = 0.78;
      // Rotor recovers 78% without plate condensation icing blockage
      const idealAfter = outdoorTempC + hxEff * (extractTempC - outdoorTempC);
      if (effectiveSupplyTargetC >= outdoorTempC) {
        afterHxTemp = Math.min(effectiveSupplyTargetC - 0.7, idealAfter);
      } else {
        afterHxTemp = idealAfter;
      }
      exhaustTemp = extractTempC - (afterHxTemp - outdoorTempC);
    } else if (hasPlate) {
      hxEff = 0.74;
      const idealAfter = outdoorTempC + hxEff * (extractTempC - outdoorTempC);
      const idealExhaust = extractTempC - (idealAfter - outdoorTempC);
      // Plate HX frost limit: exhaust temp cannot drop below +1.0 °C (UI4 de-icing bypass opens!)
      if (idealExhaust < 1.0 && effectiveSupplyTargetC > outdoorTempC) {
        deIcingBypassActive = true;
        exhaustTemp = 1.0;
        const maxSafeHeatDrop = extractTempC - 1.0; // max 21 K on exhaust side
        afterHxTemp = outdoorTempC + maxSafeHeatDrop;
        // Effective recovery % when bypass is open
        hxEff = Math.max(0, (afterHxTemp - outdoorTempC) / Math.max(1, extractTempC - outdoorTempC));
      } else {
        afterHxTemp = Math.min(effectiveSupplyTargetC - 0.7, idealAfter);
        exhaustTemp = extractTempC - (afterHxTemp - outdoorTempC);
      }
    }

    afterHxTemp = +afterHxTemp.toFixed(1);
    exhaustTemp = +exhaustTemp.toFixed(1);

    // 3. Cooling Coil stage (if summer excess)
    let afterCoolTemp = afterHxTemp;
    let coolingKw = 0;
    if (hasCool && afterHxTemp > effectiveSupplyTargetC - 0.7) {
      afterCoolTemp = +(effectiveSupplyTargetC - 0.7).toFixed(1);
      coolingKw = +(1.204 * 1.005 * activeAirflowM3s * (afterHxTemp - afterCoolTemp)).toFixed(1);
    }

    // 4. Fan motor temperature rise (~0.7 °C across plug fan)
    const fanTempGain = sections.includes('fan_section') ? 0.7 : 0;

    // 5. Heating Coil stage (to reach Supply Target!)
    const targetBeforeFan = effectiveSupplyTargetC - fanTempGain;
    let afterHeatTemp = afterCoolTemp;
    let heatingDeltaT = 0;
    let heatingKw = 0;
    let heatingValvePct = 0;
    let waterFlowLs = 0;
    let waterWarning: { lv: string; en: string } | null = null;

    if (hasAnyHeat && afterCoolTemp < targetBeforeFan) {
      heatingDeltaT = +(targetBeforeFan - afterCoolTemp).toFixed(1);
      // Max water coil lift check (with 60/40 °C HW, air can practically heat up to ~48 °C; check approach)
      const maxCoilAirTemp = hasWaterHeat ? hwSupplyC - 10 : 55;
      afterHeatTemp = +Math.min(maxCoilAirTemp, targetBeforeFan).toFixed(1);
      const actualDeltaT = Math.max(0, afterHeatTemp - afterCoolTemp);
      heatingKw = +(1.204 * 1.005 * activeAirflowM3s * actualDeltaT).toFixed(1);
      // Valve % proportional to kW load (reference max coil capacity scaled to design 100% flow @ 30K lift)
      const designMaxKw = 1.204 * 1.005 * (airflowM3h / 3600) * 32;
      heatingValvePct = Math.min(100, Math.max(5, Math.round((heatingKw / Math.max(1, designMaxKw)) * 100)));

      if (hasWaterHeat) {
        const waterDt = Math.max(5, hwSupplyC - hwReturnC);
        waterFlowLs = +(heatingKw / (4.186 * waterDt)).toFixed(2);
        if (targetBeforeFan > maxCoilAirTemp) {
          waterWarning = {
            lv: `Ar ${hwSupplyC}/${hwReturnC}°C ūdeni nepietiek temperatūras rezerves +${effectiveSupplyTargetC}°C sasniegšanai — palielini turpgaitu uz 70/50°C vai 80/60°C!`,
            en: `${hwSupplyC}/${hwReturnC}°C water lacks temperature head for +${effectiveSupplyTargetC}°C — raise HW supply to 70/50°C or 80/60°C!`,
          };
        } else if (!hasPlate && !hasRotor && outdoorTempC <= -15) {
          waterWarning = {
            lv: `Bez rekuperatora pie ${outdoorTempC}°C sildītājam jāceļ par ${actualDeltaT.toFixed(1)} K (${heatingKw} kW)! Pievieno rekuperatoru, lai ietaupītu >55% siltuma!`,
            en: `Without heat recovery at ${outdoorTempC}°C, coil needs ${actualDeltaT.toFixed(1)} K lift (${heatingKw} kW)! Add HX to save >55% energy!`,
          };
        }
      }
    }

    const finalSupplyTemp = +(afterHeatTemp + fanTempGain).toFixed(1);
    const fullFlowHeatingKw = +(
      1.204 *
      1.005 *
      (airflowM3h / 3600) *
      Math.max(0, afterHeatTemp - afterCoolTemp)
    ).toFixed(1);

    // Compute per-section exit temperature for SVG overlay
    const stageTemps: Array<{ label: string; temp: number }> = [];
    let runningT = outdoorTempC;
    sectionObjects.forEach((sec) => {
      if (sec.id === 'plate_hx' || sec.id === 'rotary_hx') runningT = afterHxTemp;
      else if (sec.id === 'cooling_coil') runningT = afterCoolTemp;
      else if (sec.id === 'heating_coil_water' || sec.id === 'heating_coil_elec') runningT = afterHeatTemp;
      else if (sec.id === 'fan_section') runningT = finalSupplyTemp;
      stageTemps.push({ label: sec.shortLabel, temp: runningT });
    });

    return {
      activeFanPct,
      activeAirflowM3h,
      hxEffPct: Math.round(hxEff * 100),
      deIcingBypassActive,
      afterHxTemp,
      exhaustTemp,
      afterCoolTemp,
      afterHeatTemp,
      finalSupplyTemp,
      coolingKw,
      heatingDeltaT,
      heatingKw,
      fullFlowHeatingKw,
      heatingValvePct,
      waterFlowLs,
      waterWarning,
      stageTemps,
      hasAnyHeat,
    };
  }, [
    sections,
    sectionObjects,
    airflowM3h,
    outdoorTempC,
    extractTempC,
    effectiveSupplyTargetC,
    co2Ppm,
    co2SetpointPpm,
    dcvEnabled,
    hwSupplyC,
    hwReturnC,
  ]);

  // === DESIGN LOGIC & ORDER VALIDATION ===
  const designIssues = useMemo(() => {
    const issues: Array<{ severity: 'error' | 'warning'; text: { lv: string; en: string } }> = [];

    if (!sections.includes('fan_section')) {
      issues.push({
        severity: 'error',
        text: {
          lv: 'Trūkst ventilatoru sekcijas (Plug Fans) — iekārta nevar pārvietot gaisu!',
          en: 'Missing Fan Section (Plug Fans) — unit cannot move air!',
        },
      });
    }
    if (!sections.includes('louver')) {
      issues.push({
        severity: 'warning',
        text: {
          lv: 'Nav ieplūdes/izmešanas žalūziju (Louver) — ziemā siltummainis atdzisīs dīkstāvē.',
          en: 'No Intake/Exhaust Louvers — coil will freeze during standby.',
        },
      });
    }
    const filterIdx = sections.findIndex((s) => s === 'pre_filter' || s === 'bag_filter');
    const firstCoilOrHxIdx = sections.findIndex(
      (s) =>
        s === 'plate_hx' ||
        s === 'rotary_hx' ||
        s === 'cooling_coil' ||
        s === 'heating_coil_water' ||
        s === 'heating_coil_elec'
    );
    if (firstCoilOrHxIdx !== -1 && (filterIdx === -1 || filterIdx > firstCoilOrHxIdx)) {
      issues.push({
        severity: 'error',
        text: {
          lv: 'Kļūda secībā: Filtram OBLIGĀTI jāatrodas PIRMS rekuperatora un kaloriferiem, pretējā gadījumā putekļi aizsprosto lameles!',
          en: 'Layout Error: Filter MUST be placed BEFORE Heat Exchanger and Coils, otherwise dust clogs the fins!',
        },
      });
    }
    const coolIdx = sections.indexOf('cooling_coil');
    const heatIdx = Math.max(
      sections.indexOf('heating_coil_water'),
      sections.indexOf('heating_coil_elec')
    );
    if (coolIdx !== -1 && heatIdx !== -1 && heatIdx < coolIdx) {
      issues.push({
        severity: 'warning',
        text: {
          lv: 'Ieteikums (pēc parauga shēmas): Dzesētāju parasti liek pirms sildītāja, lai varētu sausināt un uzsildīt gaisu.',
          en: 'Design Tip: Cooling coil is normally placed before heating coil for dehumidification + reheat.',
        },
      });
    }
    if (sections.includes('cooling_coil') && faceVelocity > 2.8) {
      issues.push({
        severity: 'warning',
        text: {
          lv: `Ātrums ${faceVelocity} m/s > 2.8 m/s! Pēc inženieru vadlīnijām virs 2.8 m/s no dzesēšanas kalorifera tiks aiznesti kondensāta pilieni (carryover risk)!`,
          en: `Face velocity ${faceVelocity} m/s > 2.8 m/s! Moisture carryover risk across cooling coil!`,
        },
      });
    }
    return issues;
  }, [sections, faceVelocity]);

  const hasBlockingDesignError = designIssues.some((i) => i.severity === 'error');

  // === STARTUP SEQUENCE TIMER ===
  useEffect(() => {
    if (!isRunning) {
      setStartupStage(0);
      return;
    }
    setStartupStage(1); // Pre-open louvers
    const t = window.setTimeout(() => {
      setStartupStage(2); // Full run
    }, 2000);
    return () => window.clearTimeout(t);
  }, [isRunning]);

  const handleToggleStart = () => {
    if (hasBlockingDesignError && !isRunning) return;
    setIsRunning((v) => !v);
  };

  // === DYNAMIC CABLE SCHEDULE FROM ASSEMBLED SECTIONS (BOTH ENDS SPECIFIED!) ===
  const cableSchedule: CableConnectionRow[] = useMemo(() => {
    const rows: CableConnectionRow[] = [
      {
        id: 'cab-supply-pt1000',
        sectionTag: 'SUPPLY DUCT',
        deviceName: { lv: 'Pieplūdes gaisa sensors PT1000', en: 'Supply Air Temp PT1000' },
        mountLocation: { lv: 'Pieplūdes kanāla izejā aiz ventilatora', en: 'Supply discharge duct downstream of fan' },
        deviceTerminals: 'Sensora spailes [1] & [2]',
        cableSpec: '2×0.75 mm² ekranēts (LiYCY)',
        cores: [
          { colorName: 'Brūns (BN)', colorHex: '#b45309', fromPin: 'Pin 1 (PT1000)', toPin: '10: AI1', signal: 'PT1000 Sig' },
          { colorName: 'Zils (BU)', colorHex: '#3b82f6', fromPin: 'Pin 2 (PT1000)', toPin: '12: AGnd', signal: 'PT1000 Ref' },
        ],
        corrigoPort: '10 (AI1) & 12 (AGnd)',
        note: { lv: 'Ekrānu iezemēt tikai kontroliera pusē.', en: 'Ground cable shield at controller end only.' },
      },
      {
        id: 'cab-outdoor-pt1000',
        sectionTag: 'INTAKE',
        deviceName: { lv: 'Āra gaisa sensors PT1000', en: 'Outdoor Air Temp PT1000' },
        mountLocation: { lv: 'Āra gaisa ieplūdē pirms žalūzijām', en: 'Fresh air intake before louver' },
        deviceTerminals: 'Sensora spailes [1] & [2]',
        cableSpec: '2×0.75 mm² ekranēts',
        cores: [
          { colorName: 'Brūns (BN)', colorHex: '#b45309', fromPin: 'Pin 1 (PT1000)', toPin: '11: AI2', signal: 'PT1000 Sig' },
          { colorName: 'Zils (BU)', colorHex: '#3b82f6', fromPin: 'Pin 2 (PT1000)', toPin: '12: AGnd', signal: 'PT1000 Ref' },
        ],
        corrigoPort: '11 (AI2) & 12 (AGnd)',
        note: { lv: 'Montēt ēnā prom no saules stariem.', en: 'Mount away from direct sunlight.' },
      },
      {
        id: 'cab-extract-pt1000',
        sectionTag: 'RETURN DUCT',
        deviceName: { lv: 'Nosūces gaisa sensors PT1000', en: 'Return / Extract Temp PT1000' },
        mountLocation: { lv: 'Nosūces ieejā pirms rekuperatora', en: 'Return air duct before heat exchanger' },
        deviceTerminals: 'Sensora spailes [1] & [2]',
        cableSpec: '2×0.75 mm² ekranēts',
        cores: [
          { colorName: 'Brūns (BN)', colorHex: '#b45309', fromPin: 'Pin 1 (PT1000)', toPin: '13: AI3', signal: 'PT1000 Sig' },
          { colorName: 'Zils (BU)', colorHex: '#3b82f6', fromPin: 'Pin 2 (PT1000)', toPin: '15: AGnd', signal: 'PT1000 Ref' },
        ],
        corrigoPort: '13 (AI3) & 15 (AGnd)',
        note: { lv: 'Vajadzīgs kaskādei un rekuperācijas kontrolei.', en: 'Used for cascade and heat recovery logic.' },
      },
      {
        id: 'cab-fire-nc',
        sectionTag: 'SAFETY',
        deviceName: { lv: 'Ugunsdrošības signalizācijas relejs (NC)', en: 'Fire Alarm / Smoke Detector (NC)' },
        mountLocation: { lv: 'Dūmu detektors / ugunsgrēka sadale', en: 'Duct smoke detector / fire panel' },
        deviceTerminals: 'Releja kontakti [COM] & [NC]',
        cableSpec: '2×0.75 mm² ugunsdrošs',
        cores: [
          { colorName: 'Sarkans (RD)', colorHex: '#ef4444', fromPin: 'COM (Dry)', toPin: '24: +C (+24V)', signal: '+24V DC Loop' },
          { colorName: 'Balts (WH)', colorHex: '#e2e8f0', fromPin: 'NC (Fail-Safe)', toPin: '20: DI1', signal: 'Fire NC In' },
        ],
        corrigoPort: '24 (+C) & 20 (DI1)',
        note: { lv: 'OBLIGĀTI NC kontakts! Pārrāvums aptur AHU.', en: 'MUST be NC dry contact!' },
      },
    ];

    if (sections.includes('louver')) {
      rows.push({
        id: 'cab-damper',
        sectionTag: 'LOUVER',
        deviceName: { lv: 'Ieplūdes & Izmešanas žalūziju pievadi (24V)', en: 'Fresh & Exhaust Damper Actuators (24V)' },
        mountLocation: { lv: 'Uz ieplūdes un izmešanas žalūziju asīm', en: 'Mounted on intake & exhaust damper shafts' },
        deviceTerminals: 'Pievads: [1: G0/BU] & [2: G 24V/BN]',
        cableSpec: '2×1.0 mm² (paralēli abiem pievadiem)',
        cores: [
          { colorName: 'Brūns (BN)', colorHex: '#b45309', fromPin: 'Pin 2 (24V Open)', toPin: '53: DO3', signal: '24V DO Cmd' },
          { colorName: 'Zils (BU)', colorHex: '#3b82f6', fromPin: 'Pin 1 (0V Com)', toPin: '2: G0', signal: '0V Common' },
        ],
        corrigoPort: '53 (DO3) & 2 (G0) + G→GDO',
        note: { lv: 'Atsperatgriezes pievadi; atveras 30s pirms ventilatoriem.', en: 'Spring-return actuators; open before fans start.' },
      });
    }

    if (sections.includes('mixing_box')) {
      rows.push({
        id: 'cab-mixing',
        sectionTag: 'MIX BOX',
        deviceName: { lv: 'Maisīšanas kameras pievads (0–10V)', en: 'Mixing Box Damper Actuator (0–10V)' },
        mountLocation: { lv: 'Uz recirkulācijas žalūzijas ass', en: 'Mixing box damper shaft' },
        deviceTerminals: 'Pievads: [1:⊥], [2:~24V], [3:Y 0-10V]',
        cableSpec: '3×0.75 mm²',
        cores: [
          { colorName: 'Sarkans (RD)', colorHex: '#ef4444', fromPin: '2: ~24V', toPin: '1: G', signal: '24V AC' },
          { colorName: 'Zils (BU)', colorHex: '#3b82f6', fromPin: '1: ⊥ (0V)', toPin: '2: G0 / 45: AGnd', signal: 'Common 0V' },
          { colorName: 'Zaļš (GN)', colorHex: '#22c55e', fromPin: '3: Y (0-10V)', toPin: '42: AO3 / UI', signal: '0–10V Sig' },
        ],
        corrigoPort: '1 (G), 2 (G0), AO',
        note: { lv: 'Kopīga 0V atsauce ar AGnd obligāta.', en: 'Common 0V reference required.' },
      });
    }

    if (sections.includes('pre_filter') || sections.includes('bag_filter')) {
      rows.push({
        id: 'cab-filter-dp',
        sectionTag: 'FILTERS',
        deviceName: { lv: 'Filtra piesārņojuma ΔP presostats', en: 'Filter Differential Pressure Switch (ΔP)' },
        mountLocation: { lv: 'Uz filtra sekcijas ārsienas (pirms/pēc filtra)', en: 'Filter section wall (+ before / - after filter)' },
        deviceTerminals: 'Presostata kontakti: [3: COM] & [1: NO]',
        cableSpec: '2×0.75 mm²',
        cores: [
          { colorName: 'Brūns (BN)', colorHex: '#b45309', fromPin: '3 (COM)', toPin: '29: +C (+24V)', signal: '+24V Common' },
          { colorName: 'Melns (BK)', colorHex: '#94a3b8', fromPin: '1 (NO Trip)', toPin: '25: DI5', signal: 'Filter Guard' },
        ],
        corrigoPort: '29 (+C) & 25 (DI5)',
        note: { lv: 'G4: iestata ~150 Pa, F7: ~250 Pa.', en: 'G4 threshold ~150 Pa, F7 ~250 Pa.' },
      });
    }

    if (sections.includes('plate_hx')) {
      rows.push({
        id: 'cab-plate-hx',
        sectionTag: 'PLATE HX',
        deviceName: { lv: 'Plākšņu rekuperatora Bypass + Izplūdes PT1000', en: 'Plate HX Bypass Actuator + Exhaust PT1000' },
        mountLocation: { lv: 'Bypass vārsts pie siltummaiņa; PT1000 izplūdes kanālā', en: 'Bypass damper on HX; PT1000 in exhaust duct' },
        deviceTerminals: 'Pievads [1:⊥, 2:24V, 3:Y] + PT1000 [1, 2]',
        cableSpec: '3×0.75 mm² (pievads) + 2×0.75 mm² (PT1000)',
        cores: [
          { colorName: 'Sarkans (RD)', colorHex: '#ef4444', fromPin: 'Pievads 2: 24V', toPin: '1: G', signal: '24V AC Supply' },
          { colorName: 'Zils (BU)', colorHex: '#3b82f6', fromPin: 'Pievads 1: ⊥', toPin: '45: AGnd / 2: G0', signal: '0V / AGnd' },
          { colorName: 'Dzeltens (YE)', colorHex: '#eab308', fromPin: 'Pievads 3: Y', toPin: '41: AO2', signal: '0–10V Bypass' },
          { colorName: 'Oranžs (OG)', colorHex: '#f97316', fromPin: 'Exh PT1000 [1/2]', toPin: '34: UI4 & 35: AGnd', signal: 'De-ice PT1000' },
        ],
        corrigoPort: '41 (AO2), 45 (AGnd), 34 (UI4)',
        note: { lv: 'Izplūdes PT1000 novērš plākšņu aizsalšanu.', en: 'Exhaust PT1000 triggers plate de-icing.' },
      });
    }

    if (sections.includes('rotary_hx')) {
      rows.push({
        id: 'cab-rotor-hx',
        sectionTag: 'ROTARY HX',
        deviceName: { lv: 'Rotora VFD vadība + Griešanās devējs', en: 'Rotary Wheel VFD + Rotation Sensor' },
        mountLocation: { lv: 'Rotora kasetes piedziņa & magnētiskais sensors pie rotora', en: 'Rotor drive VFD & proximity pickup at wheel rim' },
        deviceTerminals: 'VFD [Run/GND/0-10V] + Pickup [BN/BK]',
        cableSpec: '4×0.75 mm² + 2×0.75 mm²',
        cores: [
          { colorName: 'Zaļš (GN)', colorHex: '#22c55e', fromPin: 'VFD AI1 (0-10V)', toPin: '41: AO2', signal: '0–10V Speed' },
          { colorName: 'Zils (BU)', colorHex: '#3b82f6', fromPin: 'VFD GND', toPin: '45: AGnd', signal: 'Analog Ref' },
          { colorName: 'Violets (VT)', colorHex: '#a855f7', fromPin: 'VFD DI1 (Enable)', toPin: '55: DO5', signal: '24V Start' },
          { colorName: 'Melns (BK)', colorHex: '#94a3b8', fromPin: 'Rotation Pickup', toPin: '26: DI6 & 29: +C', signal: 'Belt Pulse' },
        ],
        corrigoPort: '41 (AO2), 45 (AGnd), 55 (DO5), 26 (DI6)',
        note: { lv: 'DI6 kontrolē siksnas veselumu.', en: 'DI6 monitors rotor belt integrity.' },
      });
    }

    if (sections.includes('cooling_coil')) {
      rows.push({
        id: 'cab-cooling',
        sectionTag: 'COOL COIL',
        deviceName: { lv: 'Dzesēšanas vārsts (0–10V) + CHW Sūknis', en: 'Cooling Valve (0–10V) + CHW Pump Relay' },
        mountLocation: { lv: 'Uz CHW 3-gaitas vārsta un sūkņa sadales', en: 'On CHW 3-way valve & pump starter' },
        deviceTerminals: 'Vārsts [1:⊥, 2:24V, 3:Y] + Relejs [A1, A2]',
        cableSpec: '3×0.75 mm² (vārsts) + 2×0.75 mm² (relejs)',
        cores: [
          { colorName: 'Sarkans (RD)', colorHex: '#ef4444', fromPin: 'Vārsts 2: 24V', toPin: '1: G', signal: '24V AC Supply' },
          { colorName: 'Zils (BU)', colorHex: '#3b82f6', fromPin: 'Vārsts 1: ⊥', toPin: '45: AGnd / 2: G0', signal: '0V Ref' },
          { colorName: 'Ciāns (CY)', colorHex: '#06b6d4', fromPin: 'Vārsts 3: Y', toPin: '42: AO3', signal: '0–10V Cool' },
          { colorName: 'Violets (VT)', colorHex: '#a855f7', fromPin: 'Relejs A1 / A2', toPin: '56: DO6 & 2: G0', signal: '24V Pump Relay' },
        ],
        corrigoPort: '42 (AO3), 45 (AGnd), 56 (DO6)',
        note: { lv: '230V sūkni komutē tikai caur 24V starpreleju!', en: '230V pump switched strictly via 24V relay!' },
      });
    }

    if (sections.includes('heating_coil_water')) {
      rows.push({
        id: 'cab-water-heat',
        sectionTag: 'H2O HEAT',
        deviceName: { lv: '3-gaitas vārsts + Sūknis + Pretaizsalšana (AI4 & DI2)', en: '3-Way Valve + Pump + Frost Sensors (AI4 & DI2)' },
        mountLocation: { lv: 'Maisīšanas mezgls pie kalorifera + atgaitas caurule + kapilārs aiz kalorifera', en: 'Mixing loop below coil + return pipe + coil face' },
        deviceTerminals: 'Vārsts [1,2,3], Relejs [A1,A2], AI4 [1,2], DI2 [COM,NC]',
        cableSpec: '3×0.75 + 2×0.75 + 2×0.75 + 2×0.75 mm²',
        cores: [
          { colorName: 'Oranžs (OG)', colorHex: '#f97316', fromPin: 'Vārsts 3: Y (0-10V)', toPin: '40: AO1', signal: '0–10V Heat' },
          { colorName: 'Zils (BU)', colorHex: '#3b82f6', fromPin: 'Vārsts 1: ⊥ (0V)', toPin: '45: AGnd / 2: G0', signal: 'AGnd Ref' },
          { colorName: 'Violets (VT)', colorHex: '#a855f7', fromPin: 'Sūkņa Relejs A1/A2', toPin: '54: DO4 & 2: G0', signal: '24V Pump Cmd' },
          { colorName: 'Rozā (PK)', colorHex: '#ec4899', fromPin: 'Atgaitas PT1000 [1/2]', toPin: '14: AI4 & 15: AGnd', signal: 'Return Water T°' },
          { colorName: 'Dzeltens (YE)', colorHex: '#eab308', fromPin: 'Kapilārais Stat [NC]', toPin: '21: DI2 & 24: +C', signal: 'Frost NC Trip' },
        ],
        corrigoPort: '40 (AO1), 54 (DO4), 14 (AI4), 21 (DI2)',
        note: { lv: 'Visi 4 mezgli strādā kopā ziemas aizsardzībai.', en: 'All 4 links interlock for winter frost protection.' },
      });
    }

    if (sections.includes('heating_coil_elec')) {
      rows.push({
        id: 'cab-elec-heat',
        sectionTag: 'EL HEAT',
        deviceName: { lv: 'TTC/Pulser vadība (0–10V) + Klixon pārkaršana (NC)', en: 'TTC/Pulser Control (0–10V) + Overheat Klixon (NC)' },
        mountLocation: { lv: 'Triaka regulators skapī; Klixon uz sildītāja korpusa', en: 'Triac controller in panel; Klixon on heater frame' },
        deviceTerminals: 'TTC [In+ / In-], Klixon [COM / NC]',
        cableSpec: '2×0.75 mm² + 2×0.75 mm²',
        cores: [
          { colorName: 'Oranžs (OG)', colorHex: '#f97316', fromPin: 'TTC Signal + (0-10V)', toPin: '40: AO1', signal: '0–10V Power' },
          { colorName: 'Zils (BU)', colorHex: '#3b82f6', fromPin: 'TTC Signal - (GND)', toPin: '45: AGnd', signal: 'Analog Ground' },
          { colorName: 'Sarkans (RD)', colorHex: '#ef4444', fromPin: 'Klixon NC (120°C)', toPin: '21: DI2 & 24: +C', signal: 'Overheat NC' },
        ],
        corrigoPort: '40 (AO1), 45 (AGnd), 21 (DI2)',
        note: { lv: 'Nepieciešams 3–5 min ventilatoru dzesēšanas izskrējiens!', en: 'Requires 3–5 min fan cool-down run-on!' },
      });
    }

    if (sections.includes('humidifier')) {
      rows.push({
        id: 'cab-humid',
        sectionTag: 'HUMID',
        deviceName: { lv: 'Mitruma devējs RH (0–10V) + Tvaika pieprasījums', en: 'Duct RH Transmitter (0–10V) + Steam Demand' },
        mountLocation: { lv: 'Kanāla RH sensors aiz mitrinātāja (min. 2 m)', en: 'Duct RH sensor downstream of humidifier' },
        deviceTerminals: 'RH [G, G0, OUT] + Mitrinātājs [0-10V, GND]',
        cableSpec: '3×0.75 mm² + 2×0.75 mm²',
        cores: [
          { colorName: 'Sarkans (RD)', colorHex: '#ef4444', fromPin: 'RH Sensor +24V', toPin: '1: G', signal: '24V Supply' },
          { colorName: 'Zils (BU)', colorHex: '#3b82f6', fromPin: 'RH Sensor GND', toPin: '35: AGnd / 2: G0', signal: 'Common 0V' },
          { colorName: 'Zaļš (GN)', colorHex: '#22c55e', fromPin: 'RH OUT (0–10V)', toPin: '33: UI3', signal: '0–10V RH%' },
        ],
        corrigoPort: '33 (UI3), 35 (AGnd), AO',
        note: { lv: 'Nepieciešams plūsmas bloķējums, lai nesamitrinātu stāvošu kanālu.', en: 'Interlock with airflow to prevent duct condensation.' },
      });
    }

    if (sections.includes('fan_section')) {
      rows.push({
        id: 'cab-plug-fans',
        sectionTag: 'PLUG FANS',
        deviceName: { lv: 'Pieplūdes & Nosūces EC Ventilatori + Plūsmas ΔP', en: 'Supply & Extract EC Fans / VFDs + Airflow ΔP' },
        mountLocation: { lv: 'Ventilatoru sekcija (EC spaiļu kārba + ΔP presostati)', en: 'Fan bulkhead (EC terminal box + ΔP switches)' },
        deviceTerminals: 'EC [Ain 0-10V, GND, En/Run] + ΔP [COM, NO]',
        cableSpec: '2×(4×0.75 mm² ekr.) + 2×(2×0.75 mm²)',
        cores: [
          { colorName: 'Zaļš (GN)', colorHex: '#22c55e', fromPin: 'Sup EC Ain (0-10V)', toPin: '43: AO4', signal: 'Sup Speed 0-10V' },
          { colorName: 'Ciāns (CY)', colorHex: '#06b6d4', fromPin: 'Ext EC Ain (0-10V)', toPin: '44: AO5', signal: 'Ext Speed 0-10V' },
          { colorName: 'Zils (BU)', colorHex: '#3b82f6', fromPin: 'EC GND Ref', toPin: '45: AGnd', signal: 'Analog Ground' },
          { colorName: 'Violets (VT)', colorHex: '#a855f7', fromPin: 'Sup/Ext Enable', toPin: '51: DO1 / 52: DO2', signal: '24V Start Cmd' },
          { colorName: 'Dzeltens (YE)', colorHex: '#eab308', fromPin: 'Sup/Ext ΔP Switch', toPin: '22: DI3 / 23: DI4 (+C 24)', signal: 'Airflow Proof' },
        ],
        corrigoPort: '43/44 (AO4/5), 51/52 (DO1/2), 22/23 (DI3/4)',
        note: { lv: 'DI3/DI4 jānolasa plūsma 30 s laikā pēc starta.', en: 'DI3/DI4 must close within 30 s of startup.' },
      });
    }

    return rows;
  }, [sections]);

  const activeCable =
    cableSchedule.find((c) => c.id === selectedCableId) ?? cableSchedule[0];

  const moveSection = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= sections.length) return;
    const copy = [...sections];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    setSections(copy);
  };

  const addSection = (id: SectionTypeId) => {
    setSections((prev) => [...prev, id]);
  };

  const removeSection = (idx: number) => {
    setSections((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleDownloadCableSchedule = () => {
    const lines = [
      'REGIN CORRIGO ARDO 28 — POINT-TO-POINT AHU CABLE SCHEDULE',
      '==========================================================',
      `AHU Configuration: ${sections.join(' -> ')}`,
      `Design Airflow: ${airflowM3h} m3/h | Total dP: ${totalFanPressurePa} Pa | SFP: ${sfp} kW/(m3/s)`,
      '',
      ...cableSchedule.flatMap((c) => [
        `[${c.sectionTag}] ${c.deviceName[lang]}`,
        `  Location (A): ${c.mountLocation[lang]} | Device Port: ${c.deviceTerminals}`,
        `  Cable: ${c.cableSpec}  --->  Corrigo Port (B): ${c.corrigoPort}`,
        ...c.cores.map(
          (core) =>
            `     - ${core.colorName.padEnd(14)} | ${core.fromPin.padEnd(20)} ---> ${core.toPin.padEnd(18)} (${core.signal})`
        ),
        `  Note: ${c.note[lang]}`,
        '',
      ]),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ahu-corrigo-cable-schedule.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 no-print">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium mb-2">
            <Wrench className="w-3.5 h-3.5" />
            {lang === 'lv'
              ? 'AHU Konstruktors + Pilnā Kabeļu Shēma (Abos Galos)'
              : 'Modular AHU Constructor + Point-to-Point Cable Schedule'}
          </div>
          <h2 className="text-2xl font-bold text-slate-100">
            {lang === 'lv'
              ? 'Saliec AHU pēc inženieru shēmas, palaid & ģenerē kabeļu shēmu'
              : 'Assemble AHU, Validate Engineering Logic, Start & Generate Cable Diagram'}
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            {lang === 'lv'
              ? 'Pievieno/sakārto sekcijas, pārbaudi gaisa ātrumu, spiediena kritumu (ΔP) un SFP, palaid iekārtu un apskati kabeļu savienojumus abos galos (Sensorā ↔ Corrigo).'
              : 'Assemble AHU blocks, check velocity/ΔP/SFP, run startup sequence, and inspect exact terminal-to-terminal cable connections at both ends.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setSections(REFERENCE_POSTER_LAYOUT);
              setIsRunning(false);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-sky-400" />
            {lang === 'lv' ? 'Salikt pēc parauga bildes' : 'Load Poster Layout'}
          </button>

          <button
            type="button"
            disabled={hasBlockingDesignError && !isRunning}
            onClick={handleToggleStart}
            className={`inline-flex items-center gap-2 px-5 py-2 rounded-xl font-bold text-sm transition cursor-pointer border disabled:opacity-40 disabled:cursor-not-allowed ${
              isRunning
                ? 'bg-rose-600 hover:bg-rose-500 text-white border-rose-400'
                : 'bg-[#009a44] hover:bg-emerald-500 text-white border-emerald-400 shadow-lg shadow-emerald-950/60'
            }`}
          >
            {isRunning ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isRunning
              ? lang === 'lv'
                ? 'APTURĒT AHU'
                : 'STOP AHU'
              : lang === 'lv'
              ? 'PALAIST SALIKTO AHU'
              : 'START ASSEMBLED AHU'}
          </button>
        </div>
      </div>

      {/* SECTION 1: MODULAR BUILDER PALETTE + ORDERING */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 no-print">
        {/* Left: Add Sections Catalog */}
        <div className="xl:col-span-4 rounded-xl border border-slate-700/80 bg-slate-900/80 p-4 space-y-3">
          <h3 className="text-sm font-bold text-slate-100">
            {lang === 'lv' ? '1. Pievieno AHU sekcijas:' : '1. Add AHU Sections:'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-1.5 max-h-[340px] overflow-y-auto pr-1">
            {SECTION_CATALOG.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => addSection(item.id)}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-slate-600 text-left text-xs transition cursor-pointer"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="font-medium text-slate-200 truncate">{item.name[lang]}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-[10px] text-slate-400">{item.dpRange}</span>
                  <Plus className="w-3.5 h-3.5 text-emerald-400" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Assembled Sequence + Design Logic Warnings */}
        <div className="xl:col-span-8 rounded-xl border border-slate-700/80 bg-slate-900/80 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-100">
              {lang === 'lv'
                ? '2. Saliktā AHU gaisa plūsmas secība (no ieplūdes → uz pieplūdi):'
                : '2. Assembled AHU Sequence (Intake → Supply):'}
            </h3>
            <span className="text-xs font-mono text-slate-400">
              {sections.length} {lang === 'lv' ? 'sekcijas' : 'sections'} • ~{(totalLengthMm / 1000).toFixed(1)} m
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {sectionObjects.map((sec, idx) => (
              <div
                key={`${sec.id}-${idx}`}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs"
              >
                <span className="font-mono text-[10px] text-slate-500">{idx + 1}.</span>
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: sec.color }}
                />
                <span className="font-semibold text-slate-200">{sec.shortLabel}</span>
                <button
                  type="button"
                  onClick={() => moveSection(idx, -1)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                  title="Move Left"
                >
                  <ArrowUp className="w-3 h-3 -rotate-90" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(idx, 1)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                  title="Move Right"
                >
                  <ArrowDown className="w-3 h-3 -rotate-90" />
                </button>
                <button
                  type="button"
                  onClick={() => removeSection(idx)}
                  className="text-slate-500 hover:text-rose-400 cursor-pointer ml-1"
                  title="Remove"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          {/* Engineering Validation Alerts */}
          {designIssues.length === 0 ? (
            <div className="rounded-lg bg-emerald-950/40 border border-emerald-500/40 p-3 flex items-center gap-2 text-xs text-emerald-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                {lang === 'lv'
                  ? 'Inženiertehniskā loģika 100% korekta: secība (Žalūzijas → Filtri → Rekuperators → Kaloriferi → Ventilatori → Slāpētājs) atbilst paraugam!'
                  : 'Engineering logic 100% valid: section order matches the AHU Engineering Guide!'}
              </span>
            </div>
          ) : (
            <div className="space-y-1.5">
              {designIssues.map((iss, idx) => (
                <div
                  key={idx}
                  className={`rounded-lg p-2.5 border flex items-start gap-2 text-xs ${
                    iss.severity === 'error'
                      ? 'bg-rose-950/50 border-rose-500/60 text-rose-200'
                      : 'bg-amber-950/40 border-amber-500/50 text-amber-200'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{iss.text[lang]}</span>
                </div>
              ))}
            </div>
          )}

          {/* Sizing, Velocity, ΔP & SFP Calculator (Poster Sections 3–7) */}
          <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3.5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-sky-300 uppercase tracking-wider">
              <Calculator className="w-4 h-4" />
              {lang === 'lv'
                ? 'Ātruma, ΔP & SFP aprēķins (pēc parauga formulām)'
                : 'Velocity, ΔP & SFP Engineering Calculator'}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Q (m³/h)</label>
                <input
                  type="number"
                  step={500}
                  value={airflowM3h}
                  onChange={(e) => setAirflowM3h(Math.max(500, Number(e.target.value)))}
                  className="w-full px-2.5 py-1 rounded bg-slate-900 border border-slate-700 font-mono text-slate-100"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Platums W (m)</label>
                <input
                  type="number"
                  step={0.1}
                  value={unitWidthM}
                  onChange={(e) => setUnitWidthM(Math.max(0.4, Number(e.target.value)))}
                  className="w-full px-2.5 py-1 rounded bg-slate-900 border border-slate-700 font-mono text-slate-100"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Augstums H (m)</label>
                <input
                  type="number"
                  step={0.1}
                  value={unitHeightM}
                  onChange={(e) => setUnitHeightM(Math.max(0.4, Number(e.target.value)))}
                  className="w-full px-2.5 py-1 rounded bg-slate-900 border border-slate-700 font-mono text-slate-100"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Tīkla ESP (Pa)</label>
                <input
                  type="number"
                  step={25}
                  value={espPa}
                  onChange={(e) => setEspPa(Math.max(50, Number(e.target.value)))}
                  className="w-full px-2.5 py-1 rounded bg-slate-900 border border-slate-700 font-mono text-slate-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-xs pt-1">
              <div className="rounded bg-slate-900 border border-slate-800 p-2">
                <div className="text-[10px] text-slate-400">Face Velocity (Q/A)</div>
                <div
                  className={`text-sm font-bold ${
                    faceVelocity > 2.8
                      ? 'text-rose-400'
                      : faceVelocity > 2.5
                      ? 'text-amber-300'
                      : 'text-emerald-400'
                  }`}
                >
                  {faceVelocity} m/s
                </div>
              </div>
              <div className="rounded bg-slate-900 border border-slate-800 p-2">
                <div className="text-[10px] text-slate-400">AHU ΔP + ESP</div>
                <div className="text-sm font-bold text-sky-300">
                  {internalDpPa} + {espPa} = {totalFanPressurePa} Pa
                </div>
              </div>
              <div className="rounded bg-slate-900 border border-slate-800 p-2">
                <div className="text-[10px] text-slate-400">Fan Power (η=0.65)</div>
                <div className="text-sm font-bold text-amber-300">{fanPowerKw} kW</div>
              </div>
              <div className="rounded bg-slate-900 border border-slate-800 p-2">
                <div className="text-[10px] text-slate-400">SFP (kW / m³/s)</div>
                <div
                  className={`text-sm font-bold ${
                    sfp <= 1.0
                      ? 'text-emerald-400'
                      : sfp <= 1.5
                      ? 'text-amber-300'
                      : 'text-rose-400'
                  }`}
                >
                  {sfp} ({sfp <= 1.0 ? 'Good' : sfp <= 1.5 ? 'Standard' : 'Poor'})
                </div>
              </div>
            </div>
          </div>

          {/* Thermal & CO2 Logic Panel (-20°C Outdoor, +29°C SP, 400ppm) */}
          <div className="rounded-xl bg-slate-950/80 border border-orange-500/30 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-orange-300 uppercase tracking-wider">
                <Thermometer className="w-4 h-4" />
                {lang === 'lv'
                  ? 'Siltummaiņa & Apkures Termodinamika (°C un kW pie CO₂ ppm)'
                  : 'Heat Exchanger & Heating Thermal Logic (°C & kW at CO₂ ppm)'}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {/* Temperature Control Mode Switch: Supply vs Extract Cascade */}
                <div className="flex rounded-lg overflow-hidden border border-slate-700 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setTempControlMode('supply')}
                    className={`px-2.5 py-1 cursor-pointer transition ${
                      tempControlMode === 'supply'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {lang === 'lv' ? 'Vadība: Pieplūde (AI1)' : 'Ctrl: Supply (AI1)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTempControlMode('extract_cascade')}
                    className={`px-2.5 py-1 cursor-pointer transition ${
                      tempControlMode === 'extract_cascade'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {lang === 'lv' ? 'Vadība: Nosūces T° (AI3)' : 'Ctrl: Extract T° (AI3)'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setOutdoorTempC(-20);
                    setExtractTempC(22);
                    setSupplySetpointC(29);
                    setExtractSetpointC(24.5);
                    setCo2Ppm(400);
                    setDcvEnabled(true);
                    setHwSupplyC(60);
                    setHwReturnC(40);
                  }}
                  className="px-2.5 py-1 rounded bg-orange-600/20 hover:bg-orange-600/35 text-orange-200 border border-orange-500/50 text-[11px] font-mono font-bold cursor-pointer"
                >
                  {lang === 'lv' ? 'Tests: -20°C | +29°C | 400 ppm' : 'Preset: -20°C | +29°C | 400 ppm'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">
                  {lang === 'lv' ? 'Āra T° (°C)' : 'Outdoor (°C)'}
                </label>
                <input
                  type="number"
                  value={outdoorTempC}
                  onChange={(e) => setOutdoorTempC(Number(e.target.value))}
                  className="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 font-mono text-sky-300"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">
                  {lang === 'lv' ? 'Nosūce T° (°C)' : 'Extract (°C)'}
                </label>
                <input
                  type="number"
                  value={extractTempC}
                  onChange={(e) => setExtractTempC(Number(e.target.value))}
                  className="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 font-mono text-slate-100"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">
                  {tempControlMode === 'supply'
                    ? lang === 'lv' ? 'Pieplūde SP (°C)' : 'Supply SP (°C)'
                    : lang === 'lv' ? 'Nosūces SP (°C)' : 'Extract SP (°C)'}
                </label>
                <input
                  type="number"
                  step={0.5}
                  value={tempControlMode === 'supply' ? supplySetpointC : extractSetpointC}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (tempControlMode === 'supply') setSupplySetpointC(v);
                    else setExtractSetpointC(v);
                  }}
                  className="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 font-mono text-emerald-300 font-bold"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">CO₂ (ppm)</label>
                <input
                  type="number"
                  step={50}
                  min={400}
                  max={2000}
                  value={co2Ppm}
                  onChange={(e) => setCo2Ppm(Number(e.target.value))}
                  className="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 font-mono text-cyan-300"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">
                  {lang === 'lv' ? 'Ūdens turp. (°C)' : 'HW Supply (°C)'}
                </label>
                <input
                  type="number"
                  value={hwSupplyC}
                  onChange={(e) => setHwSupplyC(Number(e.target.value))}
                  className="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 font-mono text-orange-300"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">
                  {lang === 'lv' ? 'Ūdens atg. (°C)' : 'HW Return (°C)'}
                </label>
                <input
                  type="number"
                  value={hwReturnC}
                  onChange={(e) => setHwReturnC(Number(e.target.value))}
                  className="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 font-mono text-blue-300"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={dcvEnabled}
                  onChange={(e) => setDcvEnabled(e.target.checked)}
                  className="accent-cyan-500"
                />
                <span>
                  {lang === 'lv'
                    ? `CO₂ DCV plūsmas samazināšana (pie ${co2Ppm} ppm / SP ${co2SetpointPpm} ppm → ventilatori ${thermalModel.activeFanPct}% = ${thermalModel.activeAirflowM3h} m³/h)`
                    : `CO₂ DCV Turndown (at ${co2Ppm} ppm / SP ${co2SetpointPpm} ppm → fans ${thermalModel.activeFanPct}% = ${thermalModel.activeAirflowM3h} m³/h)`}
                </span>
              </label>
              <button
                type="button"
                onClick={() => setCo2SetpointPpm((p) => (p === 800 ? 1000 : 800))}
                className="text-[11px] font-mono text-cyan-400 underline cursor-pointer"
              >
                CO₂ SP: {co2SetpointPpm} ppm
              </button>
            </div>

            {tempControlMode === 'extract_cascade' && (
              <div className="rounded-lg bg-emerald-950/35 border border-emerald-500/40 p-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="text-emerald-200">
                  <strong>{lang === 'lv' ? 'Nosūces kaskādes loģika (AI3): ' : 'Extract Cascade (AI3): '}</strong>
                  {lang === 'lv'
                    ? `Nosūce = ${extractTempC}°C pret mērķi ${extractSetpointC}°C → Corrigo dinamiski aprēķina pieplūdes mērķi = `
                    : `Extract = ${extractTempC}°C vs SP ${extractSetpointC}°C → Corrigo shifts Supply target to `}
                  <strong className="font-mono text-emerald-300">{effectiveSupplyTargetC}°C</strong>
                </div>
                <div className="flex items-center gap-2 font-mono text-[11px] text-slate-300">
                  <span>Min:</span>
                  <input
                    type="number"
                    value={minSupplyLimitC}
                    onChange={(e) => setMinSupplyLimitC(Number(e.target.value))}
                    className="w-12 px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-center"
                  />
                  <span>Max:</span>
                  <input
                    type="number"
                    value={maxSupplyLimitC}
                    onChange={(e) => setMaxSupplyLimitC(Number(e.target.value))}
                    className="w-12 px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-center"
                  />
                </div>
              </div>
            )}

            {/* Thermal Breakdown Summary Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-xs">
              <div className="rounded bg-slate-900 border border-slate-800 p-2">
                <div className="text-[10px] text-slate-400">
                  {lang === 'lv' ? 'Pēc Rekuperatora' : 'After Heat Exch.'}
                </div>
                <div className="text-sm font-bold text-cyan-300">
                  {thermalModel.afterHxTemp} °C ({thermalModel.hxEffPct}%)
                </div>
                <div className="text-[10px] text-slate-400">
                  EHA: {thermalModel.exhaustTemp}°C {thermalModel.deIcingBypassActive ? '(Bypass!)' : ''}
                </div>
              </div>
              <div className="rounded bg-slate-900 border border-slate-800 p-2">
                <div className="text-[10px] text-slate-400">
                  {lang === 'lv' ? 'Apkures ΔT & Jauda' : 'Heating ΔT & Power'}
                </div>
                <div className="text-sm font-bold text-orange-400">
                  +{thermalModel.heatingDeltaT} K • {thermalModel.heatingKw} kW
                </div>
                <div className="text-[10px] text-slate-400">
                  100% flow: {thermalModel.fullFlowHeatingKw} kW
                </div>
              </div>
              <div className="rounded bg-slate-900 border border-slate-800 p-2">
                <div className="text-[10px] text-slate-400">
                  {lang === 'lv' ? '3-gaitas Vārsts & Plūsma' : 'Valve AO1 & Water Flow'}
                </div>
                <div className="text-sm font-bold text-amber-300">
                  AO1: {thermalModel.heatingValvePct}% • {thermalModel.waterFlowLs} l/s
                </div>
                <div className="text-[10px] text-slate-400">
                  HW {hwSupplyC}/{hwReturnC}°C
                </div>
              </div>
              <div className="rounded bg-slate-900 border border-slate-800 p-2">
                <div className="text-[10px] text-slate-400">
                  {lang === 'lv' ? 'Pieplūde (AI1 +0.7° Fan)' : 'Final Supply (AI1)'}
                </div>
                <div
                  className={`text-sm font-bold ${
                    Math.abs(thermalModel.finalSupplyTemp - effectiveSupplyTargetC) <= 0.5
                      ? 'text-emerald-400'
                      : 'text-rose-400'
                  }`}
                >
                  {thermalModel.finalSupplyTemp} °C (Tgt {effectiveSupplyTargetC}°)
                </div>
                <div className="text-[10px] text-slate-400">
                  {thermalModel.hasAnyHeat ? 'AO1 Active' : 'No Heater!'}
                </div>
              </div>
            </div>

            {thermalModel.deIcingBypassActive && (
              <div className="rounded-lg bg-sky-950/50 border border-sky-500/40 p-2.5 text-xs text-sky-200 flex items-start gap-2">
                <Flame className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <span>
                  {lang === 'lv'
                    ? `Plākšņu rekuperatora pretapledošanas loģika (UI4): pie ${outdoorTempC}°C āra gaisa izplūde EHA nedrīkst nokrist zem +1.0°C, tāpēc Corrigo daļēji atver Bypass (AO2) — efektivitāte krīt uz ${thermalModel.hxEffPct}% (+${thermalModel.afterHxTemp}°C), un atlikušos +${thermalModel.heatingDeltaT} K jānodrošina kaloriferam! (Salīdzini ar Rotācijas rekuperatoru!)`
                    : `Plate HX De-Icing Logic (UI4): at ${outdoorTempC}°C outdoor, exhaust EHA is held ≥ +1.0°C via Bypass (AO2), dropping recovery to ${thermalModel.hxEffPct}% (+${thermalModel.afterHxTemp}°C) and shifting +${thermalModel.heatingDeltaT} K load to the heating coil!`}
                </span>
              </div>
            )}

            {thermalModel.waterWarning && (
              <div className="rounded-lg bg-amber-950/50 border border-amber-500/50 p-2.5 text-xs text-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{thermalModel.waterWarning[lang]}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 2: LIVE DOUBLE-DECK ASSEMBLED AHU SVG (POSTER STYLE) */}
      <div className="rounded-2xl border border-cyan-500/40 bg-[#040c1a] p-4 shadow-2xl space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-mono uppercase tracking-wider text-cyan-300 font-bold">
            {lang === 'lv'
              ? 'SALIKTĀS DOUBLE-DECK VENTIEKĀRTAS VIZUALIZĀCIJA'
              : 'ASSEMBLED DOUBLE-DECK AHU LIVE VISUALIZATION'}
          </div>
          <div className="text-xs font-mono">
            {startupStage === 0 && (
              <span className="px-2.5 py-1 rounded bg-slate-900 text-slate-400 border border-slate-700">
                STANDBY (OFF)
              </span>
            )}
            {startupStage === 1 && (
              <span className="px-2.5 py-1 rounded bg-amber-950 text-amber-300 border border-amber-500 animate-pulse">
                1. OPENING LOUVERS (DO3)...
              </span>
            )}
            {startupStage === 2 && (
              <span className="px-2.5 py-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-500">
                2. RUNNING • {thermalModel.activeAirflowM3h} m³/h ({thermalModel.activeFanPct}% @ {co2Ppm} ppm) • SUP {thermalModel.finalSupplyTemp}°C
              </span>
            )}
          </div>
        </div>

        <svg
          viewBox={`0 0 ${Math.max(820, sectionObjects.length * 105 + 120)} 285`}
          className="w-full h-auto rounded-xl bg-slate-950 border border-slate-800 select-none"
        >
          {/* Inlet/Outlet Air Arrows & Temperatures */}
          <text x="10" y="65" fill="#f87171" fontSize="10" fontFamily="monospace" fontWeight="bold">
            EXHAUST ←
          </text>
          <text x="10" y="80" fill="#fca5a5" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
            {thermalModel.exhaustTemp}°C
          </text>
          <text x="10" y="175" fill="#38bdf8" fontSize="10" fontFamily="monospace" fontWeight="bold">
            FRESH →
          </text>
          <text x="10" y="191" fill="#7dd3fc" fontSize="10" fontFamily="monospace" fontWeight="bold">
            {outdoorTempC}°C
          </text>

          {sectionObjects.map((sec, idx) => {
            const x = 80 + idx * 102;
            const w = 98;
            const isDual = sec.deck === 'both';

            return (
              <g key={`${sec.id}-${idx}`}>
                {/* Upper Deck Frame (Return/Exhaust) */}
                <rect
                  x={x}
                  y={24}
                  width={w}
                  height={98}
                  fill={isDual ? '#0f1d32' : '#0b1322'}
                  stroke="#475569"
                  strokeWidth="2"
                />
                {/* Lower Deck Frame (Fresh/Supply) */}
                <rect
                  x={x}
                  y={124}
                  width={w}
                  height={104}
                  fill="#0f1d32"
                  stroke="#64748b"
                  strokeWidth="2"
                />

                {/* Section Visual Icon */}
                {sec.id === 'louver' && (
                  <g>
                    {[42, 66, 90, 144, 170, 196].map((yy, k) => (
                      <line
                        key={k}
                        x1={x + 14}
                        y1={yy}
                        x2={x + w - 14}
                        y2={startupStage > 0 ? yy : yy + 10}
                        stroke={startupStage > 0 ? '#22c55e' : '#94a3b8'}
                        strokeWidth="4"
                      />
                    ))}
                  </g>
                )}

                {(sec.id === 'pre_filter' || sec.id === 'bag_filter') && (
                  <g>
                    <polyline
                      points={`${x + 30},134 ${x + 65},148 ${x + 30},164 ${x + 65},180 ${x + 30},196 ${x + 65},212`}
                      fill="none"
                      stroke={sec.color}
                      strokeWidth="3"
                    />
                    {sec.id === 'pre_filter' && (
                      <polyline
                        points={`${x + 30},34 ${x + 65},48 ${x + 30},64 ${x + 65},80 ${x + 30},96 ${x + 65},110`}
                        fill="none"
                        stroke={sec.color}
                        strokeWidth="3"
                      />
                    )}
                  </g>
                )}

                {sec.id === 'plate_hx' && (
                  <g>
                    <rect x={x + 10} y={32} width={w - 20} height={186} fill="#0c2a44" stroke="#38bdf8" strokeWidth="2" />
                    <line x1={x + 10} y1={32} x2={x + w - 10} y2={218} stroke="#f87171" strokeWidth="2" />
                    <line x1={x + w - 10} y1={32} x2={x + 10} y2={218} stroke="#38bdf8" strokeWidth="2" />
                  </g>
                )}

                {sec.id === 'rotary_hx' && (
                  <g>
                    <ellipse
                      cx={x + w / 2}
                      cy={124}
                      rx={30}
                      ry={84}
                      fill="#064e3b"
                      stroke={startupStage === 2 ? '#34d399' : '#64748b'}
                      strokeWidth="3"
                      strokeDasharray="10 6"
                    >
                      {startupStage === 2 && (
                        <animate attributeName="stroke-dashoffset" from="32" to="0" dur="0.7s" repeatCount="indefinite" />
                      )}
                    </ellipse>
                  </g>
                )}

                {(sec.id === 'cooling_coil' ||
                  sec.id === 'heating_coil_water' ||
                  sec.id === 'heating_coil_elec' ||
                  sec.id === 'humidifier') && (
                  <g>
                    <rect
                      x={x + 24}
                      y={136}
                      width={w - 48}
                      height={78}
                      rx="4"
                      fill="#1e293b"
                      stroke={sec.color}
                      strokeWidth="2.5"
                    />
                    <polyline
                      points={`${x + 34},148 ${x + w - 34},158 ${x + 34},170 ${x + w - 34},182 ${x + 34},194 ${x + w - 34},204`}
                      fill="none"
                      stroke={sec.color}
                      strokeWidth="2.5"
                    />
                  </g>
                )}

                {sec.id === 'fan_section' && (
                  <g>
                    {[72, 176].map((cy, fi) => (
                      <g key={fi} transform={`translate(${x + w / 2}, ${cy})`}>
                        <circle
                          cx="0"
                          cy="0"
                          r="26"
                          fill="#0f172a"
                          stroke={startupStage === 2 ? '#22c55e' : '#64748b'}
                          strokeWidth="2.5"
                        />
                        <g stroke={startupStage === 2 ? '#4ade80' : '#94a3b8'} strokeWidth="3">
                          <line x1="-16" y1="0" x2="16" y2="0" />
                          <line x1="0" y1="-16" x2="0" y2="16" />
                          {startupStage === 2 && (
                            <animateTransform
                              attributeName="transform"
                              type="rotate"
                              from="0 0 0"
                              to="360 0 0"
                              dur="0.5s"
                              repeatCount="indefinite"
                            />
                          )}
                        </g>
                      </g>
                    ))}
                  </g>
                )}

                {sec.id === 'silencer' && (
                  <g>
                    {[38, 60, 82, 138, 162, 186].map((yy, si) => (
                      <rect key={si} x={x + 12} y={yy} width={w - 24} height="12" rx="2" fill="#334155" stroke="#94a3b8" />
                    ))}
                  </g>
                )}

                {sec.id === 'mixing_box' && (
                  <g>
                    <line x1={x + w / 2} y1="120" x2={x + w / 2} y2="132" stroke="#eab308" strokeWidth="6" />
                    <rect x={x + 26} y="108" width={w - 52} height="32" fill="none" stroke="#eab308" strokeDasharray="4 3" />
                  </g>
                )}

                {/* Section Label, ΔP & Live Exit °C underneath */}
                <text
                  x={x + w / 2}
                  y={246}
                  fill="#e2e8f0"
                  fontSize="9.5"
                  fontFamily="monospace"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  {sec.shortLabel}
                </text>
                <text
                  x={x + w / 2}
                  y={259}
                  fill="#38bdf8"
                  fontSize="8.5"
                  fontFamily="monospace"
                  textAnchor="middle"
                >
                  {sec.typicalDpPa > 0 ? `${sec.typicalDpPa} Pa` : 'FAN'}
                </text>
                <text
                  x={x + w / 2}
                  y={273}
                  fill={
                    (thermalModel.stageTemps[idx]?.temp ?? outdoorTempC) >= 24
                      ? '#fb923c'
                      : (thermalModel.stageTemps[idx]?.temp ?? outdoorTempC) <= 0
                      ? '#38bdf8'
                      : '#34d399'
                  }
                  fontSize="9"
                  fontFamily="monospace"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  {thermalModel.stageTemps[idx]?.temp.toFixed(1)}°C
                </text>
              </g>
            );
          })}

          {/* Animated Airflow Streams when Running */}
          {startupStage === 2 && (
            <g fill="none" strokeWidth="2.5" strokeDasharray="8 10" opacity="0.7">
              <line x1="75" y1="176" x2={85 + sectionObjects.length * 102} y2="176" stroke="#38bdf8">
                <animate attributeName="stroke-dashoffset" from="36" to="0" dur="0.7s" repeatCount="indefinite" />
              </line>
              <line x1={85 + sectionObjects.length * 102} y1="72" x2="75" y2="72" stroke="#f87171">
                <animate attributeName="stroke-dashoffset" from="36" to="0" dur="0.7s" repeatCount="indefinite" />
              </line>
            </g>
          )}

          {/* Return & Supply Labels at far right */}
          <text
            x={85 + sectionObjects.length * 102}
            y="65"
            fill="#f87171"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="bold"
          >
            ← RETURN
          </text>
          <text
            x={85 + sectionObjects.length * 102}
            y="80"
            fill="#fca5a5"
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="bold"
          >
            {extractTempC}°C
          </text>
          <text
            x={85 + sectionObjects.length * 102}
            y="175"
            fill="#34d399"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="bold"
          >
            → SUPPLY
          </text>
          <text
            x={85 + sectionObjects.length * 102}
            y="191"
            fill="#fb923c"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="bold"
          >
            {thermalModel.finalSupplyTemp}°C
          </text>
        </svg>
      </div>

      {/* SECTION 3: POINT-TO-POINT CABLE SCHEDULE & INTERACTIVE BOTH-ENDS DIAGRAM */}
      <div className="rounded-2xl border border-slate-700/80 bg-slate-900/90 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-mono font-bold uppercase">
              <Cable className="w-4 h-4" />
              {lang === 'lv'
                ? 'AUTOMĀTIKAS KABEĻU SHĒMA (SENSORA/PIEVADA SPAILE ↔ CORRIGO SPAILE)'
                : 'POINT-TO-POINT CABLE SCHEDULE (DEVICE END ↔ CORRIGO END)'}
            </div>
            <h3 className="text-lg font-bold text-slate-100 mt-0.5">
              {lang === 'lv'
                ? `Automātiski ģenerēti ${cableSchedule.length} kabeļi tavai saliktajai iekārtai`
                : `Auto-Generated ${cableSchedule.length} Cables for Your Assembled AHU`}
            </h3>
          </div>

          <div className="flex gap-2 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              {lang === 'lv' ? 'Drukāt Shēmu' : 'Print Schedule'}
            </button>
            <button
              type="button"
              onClick={handleDownloadCableSchedule}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {lang === 'lv' ? 'Lejupielādēt Kabeļu Sarakstu (.txt)' : 'Download Cable List (.txt)'}
            </button>
          </div>
        </div>

        {/* Interactive Point-to-Point Visual Cable Inspector */}
        {activeCable && (
          <div className="rounded-xl border border-emerald-500/40 bg-slate-950 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-emerald-300">
                {activeCable.deviceName[lang]} ({activeCable.cableSpec})
              </span>
              <span className="text-slate-400">{activeCable.note[lang]}</span>
            </div>

            <svg viewBox="0 0 820 190" className="w-full h-auto bg-[#060d1a] rounded-lg border border-slate-800">
              {/* Left Box: Field Sensor / Actuator Terminals (A-End) */}
              <rect x="18" y="18" width="260" height="154" rx="8" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
              <text x="30" y="38" fill="#38bdf8" fontSize="10" fontFamily="monospace" fontWeight="bold">
                A-GALS: OBJEKTĀ ({activeCable.sectionTag})
              </text>
              <text x="30" y="52" fill="#94a3b8" fontSize="8.5" fontFamily="sans-serif">
                {activeCable.mountLocation[lang].slice(0, 42)}
              </text>

              {/* Right Box: Regin Corrigo Ardo 28 Terminals (B-End) */}
              <rect x="542" y="18" width="260" height="154" rx="8" fill="#0f172a" stroke="#009a44" strokeWidth="2" />
              <text x="554" y="38" fill="#34d399" fontSize="10" fontFamily="monospace" fontWeight="bold">
                B-GALS: REGIN CORRIGO ARDO 28
              </text>
              <text x="554" y="52" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
                Ports: {activeCable.corrigoPort}
              </text>

              {/* Multi-core cable jacket label in center */}
              <rect x="330" y="14" width="160" height="22" rx="4" fill="#1e293b" stroke="#475569" />
              <text x="410" y="29" fill="#e2e8f0" fontSize="9" fontFamily="monospace" textAnchor="middle">
                {activeCable.cableSpec}
              </text>

              {/* Conductors */}
              {activeCable.cores.map((core, idx) => {
                const y = 74 + idx * 22;
                return (
                  <g key={idx}>
                    {/* Device Terminal Pill */}
                    <rect x="30" y={y - 10} width="234" height="18" rx="4" fill="#1e293b" stroke="#334155" />
                    <text x="38" y={y + 2} fill="#e2e8f0" fontSize="9" fontFamily="monospace">
                      {core.fromPin}
                    </text>

                    {/* Colored Wire Line */}
                    <line x1="264" y1={y - 1} x2="556" y2={y - 1} stroke={core.colorHex} strokeWidth="3.5" />
                    <rect x="355" y={y - 9} width="110" height="15" rx="3" fill="#020617" />
                    <text x="410" y={y + 2} fill="#cbd5e1" fontSize="8.5" fontFamily="monospace" textAnchor="middle">
                      {core.colorName} • {core.signal}
                    </text>

                    {/* Corrigo Terminal Pill */}
                    <rect x="556" y={y - 10} width="232" height="18" rx="4" fill="#064e3b" stroke="#10b981" />
                    <text x="566" y={y + 2} fill="#d1fae5" fontSize="9" fontFamily="monospace" fontWeight="bold">
                      {core.toPin}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        )}

        {/* Full Cable Schedule Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-950 text-slate-400 border-b border-slate-800">
                <th className="p-3">{lang === 'lv' ? 'Sekcija' : 'Section'}</th>
                <th className="p-3">{lang === 'lv' ? 'Ierīce & Atrašanās vieta' : 'Device & Mount Location'}</th>
                <th className="p-3 text-sky-300">
                  {lang === 'lv' ? 'A-gals (Sensorā / Pievadā)' : 'End A (Device Port)'}
                </th>
                <th className="p-3">{lang === 'lv' ? 'Kabelis' : 'Cable'}</th>
                <th className="p-3 text-emerald-300">
                  {lang === 'lv' ? 'B-gals (Corrigo Spaile)' : 'End B (Corrigo Port)'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {cableSchedule.map((row) => {
                const isSelected = activeCable?.id === row.id;
                return (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedCableId(row.id)}
                    className={`cursor-pointer transition ${
                      isSelected ? 'bg-emerald-950/35' : 'hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="p-3 font-mono font-bold text-slate-300 align-top">
                      {row.sectionTag}
                    </td>
                    <td className="p-3 align-top">
                      <div className="font-semibold text-slate-100">{row.deviceName[lang]}</div>
                      <div className="text-[11px] text-slate-400">{row.mountLocation[lang]}</div>
                    </td>
                    <td className="p-3 font-mono text-sky-300 align-top">{row.deviceTerminals}</td>
                    <td className="p-3 font-mono text-slate-300 align-top">{row.cableSpec}</td>
                    <td className="p-3 font-mono font-bold text-emerald-300 align-top">
                      {row.corrigoPort}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
