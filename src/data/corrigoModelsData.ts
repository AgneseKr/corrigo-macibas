// src/data/corrigoModelsData.ts
// Extends corrigoArdo28Data.ts (the single source of truth for Ardo 28 I/O, presets, and PT1000)
// with Ardo 15 / E28 mappings, Module 1 comparison data, Module 2 wiring components & validator,
// Module 3 retrofit workflows, Module 5 10 troubleshooting scenarios, and Certification Exam bank.

import {
  CORRIGO_ARDO_28_TERMINALS,
  type BilingualText,
  type SignalType,
  type TerminalPin,
} from './corrigoArdo28Data';

// === CONTROLLER VARIANTS FOR MODULE 2 ===
export const ARDO_15_TERMINAL_IDS = new Set([
  'PWR_G',
  'PWR_G0',
  'AI1',
  'AI2',
  'AGND_AI1',
  'UI1',
  'UI2',
  'AGND_UI1',
  'DI1',
  'DI2',
  'DI3',
  'DI4',
  'DI_COM_1',
  'AO1',
  'AO2',
  'AO3',
  'AGND_AO',
  'GDO',
  'DO1',
  'DO2',
  'DO3',
  'DO4',
  'COMM_RS485_1',
  'COMM_ETH',
  'COMM_DISP',
]);

export function getTerminalsForController(
  variant: 'ardo28' | 'ardo15' | 'e28'
): TerminalPin[] {
  if (variant === 'ardo15') {
    return CORRIGO_ARDO_28_TERMINALS.filter((t) => ARDO_15_TERMINAL_IDS.has(t.id));
  }
  return CORRIGO_ARDO_28_TERMINALS;
}

/** Exact SVGs terminal coordinate map for ControllerViewport wiring overlay */
export const TERMINAL_COORDS_ARDO28: Record<string, { x: number; y: number }> = {
  PWR_G: { x: 76, y: 58 },
  PWR_G0: { x: 114, y: 58 },
  COMM_RS485_1: { x: 208, y: 58 },
  COMM_RS485_2: { x: 300, y: 58 },
  COMM_ETH: { x: 394, y: 58 },
  AO1: { x: 472, y: 58 },
  AO2: { x: 504, y: 58 },
  AO3: { x: 536, y: 58 },
  AO4: { x: 568, y: 58 },
  AO5: { x: 600, y: 58 },
  AGND_AO: { x: 632, y: 58 },
  GDO: { x: 672, y: 58 },
  DO1: { x: 704, y: 58 },
  DO2: { x: 736, y: 58 },
  DO3: { x: 768, y: 58 },
  DO4: { x: 800, y: 58 },
  DO5: { x: 832, y: 58 },
  DO6: { x: 864, y: 58 },
  DO7: { x: 896, y: 58 },
  AI1: { x: 76, y: 482 },
  AI2: { x: 108, y: 482 },
  AGND_AI1: { x: 140, y: 482 },
  AI3: { x: 172, y: 482 },
  AI4: { x: 204, y: 482 },
  AGND_AI2: { x: 236, y: 482 },
  DI1: { x: 276, y: 482 },
  DI2: { x: 308, y: 482 },
  DI3: { x: 340, y: 482 },
  DI4: { x: 372, y: 482 },
  DI_COM_1: { x: 404, y: 482 },
  DI5: { x: 436, y: 482 },
  DI6: { x: 468, y: 482 },
  DI7: { x: 500, y: 482 },
  DI8: { x: 532, y: 482 },
  DI_COM_2: { x: 564, y: 482 },
  UI1: { x: 604, y: 482 },
  UI2: { x: 636, y: 482 },
  AGND_UI1: { x: 668, y: 482 },
  UI3: { x: 700, y: 482 },
  UI4: { x: 732, y: 482 },
  AGND_UI2: { x: 764, y: 482 },
  COMM_DISP: { x: 854, y: 482 },
};

export const TERMINAL_COORDS_ARDO15: Record<string, { x: number; y: number }> = {
  PWR_G: { x: 84, y: 58 },
  PWR_G0: { x: 122, y: 58 },
  COMM_RS485_1: { x: 198, y: 58 },
  COMM_ETH: { x: 289, y: 58 },
  AO1: { x: 360, y: 58 },
  AO2: { x: 392, y: 58 },
  AO3: { x: 424, y: 58 },
  AGND_AO: { x: 456, y: 58 },
  GDO: { x: 508, y: 58 },
  DO1: { x: 540, y: 58 },
  DO2: { x: 572, y: 58 },
  DO3: { x: 604, y: 58 },
  DO4: { x: 636, y: 58 },
  AI1: { x: 84, y: 482 },
  AI2: { x: 116, y: 482 },
  AGND_AI1: { x: 148, y: 482 },
  DI1: { x: 204, y: 482 },
  DI2: { x: 236, y: 482 },
  DI3: { x: 268, y: 482 },
  DI4: { x: 300, y: 482 },
  DI_COM_1: { x: 332, y: 482 },
  UI1: { x: 390, y: 482 },
  UI2: { x: 422, y: 482 },
  AGND_UI1: { x: 454, y: 482 },
  COMM_DISP: { x: 606, y: 482 },
};

// === MODULE 1: HARDWARE COMPARISON MATRIX ===
export interface HardwareComparisonRow {
  topic: BilingualText;
  legacyE: BilingualText;
  ardo5: BilingualText;
  installerImpact: BilingualText;
}

export const HARDWARE_COMPARISON_ROWS: HardwareComparisonRow[] = [
  {
    topic: { lv: 'Modeļu sērijas & Paaudze', en: 'Model Series & Generation' },
    legacyE: {
      lv: 'Corrigo E8 / E15 / E28 (E283D, E283W, E283DW) — 3. paaudze',
      en: 'Corrigo E8 / E15 / E28 (E283D, E283W, E283DW) — Gen 3',
    },
    ardo5: {
      lv: 'Corrigo Ardo 5.0 (VCA152W-4, VCA282W-4, VCA282DW-4) — 5. paaudze',
      en: 'Corrigo Ardo 5.0 (VCA152W-4, VCA282W-4, VCA282DW-4) — Gen 5',
    },
    installerImpact: {
      lv: 'Ardo pilnībā aizstāj E sēriju kā tiešs DIN-sliedes pēctecis ar lielāku atmiņu un ātrāku procesoru.',
      en: 'Ardo directly replaces the E series as a drop-in DIN-rail successor with faster CPU & larger memory.',
    },
  },
  {
    topic: { lv: 'Barošanas prasības', en: 'Power Requirements' },
    legacyE: {
      lv: '24 V AC (+/-15%) vai 24 V DC; spailes G / G0',
      en: '24 V AC (+/-15%) or 24 V DC; terminals G / G0',
    },
    ardo5: {
      lv: '24 V AC (21–27 V AC) / 24 V DC (21–30 V DC); spailes 1 (G) / 2 (G0)',
      en: '24 V AC (21–27 V AC) / 24 V DC (21–30 V DC); pins 1 (G) / 2 (G0)',
    },
    installerImpact: {
      lv: 'Barošanas spriegums paliek 24 V. Pārbaudi transformatora VA jaudu un G -> GDO pārmetni!',
      en: 'Supply voltage stays 24 V. Verify transformer VA rating and G -> GDO jumper!',
    },
  },
  {
    topic: { lv: 'Spaiļu numerācija & Atsauces', en: 'Terminal Numbering & Grounds' },
    legacyE: {
      lv: 'AI (10–15), DI (20–29), UI (30–35), AO (40–45), DO (50–57) — daļai modeļu AO atsauce bija G0',
      en: 'AI (10–15), DI (20–29), UI (30–35), AO (40–45), DO (50–57) — some revisions used G0 for AO',
    },
    ardo5: {
      lv: 'Vienota, skaidra bloku numerācija ar atsevišķu 45: AGnd analogajām izejām AO1–AO5',
      en: 'Standardized block numbering with dedicated pin 45: AGnd for AO1–AO5',
    },
    installerImpact: {
      lv: 'Retrofitā spraužamie spaiļu bloki bieži sakrīt, bet vienmēr pārbaudi AGnd (45) un G0 savienojumu!',
      en: 'Pluggable terminal blocks often align during retrofits, but always verify AGnd (45) vs G0!',
    },
  },
  {
    topic: { lv: 'Komunikācijas porti & Mākonis', en: 'Communication Ports & Cloud' },
    legacyE: {
      lv: 'RS485 (EXOline / Modbus RTU). TCP/IP tikai "W" modeļos (nav CLOUDigo, ierobežots Web)',
      en: 'RS485 (EXOline / Modbus RTU). TCP/IP on "W" models only (no CLOUDigo, limited Web)',
    },
    ardo5: {
      lv: 'Iebūvēts TCP/IP visos W modeļos: pilns Web UI, Modbus TCP, BACnet/IP, EXOline TCP + CLOUDigo + 2x RS485',
      en: 'Built-in TCP/IP on all W models: full Web UI, Modbus TCP, BACnet/IP, EXOline TCP + CLOUDigo + 2x RS485',
    },
    installerImpact: {
      lv: 'Nav vajadzīgs ārējais E-port adapteris — pieslēdz Patch kabeli un konfigurē caur pārlūku vai CLOUDigo.',
      en: 'No external gateway needed — plug Ethernet directly for Web UI, BACnet/IP, or CLOUDigo.',
    },
  },
  {
    topic: { lv: 'Konfigurācijas rīks & Piekļuve', en: 'Configuration Tool & Access' },
    legacyE: {
      lv: 'Regin E tool (lēnāka ielāde caur EXOline/USB); Operator/Service/Admin paroles uz LCD',
      en: 'Regin E tool (slower upload via EXOline/USB); Operator/Service/Admin codes on LCD',
    },
    ardo5: {
      lv: 'Jaunais Application Tool (ātra Ethernet ielāde, tiešsaistes monitorings) + iebūvēts Web interfeiss',
      en: 'Modern Application Tool (fast Ethernet upload, live trends) + built-in Web Interface',
    },
    installerImpact: {
      lv: 'Application Tool automātiski palīdz konvertēt daļu veco projektu un paātrina nodošanu ekspluatācijā 3x.',
      en: 'Application Tool streamlines configuration migration and cuts commissioning time significantly.',
    },
  },
  {
    topic: { lv: 'Rezerves daļas & Displeji', en: 'Spare Parts & Display Compatibility' },
    legacyE: {
      lv: 'E3-DSP ārējais displejs (4P4C), standarta PT1000 sensori, 24 V pievadi',
      en: 'E3-DSP external display (4P4C), standard PT1000 sensors, 24 V actuators',
    },
    ardo5: {
      lv: 'Pilnībā saderīgs ar esošajiem E3-DSP displejiem, PT1000 sensoriem un ED-RU telpas moduļiem',
      en: 'Backward compatible with existing E3-DSP displays, PT1000 sensors, and ED-RU room units',
    },
    installerImpact: {
      lv: 'Mainot bojātu E28 pret Ardo 28, skapja durvīs esošo E3-DSP displeju un PT1000 sensorus nav jāmaina!',
      en: 'When swapping a failed E28 for Ardo 28, existing panel-door E3-DSP and PT1000 sensors remain usable!',
    },
  },
];

// === MODULE 2: WIRING LAB COMPONENTS & REAL-TIME VALIDATOR ===
export interface WiringComponent {
  id: string;
  name: BilingualText;
  category: 'POWER' | 'SENSOR' | 'SAFETY' | 'ACTUATOR' | 'COMM';
  expectedSignal: SignalType;
  wireColor: string;
  requiresCommonGround?: boolean;
  isSafetyNC?: boolean;
  hint: BilingualText;
}

export const WIRING_COMPONENTS: WiringComponent[] = [
  {
    id: 'comp-24v',
    name: { lv: '24 V AC barošanas transformators (G / G0)', en: '24 V AC Power Transformer (G / G0)' },
    category: 'POWER',
    expectedSignal: '24V_AC_DC',
    wireColor: '#ef4444',
    hint: { lv: 'Pievieno spailēm 1 (G) un 2 (G0)', en: 'Wire to pins 1 (G) and 2 (G0)' },
  },
  {
    id: 'comp-gdo-jumper',
    name: { lv: 'Pārmetnis G -> GDO (DO 24 V barošana)', en: 'Jumper G -> GDO (DO 24 V Supply)' },
    category: 'POWER',
    expectedSignal: '24V_DO_SUPPLY',
    wireColor: '#f97316',
    hint: { lv: 'Savieno spaili 1 (G) ar 50 (GDO), lai darbotos DO1–DO7', en: 'Bridge pin 1 (G) to 50 (GDO) to power DO1–DO7' },
  },
  {
    id: 'comp-pt1000-supply',
    name: { lv: 'Pieplūdes gaisa sensors PT1000', en: 'Supply Air PT1000 Sensor' },
    category: 'SENSOR',
    expectedSignal: 'PT1000',
    wireColor: '#3b82f6',
    hint: { lv: 'Pieslēdz pie AI1..AI4 (vai UI) + AGnd', en: 'Connect to AI1..AI4 (or UI) + AGnd' },
  },
  {
    id: 'comp-pt1000-frost',
    name: { lv: 'Ūdens atgaitas pretaizsalšanas PT1000', en: 'Water Return Frost PT1000 Sensor' },
    category: 'SENSOR',
    expectedSignal: 'PT1000',
    wireColor: '#ec4899',
    hint: { lv: 'Standartā pie AI4 + AGnd (uz atgaitas caurules)', en: 'Standard on AI4 + AGnd (mounted on return pipe)' },
  },
  {
    id: 'comp-co2-010v',
    name: { lv: 'CO₂ 0–10 V aktīvais devējs', en: 'CO₂ 0–10 V Active Transmitter' },
    category: 'SENSOR',
    expectedSignal: '0_10V_IN',
    wireColor: '#84cc16',
    requiresCommonGround: true,
    hint: { lv: 'Signāls uz UI1–UI4, barošanas 0 V apvienots ar AGnd!', en: 'Signal to UI1–UI4, power 0 V bonded with AGnd!' },
  },
  {
    id: 'comp-dp-010v',
    name: { lv: 'Kanāla spiediena ΔP devējs (0–10 V)', en: 'Duct ΔP Pressure Transmitter (0–10 V)' },
    category: 'SENSOR',
    expectedSignal: '0_10V_IN',
    wireColor: '#06b6d4',
    requiresCommonGround: true,
    hint: { lv: 'Signāls uz UI1/UI2 + kopēja AGnd/G0 atsauce', en: 'Signal to UI1/UI2 + shared AGnd/G0 reference' },
  },
  {
    id: 'comp-fire-nc',
    name: { lv: 'Ugunsdrošības trauksmes kontakts (NC!)', en: 'Fire Alarm Contact (NC!)' },
    category: 'SAFETY',
    expectedSignal: 'DI_DRY_CONTACT',
    wireColor: '#dc2626',
    isSafetyNC: true,
    hint: { lv: 'Sausais NC kontakts starp +C (24) un DI1 (20)', en: 'Dry NC contact between +C (24) and DI1 (20)' },
  },
  {
    id: 'comp-frost-nc',
    name: { lv: 'Kapilārais pretaizsalšanas termostats (NC!)', en: 'Capillary Frost Thermostat (NC!)' },
    category: 'SAFETY',
    expectedSignal: 'DI_DRY_CONTACT',
    wireColor: '#0ea5e9',
    isSafetyNC: true,
    hint: { lv: 'Sausais NC kontakts starp +C (24) un DI2 (21)', en: 'Dry NC contact between +C (24) and DI2 (21)' },
  },
  {
    id: 'comp-dp-switch',
    name: { lv: 'Ventilatora / filtra ΔP presostats (sausais kontakts)', en: 'Fan / Filter ΔP Switch (Dry Contact)' },
    category: 'SAFETY',
    expectedSignal: 'DI_DRY_CONTACT',
    wireColor: '#6366f1',
    hint: { lv: 'Pieslēdz pie DI3–DI6 un +C spailes', en: 'Wire to DI3–DI6 and +C common' },
  },
  {
    id: 'comp-heat-valve',
    name: { lv: 'Ūdens sildītāja 0–10 V vārsts', en: 'Water Heating Coil 0–10 V Valve' },
    category: 'ACTUATOR',
    expectedSignal: '0_10V_OUT',
    wireColor: '#f59e0b',
    requiresCommonGround: true,
    hint: { lv: 'Vadība uz AO1 (40) un atsauce uz AGnd (45)', en: 'Control to AO1 (40) and reference to AGnd (45)' },
  },
  {
    id: 'comp-ec-fan',
    name: { lv: 'EC ventilatora ātruma vadība (0–10 V)', en: 'EC Fan Speed Control (0–10 V)' },
    category: 'ACTUATOR',
    expectedSignal: '0_10V_OUT',
    wireColor: '#22c55e',
    requiresCommonGround: true,
    hint: { lv: 'Pieplūde AO4 (43) / Nosūce AO5 (44) + AGnd (45)', en: 'Supply AO4 (43) / Extract AO5 (44) + AGnd (45)' },
  },
  {
    id: 'comp-pump-relay',
    name: { lv: 'Sūkņa / aizbīdņa 24 V starprelejs (DO)', en: 'Pump / Damper 24 V Interposing Relay (DO)' },
    category: 'ACTUATOR',
    expectedSignal: 'DO_24V_MOSFET',
    wireColor: '#a855f7',
    hint: { lv: 'No DO1–DO7 uz releja spoli A1, A2 uz G0 (maks. 0.5 A!)', en: 'From DO1–DO7 to relay coil A1, A2 to G0 (max 0.5 A!)' },
  },
  {
    id: 'comp-modbus-rs485',
    name: { lv: 'BMS Modbus RTU kopne (RS485 A/B)', en: 'BMS Modbus RTU Bus (RS485 A/B)' },
    category: 'COMM',
    expectedSignal: 'RS485',
    wireColor: '#14b8a6',
    hint: { lv: 'Port 1 (60/61/62) ar 120 Ω termināciju līnijas galos', en: 'Port 1 (60/61/62) with 120 Ω termination at ends' },
  },
];

export interface WiringValidationResult {
  severity: 'ok' | 'warning' | 'error';
  title: BilingualText;
  message: BilingualText;
}

export function validateWiring(
  component: WiringComponent,
  terminal: TerminalPin,
  options: {
    sharedGroundConnected: boolean;
    contactLogic: 'NC' | 'NO';
    direct230VToDO?: boolean;
  }
): WiringValidationResult {
  // 1. Check 230V directly to DO/DI hazard
  if (options.direct230VToDO) {
    return {
      severity: 'error',
      title: { lv: 'Kritiska aparatūras kļūda!', en: 'Critical Hardware Hazard!' },
      message: {
        lv: 'Corrigo DO ir 24 V MOSFET izejas (maks. 0.5 A), un DI ieejas pieņem tikai 24 V DC sausos kontaktus! 230 V pieslēgšana tūlītēji sabojās kontrolieri — obligāti izmanto 24 V starpreleju.',
        en: 'Corrigo DO are 24 V MOSFET outputs (max 0.5 A) and DI accepts dry contacts only! Applying 230 V will destroy the controller — ALWAYS use a 24 V interposing relay.',
      },
    };
  }

  // 2. Check signal compatibility with terminal
  const isCompatible = terminal.supportedSignals.includes(component.expectedSignal);

  if (!isCompatible) {
    // Specific educational messages
    if (component.expectedSignal === 'PT1000' && terminal.block === 'DO') {
      return {
        severity: 'error',
        title: { lv: 'Nepareizs spaiļu bloks!', en: 'Wrong Terminal Block!' },
        message: {
          lv: `Kļūda: PT1000 sensors pievienots DO (${terminal.marking}) spailei — pārvieto to uz AI1–AI4 vai UI1–UI4 spaili!`,
          en: `Error: PT1000 sensor connected to a DO (${terminal.marking}) terminal — move it to an AI or UI terminal!`,
        },
      };
    }
    if (component.expectedSignal === 'PT1000' && terminal.block === 'AO') {
      return {
        severity: 'error',
        title: { lv: 'Izejas un ieejas sajaukšana', en: 'Input Connected to Output' },
        message: {
          lv: `Kļūda: PT1000 temperatūras sensors nevar būt uz analogās izejas ${terminal.marking}. Pievieno AI vai UI spailēm.`,
          en: `Error: PT1000 temperature sensor cannot be wired to analog output ${terminal.marking}. Use AI or UI.`,
        },
      };
    }
    if (component.expectedSignal === '0_10V_OUT' && (terminal.block === 'AI' || terminal.block === 'UI')) {
      return {
        severity: 'error',
        title: { lv: 'Pievads pievienots ieejai!', en: 'Actuator Wired to Input!' },
        message: {
          lv: `Kļūda: ${component.name.lv} ir 0–10 V vadības signāls (izeja), tāpēc tam jābūt uz AO1–AO5, nevis ${terminal.marking}.`,
          en: `Error: ${component.name.en} requires a 0–10 V output (AO1–AO5), not input ${terminal.marking}.`,
        },
      };
    }
    return {
      severity: 'error',
      title: { lv: 'Nesaderīgs signāla tips', en: 'Incompatible Signal Type' },
      message: {
        lv: `Komponentes signāls neatbilst spailei ${terminal.marking} (${terminal.pinNumber}). ${component.hint.lv}.`,
        en: `Component signal is incompatible with terminal ${terminal.marking} (${terminal.pinNumber}). ${component.hint.en}.`,
      },
    };
  }

  // 3. Check Safety NC rule for Fire Alarm / Frost Thermostat
  if (component.isSafetyNC && options.contactLogic === 'NO') {
    return {
      severity: 'error',
      title: { lv: 'Drošības apdraudējums (NC loģika)!', en: 'Safety Hazard (NC Logic Required)!' },
      message: {
        lv: 'Drošības brīdinājums: Ugunsdrošības un pretaizsalšanas ķēdēm OBLIGĀTI jāizmanto NC (Normally Closed) loģika, lai vada pārrāvuma gadījumā iekārta droši apstātos!',
        en: 'Safety Hazard: Fire alarm and frost protection inputs MUST use NC (Normally Closed) logic so a broken wire safely stops the AHU!',
      },
    };
  }

  // 4. Check Common Ground warning for 0-10V signals
  if (component.requiresCommonGround && !options.sharedGroundConnected) {
    return {
      severity: 'warning',
      title: { lv: 'Brīdinājums: trūkst kopējā zeme (AGnd / G0)!', en: 'Warning: Missing Ground Reference (AGnd / G0)!' },
      message: {
        lv: 'Brīdinājums: Aktīvajiem 0–10 V devējiem un pievadiem obligāti jābūt vienotai kopējai zemei (AGnd / G0), pretējā gadījumā signāls peldēs vai rādīs 10 V!',
        en: 'Warning: Active 0–10 V transmitters and actuators must share a common ground reference (AGnd / G0), otherwise the signal will float or saturate at 10 V!',
      },
    };
  }

  // 5. All good!
  return {
    severity: 'ok',
    title: { lv: 'Pieslēgums korekts un verificēts!', en: 'Connection Valid & Verified!' },
    message: {
      lv: `Lieliski! ${component.name.lv} pareizi pieslēgts spailei ${terminal.marking} (#${terminal.pinNumber})${
        terminal.referenceTerminal ? ` ar atsauci uz ${terminal.referenceTerminal}` : ''
      }.`,
      en: `Verified! ${component.name.en} is correctly wired to ${terminal.marking} (#${terminal.pinNumber})${
        terminal.referenceTerminal ? ` referenced to ${terminal.referenceTerminal}` : ''
      }.`,
    },
  };
}

// === MODULE 3: RETROFIT WIZARD SCENARIOS & ACTUATOR MATRIX ===
export interface RetrofitStep {
  stepNumber: number;
  title: BilingualText;
  checklist: BilingualText[];
  criticalWarning?: BilingualText;
}

export const RETROFIT_WORKFLOWS: Record<'legacy_e_to_ardo' | 'third_party_to_corrigo', RetrofitStep[]> = {
  legacy_e_to_ardo: [
    {
      stepNumber: 1,
      title: { lv: '1. Esošā Corrigo E audita sagatave & marķēšana', en: '1. Pre-Removal Audit & Wire Tagging' },
      checklist: [
        { lv: 'Nofotografē esošos spaiļu blokus un pieraksti vadu krāsas/numurus (AI/DI/UI/AO/DO).', en: 'Photograph existing terminal blocks and tag every conductor (AI/DI/UI/AO/DO).' },
        { lv: 'Pieraksti iestatījumus no E tool vai displeja: temperatūru robežas, PID parametrus, spiediena diapazonus, laika grafikus un Modbus/IP adresi.', en: 'Export or document setpoints, PID tuning, pressure sensor ranges, schedules, and IP/Modbus address.' },
        { lv: 'Pārbaudi, vai panelī jau ir E3-DSP ārējais displejs — tas derēs arī jaunajam Ardo!', en: 'Check if panel has an existing E3-DSP external display — it is compatible with Ardo!' },
      ],
    },
    {
      stepNumber: 2,
      title: { lv: '2. Mehāniskā montāža & Spaiļu pārlikšana', en: '2. DIN-Rail Swap & Terminal Remapping' },
      checklist: [
        { lv: 'Atslēdz 24 V barošanu un 230 V sūkņu/sildītāju drošinātājus.', en: 'Isolate 24 V control power and 230 V actuator/pump breakers.' },
        { lv: 'Uzstādi Corrigo Ardo 5.0 (VCA282W-4 / DW-4) uz DIN sliedes.', en: 'Mount Corrigo Ardo 5.0 (VCA282W-4 / DW-4) onto the DIN rail.' },
        { lv: 'Pievieno spailes 1 (G) un 2 (G0), kā arī atjauno pārmetni G -> GDO (50), ja tiek lietotas DO1–DO7 izejas.', en: 'Connect pins 1 (G) and 2 (G0), and install the G -> GDO (50) jumper for DO1–DO7.' },
        { lv: 'Pārliecinies, ka analogās izejas AO1–AO5 zeme nonāk uz spailes 45 (AGnd).', en: 'Land analog output common ground cleanly on pin 45 (AGnd).' },
      ],
      criticalWarning: {
        lv: 'Uzmanību! Vecā E sērijas "GDO" pārmetņa aizmirstīšana ir biežākais iemesls, kāpēc pēc nomaiņas nestrādā ventilatori un sūkņi.',
        en: 'Caution! Forgetting the G -> GDO jumper is the #1 reason fans and pumps fail to start after a controller swap.',
      },
    },
    {
      stepNumber: 3,
      title: { lv: '3. Application Tool konfigurācijas migrācija & Tīkls', en: '3. Application Tool Migration & Network Setup' },
      checklist: [
        { lv: 'Pieslēdz datoru pie Ardo RJ45 Ethernet porta (noklusētā IP parasti 10.0.48.94 vai DHCP).', en: 'Connect laptop to Ardo RJ45 port (default IP 10.0.48.94 or DHCP).' },
        { lv: 'Atver Regin Application Tool, izveido vai importē AHU konfigurāciju un kartē I/O kanālus.', en: 'Open Regin Application Tool, configure AHU functions, and map I/O channels.' },
        { lv: 'Aktivizē Modbus TCP / BACnet/IP vai CLOUDigo attālinātajai uzraudzībai.', en: 'Enable Modbus TCP, BACnet/IP, or CLOUDigo cloud connectivity.' },
        { lv: 'Veic katra kanāla Manual Override testu pirms nodošanas Auto režīmā.', en: 'Perform Manual Override check on every output before switching to Auto.' },
      ],
    },
  ],
  third_party_to_corrigo: [
    {
      stepNumber: 1,
      title: { lv: '1. Cita ražotāja (Siemens / Carel / Danfoss) pirmsdemontāžas audits', en: '1. Third-Party (Siemens / Carel / Danfoss) Pre-Demolition Audit' },
      checklist: [
        { lv: 'Identificē visus esošos temperatūras sensorus: NTC10k (Carel/Danfoss), LG-Ni1000 (Siemens) vai PT100 jānomaina pret PT1000!', en: 'Identify existing sensors: NTC10k (Carel/Danfoss), LG-Ni1000 (Siemens), or PT100 must be swapped for PT1000!' },
        { lv: 'Izmēri spriegumus uz esošajiem izpildmehānismiem: atšķir 24 V vs 230 V vārstus un 0–10 V vs 3-punktu vadību.', en: 'Verify actuator voltages: separate 24 V vs 230 V valves and 0–10 V vs 3-point floating control.' },
        { lv: 'Pārbaudi esošo drošības ķēdi (ugunsdzēsība, termostati) — vai tā pārtrauc kontroliera ieeju (NC) vai tieši kontaktora spoli.', en: 'Inspect safety interlocks (fire, frost) — confirm dry NC contacts before wiring to DI1/DI2.' },
      ],
      criticalWarning: {
        lv: 'Nekad nepieslēdz Siemens/Carel 230 V vārstu vai sūkni tieši pie Corrigo DO bez 24 V starpreleja!',
        en: 'Never wire legacy 230 V valve actuators or pumps directly to Corrigo DO without a 24 V interposing relay!',
      },
    },
    {
      stepNumber: 2,
      title: { lv: '2. Sensoru maiņa & Šunta rezistori (4–20 mA)', en: '2. Sensor Replacement & 4–20 mA Shunt Adaptation' },
      checklist: [
        { lv: 'Nomaini nesaderīgos NTC10k / Ni1000 sensorus pret Regin PT1000 un pārbaudi pretestību ar multimetru.', en: 'Replace incompatible NTC10k / Ni1000 sensors with PT1000 and verify Ω with multimeter.' },
        { lv: 'Esošajiem 4–20 mA spiediena/CO₂ devējiem pievieno 500 Ω precīzijas rezistoru starp UI un AGnd (iegūstot 2–10 V).', en: 'For 4–20 mA transmitters, fit a 500 Ω precision shunt across UI and AGnd (scales as 2–10 V).' },
        { lv: 'Apvieno visu 0–10 V aktīvo devēju barošanas 0 V ar Corrigo G0 / AGnd.', en: 'Bond 0 V power common of all active 0–10 V transmitters to Corrigo G0 / AGnd.' },
      ],
    },
    {
      stepNumber: 3,
      title: { lv: '3. Pārslēgšana uz Corrigo & Pirmā palaišana', en: '3. Cutover to Corrigo & Commissioning' },
      checklist: [
        { lv: 'Pievieno jaunos starprelejus 230 V slodzēm (sūkņi, 3-punktu pievadi vai kontaktori).', en: 'Wire 24 V interposing relays for any 230 V loads (pumps, 3-point actuators, or contactors).' },
        { lv: 'Ielādē Corrigo AHU shēmu caur Application Tool, iestati drošības aizkaves un PID līknes.', en: 'Download Corrigo AHU application via Application Tool, configure delays and PID tuning.' },
        { lv: 'Pārbaudi ugunsdrošības un pretaizsalšanas nostrādi, atverot NC kontaktus reālā testā.', en: 'Physically test Fire Alarm and Frost Trip by opening the NC loop during live test.' },
      ],
    },
  ],
};

export interface ActuatorRetrofitOption {
  id: string;
  label: BilingualText;
  compatibility: 'DIRECT' | 'RELAY_REQUIRED' | 'REPLACE_OR_MODULE';
  summary: BilingualText;
  wiringGuidance: BilingualText;
}

export const ACTUATOR_RETROFIT_OPTIONS: ActuatorRetrofitOption[] = [
  {
    id: 'act-010v-24v',
    label: { lv: '24 V AC/DC modulējošs pievads (0–10 V)', en: '24 V AC/DC Modulating Actuator (0–10 V)' },
    compatibility: 'DIRECT',
    summary: { lv: 'Tieši saderīgs ar Corrigo AO1–AO5', en: 'Directly compatible with Corrigo AO1–AO5' },
    wiringGuidance: {
      lv: 'Barošana no 24 V AC transformatora (G/G0), vadības signāls Y uz AO1..AO5, pievada 0 V savienots ar AGnd (45).',
      en: 'Power from 24 V AC transformer (G/G0), control signal Y to AO1..AO5, actuator 0 V bonded to AGnd (45).',
    },
  },
  {
    id: 'act-3pt-24v',
    label: { lv: '24 V AC 3-punktu (Open/Stop/Close) pievads', en: '24 V AC 3-Point Floating Actuator' },
    compatibility: 'DIRECT',
    summary: { lv: 'Atbalstīts uz divām DO izejām (patērē 2x DO)', en: 'Supported via two DO outputs (consumes 2x DO)' },
    wiringGuidance: {
      lv: 'Pieslēdz "Atvērt" pie DOx un "Aizvērt" pie DOy (kopā ar GDO pārmetni), kopējais vads uz G0. Konfigurē kā "3-point actuator" un ievadi vārsta gājiena laiku (piem., 120 s).',
      en: 'Wire Open to DOx and Close to DOy (with GDO jumper), common to G0. Configure as 3-point in Application Tool and set stroke time (e.g., 120 s).',
    },
  },
  {
    id: 'act-230v-onoff',
    label: { lv: '230 V AC sūknis, kontaktors vai aizbīdņa pievads', en: '230 V AC Pump, Contactor, or Damper Actuator' },
    compatibility: 'RELAY_REQUIRED',
    summary: { lv: 'Obligāti nepieciešams 24 V -> 230 V starprelejs!', en: 'Requires 24 V -> 230 V Interposing Relay!' },
    wiringGuidance: {
      lv: 'Corrigo DO1–DO7 (maks. 0.5 A, 24 V MOSFET) vada 24 V starpreleja spoli (A1->DO, A2->G0). Releja sausais kontakts (11-14) komutē 230 V fāzi uz sūkni vai pievadu.',
      en: 'Corrigo DO1–DO7 (max 0.5 A, 24 V MOSFET) drives the 24 V relay coil (A1->DO, A2->G0). Relay dry contact switches 230 V phase to the load.',
    },
  },
  {
    id: 'act-230v-3pt',
    label: { lv: '230 V AC 3-punktu vārsta pievads (vecs Siemens/Danfoss)', en: '230 V AC 3-Point Valve Actuator (Legacy)' },
    compatibility: 'RELAY_REQUIRED',
    summary: { lv: 'Nepieciešami 2x 24 V starpreleji (vai jāmaina uz 24 V 0–10 V)', en: 'Requires 2x 24 V Interposing Relays (or upgrade to 24 V 0–10 V)' },
    wiringGuidance: {
      lv: 'Ja budžets atļauj, ieteicams nomainīt pret modernu 24 V 0–10 V pievadu (precīzāka PID regulēšana un ietaupa DO kanālus). Citādi liec divus 24 V starprelejus ar savstarpējo bloķēšanu.',
      en: 'Recommended to upgrade to a 24 V 0–10 V actuator for smoother PID control and saving DO channels. Otherwise use two 24 V interposing relays.',
    },
  },
  {
    id: 'act-el-heater',
    label: { lv: 'Elektriskais sildītājs (Kontaktori vs. Regin TTC / Pulser)', en: 'Electric Heater (Contactors vs. Regin TTC / Pulser)' },
    compatibility: 'REPLACE_OR_MODULE',
    summary: { lv: '0–10 V ar TTC/Pulser vai pakāpeniski caur DO starprelejiem', en: '0–10 V via TTC/Pulser or staged via DO interposing relays' },
    wiringGuidance: {
      lv: 'Labākā prakse: AO1 (0–10 V) -> Regin TTC25/40 vai Pulser proporcionālai jaudas regulēšanai. Pakāpju slēgšanai caur 230 V kontaktoriem lieto DO + 24 V starprelejus.',
      en: 'Best practice: AO1 (0–10 V) -> Regin TTC25/40 or Pulser for stepless control. For contactor stages, use DO + 24 V interposing relays.',
    },
  },
];

// === MODULE 5: 10 REALISTIC FIELD TROUBLESHOOTING SCENARIOS ===
export interface MultimeterTest {
  id: string;
  label: BilingualText;
  probePoints: BilingualText;
  reading: string;
  interpretation: BilingualText;
}

export interface TroubleshootingScenario {
  id: string;
  number: number;
  title: BilingualText;
  symptom: BilingualText;
  panelDisplay: string[];
  tests: MultimeterTest[];
  rootCauseOptions: Array<{
    id: string;
    label: BilingualText;
    isCorrect: boolean;
  }>;
  fixOptions: Array<{
    id: string;
    label: BilingualText;
    isCorrect: boolean;
  }>;
  explanation: BilingualText;
}

export const TROUBLESHOOTING_SCENARIOS: TroubleshootingScenario[] = [
  {
    id: 'sc-1',
    number: 1,
    title: { lv: 'Pretaizsalšanas trauksme (Frost Protection Alarm)', en: 'Frost Protection Alarm' },
    symptom: {
      lv: 'Ziemā (-12 °C ārā) AHU pēkšņi apstājas ar A-klases aizsalšanas trauksmi. Ūdens vārsts ir pilnībā vaļā.',
      en: 'In winter (-12 °C outdoor), AHU shuts down with a Class A Frost Alarm. Heating valve is commanded 100% open.',
    },
    panelDisplay: [
      'ALARM: Frost Prot. A',
      'Return Water:  4.2 C',
      'Supply Air:   11.0 C',
      'AO1 Heat:     100 %',
    ],
    tests: [
      {
        id: 't1-24v',
        label: { lv: '24V AC Barošana (G / G0 / GDO)', en: '24V AC Supply (G / G0 / GDO)' },
        probePoints: { lv: 'G (1) pret G0 (2) un GDO (50) pret G0', en: 'G (1) vs G0 (2) and GDO (50) vs G0' },
        reading: '24.3 V AC | GDO: 24.3 V AC',
        interpretation: { lv: 'Kontroliera un DO bloka barošana kārtībā.', en: 'Controller and DO supply power are normal.' },
      },
      {
        id: 't1-ohms',
        label: { lv: 'Ω Sensora pretestība (AI4 atgaitas PT1000)', en: 'Ω Sensor Resistance (AI4 Return PT1000)' },
        probePoints: { lv: 'Atvienots AI4 (14) pret AGnd (15)', en: 'Disconnected AI4 (14) vs AGnd (15)' },
        reading: '1016.4 Ω (≈ 4.2 °C)',
        interpretation: { lv: 'Atgaitas sensors mēra precīzi — ūdens patiešām ir auksts!', en: 'Return PT1000 is accurate — water really is cold!' },
      },
      {
        id: 't1-di',
        label: { lv: 'NC/NO Nepārtrauktība (DI2 kapilārais termostats)', en: 'NC/NO Continuity (DI2 Capillary Stat)' },
        probePoints: { lv: '+C (24) pret DI2 (21)', en: '+C (24) vs DI2 (21)' },
        reading: '24.0 V DC (NC aizvērts)',
        interpretation: { lv: 'Kapilārais termostats nav nostrādājis; trauksmi izraisīja AI4 atgaitas T < 7 °C.', en: 'Capillary stat is closed; alarm tripped from AI4 return water T < 7 °C.' },
      },
      {
        id: 't1-io',
        label: { lv: 'Displeja I/O & Sūkņa pārbaude (DO4)', en: 'Display I/O & Pump Check (DO4)' },
        probePoints: { lv: 'DO4 (54) pret G0 un sūkņa apgriezieni/strāva', en: 'DO4 (54) vs G0 and pump current' },
        reading: 'DO4 = 24.1 V AC, bet sūknis karsts un nekustas (0 A)',
        interpretation: { lv: 'Komanda no Corrigo ir, bet cirkulācijas sūknis nedarbojas vai ir aizķīlējis!', en: 'Corrigo commands pump ON, but pump rotor is seized / breaker tripped!' },
      },
    ],
    rootCauseOptions: [
      { id: 'rc1', label: { lv: 'Bojāts AI4 atgaitas PT1000 sensors', en: 'Faulty AI4 return PT1000 sensor' }, isCorrect: false },
      { id: 'rc2', label: { lv: 'Apstājies vai aizķīlējis sildīšanas cirkulācijas sūknis (nav plūsmas)', en: 'Seized or tripped heating circulation pump (no water flow)' }, isCorrect: true },
      { id: 'rc3', label: { lv: 'Pārrauts ugunsdrošības NC vads uz DI1', en: 'Broken fire alarm NC wire on DI1' }, isCorrect: false },
    ],
    fixOptions: [
      { id: 'fx1', label: { lv: 'Atbloķēt / nomainīt cirkulācijas sūkni, pārbaudīt sūkņa automātslēdzi un atgaisot kaloriferu', en: 'Unseize/replace circulation pump, check pump breaker, and bleed heating coil' }, isCorrect: true },
      { id: 'fx2', label: { lv: 'Samazināt aizsalšanas slieksni no 7 °C uz -5 °C', en: 'Lower frost alarm setpoint from 7 °C to -5 °C' }, isCorrect: false },
      { id: 'fx3', label: { lv: 'Uzlikt pārmetni uz DI2 spailes', en: 'Bridge terminal DI2 with a jumper' }, isCorrect: false },
    ],
    explanation: {
      lv: 'Atgaitas sensors (1016.4 Ω ≈ 4.2 °C) strādā korekti un pierāda reālu atdzišanu, un DO4 dod 24 V komandu, taču sūknis necirkulē silto ūdeni.',
      en: 'The PT1000 return sensor (1016.4 Ω ≈ 4.2 °C) is healthy and DO4 outputs 24 V, proving the circulation pump itself failed to move hot water.',
    },
  },
  {
    id: 'sc-2',
    number: 2,
    title: { lv: 'Pieplūdes sensors rāda +150 °C vai -50 °C', en: 'Supply Air Sensor Reads +150 °C or -50 °C' },
    symptom: {
      lv: 'Pēc kanāla izolēšanas darbiem uz displeja pieplūdes temperatūra lec uz +150.0 °C un dzesēšana/bypass ieslēdzas uz 100%.',
      en: 'After duct insulation work, supply temperature reads +150.0 °C and cooling/bypass goes to 100%.',
    },
    panelDisplay: [
      'ALARM: Sensor Error',
      'Supply Air: +150.0 C',
      'Outdoor:     14.5 C',
      'AO3 Cool:    100 %',
    ],
    tests: [
      {
        id: 't2-ohms',
        label: { lv: 'Ω Sensora pretestība (AI1 pieplūdes PT1000)', en: 'Ω Sensor Resistance (AI1 Supply PT1000)' },
        probePoints: { lv: 'Atvienoti vadi no AI1 (10) un AGnd (12)', en: 'Disconnected leads from AI1 (10) & AGnd (12)' },
        reading: 'OL (∞ Ω — bezgalīga pretestība)',
        interpretation: { lv: 'Ķēde ir pārrauta (Open Circuit)! Pie +150 °C PT1000 būtu jābūt ~1573 Ω.', en: 'Open circuit! A real +150 °C PT1000 would read ~1573 Ω, whereas OL means broken wire.' },
      },
      {
        id: 't2-24v',
        label: { lv: '24V AC Barošana', en: '24V AC Supply' },
        probePoints: { lv: 'G (1) pret G0 (2)', en: 'G (1) vs G0 (2)' },
        reading: '24.1 V AC',
        interpretation: { lv: 'Barošana normā.', en: 'Supply voltage normal.' },
      },
      {
        id: 't2-io',
        label: { lv: 'Displeja I/O statuss', en: 'Display I/O Status' },
        probePoints: { lv: 'Inputs -> AI1 Raw Value', en: 'Inputs -> AI1 Raw Value' },
        reading: 'AI1 = Open / > 2500 Ω -> +150.0 °C',
        interpretation: { lv: 'Kontrolieris darbojas pareizi un uzrāda sensora pārrāvuma kodu.', en: 'Controller correctly flags open-circuit sensor fault.' },
      },
    ],
    rootCauseOptions: [
      { id: 'rc1', label: { lv: 'Pārrauts vai atvienojies PT1000 sensora kabelis (Open Circuit)', en: 'Broken or disconnected PT1000 sensor wire (Open Circuit)' }, isCorrect: true },
      { id: 'rc2', label: { lv: 'Īssavienojums sensora kabelī (dotu -50 °C / < 500 Ω)', en: 'Short circuit in sensor cable (would read -50 °C / < 500 Ω)' }, isCorrect: false },
      { id: 'rc3', label: { lv: 'Reāli pārkarsis sildītājs līdz 150 °C', en: 'Heater actually overheated to 150 °C' }, isCorrect: false },
    ],
    fixOptions: [
      { id: 'fx1', label: { lv: 'Atrast un savienot pārrauto vadu / pievilkt spaili AI1–AGnd, pārliecinoties par ~1080 Ω pie istabas T', en: 'Repair broken wire / tighten AI1–AGnd terminal and confirm ~1080 Ω at room temp' }, isCorrect: true },
      { id: 'fx2', label: { lv: 'Nomainīt kontroliera programmatūru', en: 'Reflash controller firmware' }, isCorrect: false },
      { id: 'fx3', label: { lv: 'Pievienot 500 Ω rezistoru paralēli AI1', en: 'Add a 500 Ω resistor across AI1' }, isCorrect: false },
    ],
    explanation: {
      lv: 'PT1000 pārrāvums (OL / ∞ Ω) Corrigo sistēmā parādās kā maksimālā robeža (~ +150 °C), savukārt īssavienojums (< 500 Ω) parādās kā ~ -50 °C.',
      en: 'An open-circuit PT1000 (OL) drives Corrigo to +150 °C, whereas a short circuit (< 500 Ω) drives it to -50 °C.',
    },
  },
  {
    id: 'sc-3',
    number: 3,
    title: { lv: '0–10 V sildīšanas vārsts iestrēdzis pie 0% vai 100%', en: '0–10 V Heating Valve Stuck at 0% or 100%' },
    symptom: {
      lv: 'Displejs rāda sildīšanas pieprasījumu 45%, bet vārsta kāts paliek uz 100% vai nereaģē un istabā ir pārāk karsti.',
      en: 'Controller shows 45% heating demand, yet the valve actuator stays at 100% or fails to track.',
    },
    panelDisplay: [
      'Supply Air:   29.8 C',
      'Setpoint:     21.0 C',
      'AO1 Heat:     45.0 %',
      'Mode:         Auto',
    ],
    tests: [
      {
        id: 't3-010v',
        label: { lv: '0–10 V DC Signāls (uz AO1 pret AGnd)', en: '0–10 V DC Signal (AO1 vs AGnd)' },
        probePoints: { lv: 'AO1 (40) pret AGnd (45) uz kontroliera', en: 'AO1 (40) vs AGnd (45) on controller' },
        reading: '4.50 V DC (pie 45% komandas)',
        interpretation: { lv: 'Kontrolieris dod korektu 4.5 V signālu.', en: 'Controller output stage is working properly (4.5 V DC).' },
      },
      {
        id: 't3-act-gnd',
        label: { lv: '0–10 V DC uz paša pievada spailēm (Y pret ⊥)', en: '0–10 V DC at Actuator Terminals (Y vs ⊥)' },
        probePoints: { lv: 'Pievada spaile Y pret pievada ⊥ (un pievada ⊥ pret AGnd)', en: 'Actuator Y vs Actuator ⊥ (and Actuator ⊥ vs AGnd)' },
        reading: 'Y-⊥ = 9.9 V DC (peldošs!) | ⊥ pret AGnd = 14.2 V AC nobīde!',
        interpretation: { lv: 'Nav kopējas zemes atsauces (trūkst savienojuma starp pievada 0 V/⊥ un Corrigo AGnd/G0)!', en: 'Missing common ground reference between actuator 0 V and Corrigo AGnd/G0!' },
      },
      {
        id: 't3-24v',
        label: { lv: '24V AC Barošana pie pievada', en: '24V AC Supply at Actuator' },
        probePoints: { lv: 'Pievada G pret G0', en: 'Actuator G vs G0' },
        reading: '24.2 V AC',
        interpretation: { lv: 'Pievads saņem 24 V barošanu, bet tas barots no cita transformatora bez kopējas G0.', en: 'Actuator is powered from a separate transformer without shared G0.' },
      },
    ],
    rootCauseOptions: [
      { id: 'rc1', label: { lv: 'Trūkst kopējā zemes atsauce (G0 / AGnd) starp kontrolieri un pievadu', en: 'Missing common ground reference (G0 / AGnd) between controller and actuator' }, isCorrect: true },
      { id: 'rc2', label: { lv: 'Kontrolieris atstāts Manual režīmā', en: 'Controller left in Manual mode' }, isCorrect: false },
      { id: 'rc3', label: { lv: 'Pārdedzis DO1 drošinātājs', en: 'Blown DO1 fuse' }, isCorrect: false },
    ],
    fixOptions: [
      { id: 'fx1', label: { lv: 'Savienot pievada 0 V (G0/⊥) ar Corrigo AGnd (45) / G0, lai 0–10 V signālam būtu kopēja atsauce', en: 'Bond actuator 0 V (G0/⊥) to Corrigo AGnd (45) / G0 for a shared 0–10 V reference' }, isCorrect: true },
      { id: 'fx2', label: { lv: 'Samainīt vietām pievada 24 V vadus (G un G0) neapvienojot AGnd', en: 'Swap actuator 24 V leads without bonding AGnd' }, isCorrect: false },
      { id: 'fx3', label: { lv: 'Nomainīt PT1000 sensoru', en: 'Replace PT1000 sensor' }, isCorrect: false },
    ],
    explanation: {
      lv: 'Kad pievadam ir atsevišķs barošanas transformators bez kopējas G0/AGnd saites, starp pievada zemi un kontrolieri rodas sprieguma potenciālu starpība, un 0–10 V ieeja piesātinās pie ~10 V.',
      en: 'Without a shared G0/AGnd reference between separate 24 V transformers, floating potential saturates the 0–10 V input to 10 V (100%).',
    },
  },
  {
    id: 'sc-4',
    number: 4,
    title: { lv: 'AHU nestartē, aktīva Ugunsdrošības trauksme', en: 'AHU Won’t Start, Fire Alarm Active' },
    symptom: {
      lv: 'Jaunā montāžā uz darba galda vai objektā iekārta atsakās ieslēgties. Ekrānā deg Fire Alarm, lai gan ugunsgrēka nav.',
      en: 'During bench commissioning or initial startup, unit refuses to run. Display shows Fire Alarm with no actual fire.',
    },
    panelDisplay: [
      'ALARM: Fire Alarm A',
      'Run Mode:  Stopped',
      'DI1 Fire:  Open (0)',
      'Fans:      0 %',
    ],
    tests: [
      {
        id: 't4-di',
        label: { lv: 'NC/NO Nepārtrauktība (DI1 Ugunsdrošība)', en: 'NC/NO Continuity (DI1 Fire Input)' },
        probePoints: { lv: 'Spaile +C (24) pret DI1 (20)', en: 'Terminal +C (24) vs DI1 (20)' },
        reading: '24.0 V DC starp +C un DI1 (ķēde vaļā!)',
        interpretation: { lv: 'Uz DI1 nepienāk +24 V no +C — ugunsdrošības NC cilpa ir atvērta vai nav uzlikts pārmetnis.', en: 'DI1 does not receive +24 V from +C — NC fire loop is open or missing jumper.' },
      },
      {
        id: 't4-24v',
        label: { lv: '24V AC Barošana', en: '24V AC Supply' },
        probePoints: { lv: 'G (1) pret G0 (2)', en: 'G (1) vs G0 (2)' },
        reading: '24.0 V AC',
        interpretation: { lv: 'Barošana kārtībā.', en: 'Power supply OK.' },
      },
    ],
    rootCauseOptions: [
      { id: 'rc1', label: { lv: 'Atvērta NC ugunsdrošības cilpa (nav savienots +C ar DI1 vai uguns relejs bez barošanas)', en: 'Open NC fire alarm loop (+C to DI1 open or missing bench jumper)' }, isCorrect: true },
      { id: 'rc2', label: { lv: 'Nostrādājis filtra presostats DI5', en: 'Clogged filter switch tripped on DI5' }, isCorrect: false },
      { id: 'rc3', label: { lv: 'Nepareiza Modbus adrese', en: 'Incorrect Modbus Slave ID' }, isCorrect: false },
    ],
    fixOptions: [
      { id: 'fx1', label: { lv: 'Pievienot ugunsdrošības sistēmas NC kontaktu starp +C (24) un DI1 (20) (vai pagaidu pārmetni tikai galda testam)', en: 'Wire the building fire system NC contact between +C (24) and DI1 (20) (or jumper for bench test only)' }, isCorrect: true },
      { id: 'fx2', label: { lv: 'Mainīt DI1 loģiku uz NO pastāvīgi objektā', en: 'Change DI1 logic permanently to NO on a live site' }, isCorrect: false },
      { id: 'fx3', label: { lv: 'Pievienot 230 V fāzi pie DI1', en: 'Apply 230 V mains to DI1' }, isCorrect: false },
    ],
    explanation: {
      lv: 'Corrigo ugunsdrošības ieeja DI1 izmanto fail-safe NC (Normally Closed) loģiku: kad +24 V no +C pazūd (pārrāvums vai ugunsgrēks), iekārta bloķējas.',
      en: 'DI1 uses fail-safe NC logic: losing the +24 V return from +C immediately locks out the AHU.',
    },
  },
  {
    id: 'sc-5',
    number: 5,
    title: { lv: 'Ventilatora kļūda pēc 30 sekundēm (Fan Fault)', en: 'Fan Fault Alarm After 30 Seconds' },
    symptom: {
      lv: 'Iekārta uzsāk darbu, ventilators šķietami griežas, bet pēc ~30 sekundēm izlec "Supply Fan Fault" un AHU izslēdzas.',
      en: 'AHU starts and fan begins spinning, but after ~30 seconds "Supply Fan Fault" trips the unit.',
    },
    panelDisplay: [
      'ALARM: Sup.Fan Fault',
      'DO1 Fan:   ON (1)',
      'DI3 Flow:  OFF (0)',
      'Delay:     0 s left',
    ],
    tests: [
      {
        id: 't5-di',
        label: { lv: 'NC/NO Nepārtrauktība (DI3 ΔP presostats)', en: 'NC/NO Continuity (DI3 ΔP Switch)' },
        probePoints: { lv: 'Presostata kontakti darbības laikā', en: 'Pressure switch contacts while fan runs' },
        reading: 'Kontakts paliek atvērts (∞ Ω); silikona caurulīte "-" norauta no sprauslas',
        interpretation: { lv: 'ΔP presostats nesaņem spiediena starpību, jo atvienojusies impulsa caurulīte (vai aizsērējis filtrs/VFD kļūda).', en: 'ΔP switch sees zero differential pressure because the pressure tube detached!' },
      },
      {
        id: 't5-010v',
        label: { lv: '0–10 V DC Signāls uz ventilatoru (AO4)', en: '0–10 V DC Fan Speed (AO4)' },
        probePoints: { lv: 'AO4 (43) pret AGnd (45)', en: 'AO4 (43) vs AGnd (45)' },
        reading: '6.8 V DC (68%)',
        interpretation: { lv: 'Ātruma komanda ir normāla.', en: 'Speed reference signal is normal.' },
      },
    ],
    rootCauseOptions: [
      { id: 'rc1', label: { lv: 'Atvienojusies ΔP presostata spiediena caurulīte — DI3 plūsmas kontakts neaizvērās 30 s laikā', en: 'Detached ΔP switch pressure tube — DI3 airflow contact never closed within 30 s' }, isCorrect: true },
      { id: 'rc2', label: { lv: 'Bojāts āra temperatūras sensors AI2', en: 'Faulty outdoor temperature sensor AI2' }, isCorrect: false },
      { id: 'rc3', label: { lv: 'Pārāk īss I-laiks PID regulatorā', en: 'PID Integral time too short' }, isCorrect: false },
    ],
    fixOptions: [
      { id: 'fx1', label: { lv: 'Uzmaukt un nostiprināt "+" un "-" spiediena caurulītes uz ΔP presostata, pārbaudīt spiediena slieksni (Pa) un kvitēt trauksmi', en: 'Reconnect and clamp + / - pressure tubing on the ΔP switch, verify Pa threshold, and reset alarm' }, isCorrect: true },
      { id: 'fx2', label: { lv: 'Atslēgt DI3 plūsmas kontroli pavisam', en: 'Disable DI3 airflow monitoring completely' }, isCorrect: false },
      { id: 'fx3', label: { lv: 'Pārslēgt AO4 uz 0 V', en: 'Set AO4 to 0 V' }, isCorrect: false },
    ],
    explanation: {
      lv: 'Corrigo vienmēr gaida plūsmas apstiprinājumu uz DI3 (parasti ~30 s palaišanas aizkave). Norauta caurulīte, aizsērējis filtrs vai izslēgts VFD neļauj DI3 aizvērties.',
      en: 'Corrigo expects DI3 airflow confirmation within the ~30 s startup delay. Detached tubing, clogged filters, or VFD trips prevent DI3 from closing.',
    },
  },
  {
    id: 'sc-6',
    number: 6,
    title: { lv: 'Zema siltuma atgūšanas efektivitāte (Heat Recovery)', en: 'Low Heat Recovery Efficiency' },
    symptom: {
      lv: 'Ārā -5 °C, nosūce +22 °C, bet aiz rotora gaisa temperatūra ir tikai -3 °C. Rotoram rāda 100% pieprasījumu.',
      en: 'Outdoor is -5 °C, extract +22 °C, yet supply air after rotor is only -3 °C despite 100% rotor command.',
    },
    panelDisplay: [
      'Outdoor:   -5.0 C',
      'Extract:   22.0 C',
      'AO2 Rotor: 100 %',
      'ALARM: Exchanger Eff',
    ],
    tests: [
      {
        id: 't6-010v',
        label: { lv: '0–10 V DC Rotora vadība (AO2)', en: '0–10 V DC Rotor Speed (AO2)' },
        probePoints: { lv: 'AO2 (41) pret AGnd (45)', en: 'AO2 (41) vs AGnd (45)' },
        reading: '9.95 V DC (100%)',
        interpretation: { lv: 'Kontrolieris dod pilnu ātruma signālu rotora piedziņai.', en: 'Controller commands full rotor speed.' },
      },
      {
        id: 't6-io',
        label: { lv: 'Displeja I/O & Mehāniskā apskate (DI6)', en: 'Display I/O & Mechanical Inspection (DI6)' },
        probePoints: { lv: 'DI6 rotora griešanās sensors un pārbaude agregātā', en: 'DI6 rotation pickup & physical wheel check' },
        reading: 'Motors griežas, bet DI6 impulsi = 0 (pārplīsusi rotora piedziņas siksna!)',
        interpretation: { lv: 'Piedziņas motors griežas tukšgaitā, jo siksna ir pārtrūkusi un pats siltummainis stāv.', en: 'Drive motor spins freely, but snapped drive belt leaves the wheel stationary!' },
      },
    ],
    rootCauseOptions: [
      { id: 'rc1', label: { lv: 'Pārplīsusi rotora piedziņas siksna (vai izslēdzies rotora VFD)', en: 'Broken rotary wheel drive belt (or tripped rotor VFD)' }, isCorrect: true },
      { id: 'rc2', label: { lv: 'Pārāk liels CO₂ līmenis telpā', en: 'High room CO₂ concentration' }, isCorrect: false },
      { id: 'rc3', label: { lv: 'Sajaukti G un G0 vadi barošanā', en: 'Reversed G and G0 supply wires' }, isCorrect: false },
    ],
    fixOptions: [
      { id: 'fx1', label: { lv: 'Nomainīt rotora piedziņas siksnu, pārbaudīt magnētiskā DI6 sensora attālumu (2–4 mm) un notestēt griešanos', en: 'Replace rotor drive belt, verify DI6 proximity sensor gap (2–4 mm), and test rotation' }, isCorrect: true },
      { id: 'fx2', label: { lv: 'Palielināt AO2 spriegumu uz 24 V', en: 'Increase AO2 output to 24 V' }, isCorrect: false },
      { id: 'fx3', label: { lv: 'Apmainīt vietām AI1 un AI3 sensorus', en: 'Swap AI1 and AI3 sensors' }, isCorrect: false },
    ],
    explanation: {
      lv: 'Kad AO2 ir 10 V un temperatūra aiz rotora nepaceļas, bet DI6 nesaņem impulsus, klasiskais cēlonis ir pārplīsusi rotora siksna vai VFD trauksme.',
      en: 'With AO2 at 10 V, no thermal rise across the wheel, and zero pulses on DI6, a snapped belt or tripped rotor drive is the root cause.',
    },
  },
  {
    id: 'sc-7',
    number: 7,
    title: { lv: 'Pieplūdes temperatūra svārstās +/- 5 °C (Hunting)', en: 'Supply Temp Hunting +/- 5 °C Continuously' },
    symptom: {
      lv: 'Ūdens sildītāja vārsts nepārtraukti "zāģē" no 0% līdz 100% ik pēc 2 minūtēm; pieplūde svārstās starp 16 °C un 26 °C.',
      en: 'Heating valve continuously cycles 0% to 100% every 2 minutes; supply air oscillates between 16 °C and 26 °C.',
    },
    panelDisplay: [
      'Supply: 16.2 <-> 25.8',
      'Setpoint:  21.0 C',
      'P-band:     2.0 C',
      'I-time:    15 s',
    ],
    tests: [
      {
        id: 't7-io',
        label: { lv: 'Displeja PID & Vārsta reakcijas diagnostika', en: 'Display PID & Valve Response Diagnostics' },
        probePoints: { lv: 'Controller -> Temp -> P-band / I-time un vārsta Kvs', en: 'Controller -> Temp -> P-band / I-time & Valve Kvs' },
        reading: 'P-band = 2.0 K (ļoti šaurs!), I-time = 15 s (pārāk agresīvs!); sensors strādā korekti',
        interpretation: { lv: 'Pārāk šaura P-josla un īss I-laiks (vai pārmērīgs vārsta Kvs) liek PID cilpai rezonēt.', en: 'Overly narrow P-band and fast I-time (often worsened by oversized Kvs) cause PID oscillation.' },
      },
      {
        id: 't7-ohms',
        label: { lv: 'Ω Sensora pārbaude (AI1)', en: 'Ω Sensor Check (AI1)' },
        probePoints: { lv: 'AI1 pret AGnd', en: 'AI1 vs AGnd' },
        reading: '1081.8 Ω (21.0 °C vidēji, bez lēcieniem)',
        interpretation: { lv: 'Sensors ir precīzs, problēma nav elektriskos traucējumos.', en: 'Sensor reading is clean; not an electrical noise fault.' },
      },
    ],
    rootCauseOptions: [
      { id: 'rc1', label: { lv: 'Pārāk agresīvi PID iestatījumi (šaurs P-band 2 °C / īss I-time 15 s) un/vai pārdimensionēts vārsts', en: 'Aggressive PID tuning (narrow P-band 2 °C / short I-time 15 s) and/or oversized valve' }, isCorrect: true },
      { id: 'rc2', label: { lv: 'Atvienots RS485 terminācijas rezistors', en: 'Missing RS485 termination resistor' }, isCorrect: false },
      { id: 'rc3', label: { lv: 'Nepareiza diennakts laika programma', en: 'Wrong time channel schedule' }, isCorrect: false },
    ],
    fixOptions: [
      { id: 'fx1', label: { lv: 'Paplašināt P-band (piem., uz 15–30 °C) un palielināt I-time (piem., uz 120–240 s), pārbaudīt vārsta Kvs/spiedienu', en: 'Widen P-band (e.g. 15–30 °C) and increase I-time (e.g. 120–240 s); verify valve Kvs' }, isCorrect: true },
      { id: 'fx2', label: { lv: 'Samazināt P-band uz 0.5 °C', en: 'Reduce P-band to 0.5 °C' }, isCorrect: false },
      { id: 'fx3', label: { lv: 'Atslēgt sildīšanas sūkni', en: 'Turn off heating circulation pump' }, isCorrect: false },
    ],
    explanation: {
      lv: 'Šaurs P-band nozīmē milzīgu pastiprinājumu (1 °C kļūda = 50% vārsta kustība). HVAC gaisa kanālos standarta P-band ir ~15–30 K un I-time ~120–240 s.',
      en: 'A 2 K P-band gives extreme gain (1 K error moves the valve 50%). Typical AHU supply loops require P-band 15–30 K and I-time 120–240 s.',
    },
  },
  {
    id: 'sc-8',
    number: 8,
    title: { lv: 'Nav BMS komunikācijas (Modbus RTU Timeout)', en: 'No BMS Communication (Modbus RTU Timeout)' },
    symptom: {
      lv: 'BMS displejā AHU ir "Offline". Corrigo RS485 TX diode mirgo, bet RX atbildes nav vai ir CRC kļūdas.',
      en: 'BMS shows AHU "Offline". Corrigo RS485 TX LED flashes or BMS polls fail with timeouts / CRC errors.',
    },
    panelDisplay: [
      'Port1: Modbus RTU',
      'Addr: 12  Baud: 9600',
      'Parity: Even  Stop:1',
      'BMS Bus: 19200 None',
    ],
    tests: [
      {
        id: 't8-io',
        label: { lv: 'Komunikācijas parametru & Polaritātes pārbaude (Port 1)', en: 'Comm Parameter & Polarity Check (Port 1)' },
        probePoints: { lv: 'Spailes 60 (A) / 61 (B) un displeja Settings -> Port 1', en: 'Pins 60 (A) / 61 (B) and Settings -> Port 1' },
        reading: 'Corrigo: 9600 / Even | BMS Master: 19200 / None; galā trūkst 120 Ω rezistora',
        interpretation: { lv: 'Nesakrīt Baud rate un Parity, kā arī garajā līnijā trūkst 120 Ω terminācija (vai sajaukta A/B polaritāte).', en: 'Baud rate and Parity mismatch between Corrigo and BMS, plus missing 120 Ω bus termination.' },
      },
      {
        id: 't8-24v',
        label: { lv: '24V AC Barošana', en: '24V AC Supply' },
        probePoints: { lv: 'G (1) pret G0 (2)', en: 'G (1) vs G0 (2)' },
        reading: '24.0 V AC',
        interpretation: { lv: 'Barošana OK.', en: 'Power OK.' },
      },
    ],
    rootCauseOptions: [
      { id: 'rc1', label: { lv: 'Modbus RTU parametru nesakritība (Baud/Parity), apgriezta A/B polaritāte vai trūkstošs 120 Ω terminācijas rezistors', en: 'Modbus RTU Baud/Parity mismatch, swapped A/B polarity, or missing 120 Ω termination resistor' }, isCorrect: true },
      { id: 'rc2', label: { lv: 'Nepareizs K-faktors gaisa plūsmai', en: 'Incorrect airflow K-factor' }, isCorrect: false },
      { id: 'rc3', label: { lv: 'Trūkst GDO pārmetnis', en: 'Missing GDO jumper' }, isCorrect: false },
    ],
    fixOptions: [
      { id: 'fx1', label: { lv: 'Saskaņot Slave ID, Baud rate un Parity abos galos, pārbaudīt A(+)/B(-) polaritāti un uzstādīt 120 Ω termināciju līnijas galos', en: 'Match Slave ID, Baud, and Parity on both ends, verify A(+)/B(-) polarity, and fit 120 Ω termination' }, isCorrect: true },
      { id: 'fx2', label: { lv: 'Savienot RS485 A ar G0 spaili', en: 'Tie RS485 A directly to G0' }, isCorrect: false },
      { id: 'fx3', label: { lv: 'Mainīt PT1000 sensoru uz NTC10k', en: 'Swap PT1000 for NTC10k' }, isCorrect: false },
    ],
    explanation: {
      lv: 'RS485 Modbus RTU prasa 100% vienādu Baud rate, Parity un Stop bitus, pareizu A/B polaritāti un 120 Ω terminācijas rezistorus abos kopnes galos.',
      en: 'Modbus RTU requires identical Baud, Parity, and Stop bits, proper A/B polarity, and 120 Ω termination at bus ends.',
    },
  },
  {
    id: 'sc-9',
    number: 9,
    title: { lv: 'Iekārta neatjauno darbu pēc elektrības pazušanas', en: 'Unit Fails to Restart After Power Outage' },
    symptom: {
      lv: 'Pēc īsa strāvas pārrāvuma ēkā kontrolieris ieslēdzas, taču AHU paliek dīkstāvē un neatsāk ventilāciju.',
      en: 'After a brief building power outage, controller powers back up, yet the AHU remains idle.',
    },
    panelDisplay: [
      'ALARM: Manual Reset!',
      'Mode:   Off / Blocked',
      'Last Event: PwrFail',
      'Time:   00:02 (Lost?)',
    ],
    tests: [
      {
        id: 't9-24v',
        label: { lv: '24V AC Barošana', en: '24V AC Supply' },
        probePoints: { lv: 'G (1) pret G0 (2)', en: 'G (1) vs G0 (2)' },
        reading: '24.2 V AC',
        interpretation: { lv: 'Barošana atjaunota un stabila.', en: 'Supply voltage is restored and stable.' },
      },
      {
        id: 't9-io',
        label: { lv: 'Displeja Trauksmes & Konfigurācijas atmiņa', en: 'Display Alarms & Config Memory' },
        probePoints: { lv: 'ALARM poga & System -> Mode / Time', en: 'ALARM key & System -> Mode / Time' },
        reading: 'Aktīva A-klases trauksme ar manuālu kvitēšanu (piem., sūkņa/plūsmas trauksme no pārrāvuma) vai nesaglabātas izmaiņas',
        interpretation: { lv: 'A-klases bloķējoša trauksme prasa manuālu kvitēšanu uz displeja/Web, vai iestatījums netika saglabāts flash atmiņā.', en: 'Latching Class-A alarm requires manual reset, or settings were left in RAM without saving.' },
      },
    ],
    rootCauseOptions: [
      { id: 'rc1', label: { lv: 'Aktīva bloķējoša trauksme ar manuālu atiestatīšanu un/vai atmiņā nesaglabāts Auto režīms', en: 'Latching alarm requiring manual reset and/or unsaved Auto mode configuration' }, isCorrect: true },
      { id: 'rc2', label: { lv: 'Bojāts RJ45 Ethernet kabelis', en: 'Damaged RJ45 Ethernet cable' }, isCorrect: false },
      { id: 'rc3', label: { lv: 'Nepareizs CO₂ devēja mērogs', en: 'Wrong CO₂ scaling' }, isCorrect: false },
    ],
    fixOptions: [
      { id: 'fx1', label: { lv: 'Nospied ALARM -> Reset, pārbaudi iekšējo pulksteni/režīmu (Auto) un saglabā konfigurāciju Application Tool', en: 'Press ALARM -> Reset, verify RTC clock/Auto mode, and save configuration to flash via Application Tool' }, isCorrect: true },
      { id: 'fx2', label: { lv: 'Atvienot bateriju un izdzēst projektu', en: 'Remove internal battery and wipe project' }, isCorrect: false },
      { id: 'fx3', label: { lv: 'Iestatīt Manual 0% uz visām izejām', en: 'Force all outputs to Manual 0%' }, isCorrect: false },
    ],
    explanation: {
      lv: 'Strāvas pazušanas brīdī ventilatora vai sildītāja plūsma pazūd pirms kontroliera, radot bloķējošu trauksmi (Manual Reset), vai arī pirms tam Auto režīms netika korekti saglabāts.',
      en: 'Power dips often latch a manual-reset Class-A alarm (fan/heater interlock) or revert unsaved RAM settings.',
    },
  },
  {
    id: 'sc-10',
    number: 10,
    title: { lv: 'Elektriskais sildītājs nesilda (Electric Heater Not Heating)', en: 'Electric Heater Not Heating' },
    symptom: {
      lv: 'Pieplūdes gaisa temperatūra krītas līdz 12 °C, kontrolieris dod 100% pieprasījumu uz AO1 (TTC/Pulser), bet kanāla sildītājs ir auksts.',
      en: 'Supply air drops to 12 °C, controller outputs 100% on AO1 (TTC/Pulser), yet the electric duct heater remains cold.',
    },
    panelDisplay: [
      'Supply Air:   12.1 C',
      'Setpoint:     21.0 C',
      'AO1 El.Heat:  100 %',
      'DI2 Overheat: 0 (Trip)',
    ],
    tests: [
      {
        id: 't10-010v',
        label: { lv: '0–10 V DC Signāls uz TTC/Pulser (AO1)', en: '0–10 V DC Signal to TTC/Pulser (AO1)' },
        probePoints: { lv: 'AO1 (40) pret AGnd (45)', en: 'AO1 (40) vs AGnd (45)' },
        reading: '10.0 V DC (pieprasījums ir!)',
        interpretation: { lv: 'Kontrolieris pieprasa maksimālu jaudu.', en: 'Controller commands full 10 V heating.' },
      },
      {
        id: 't10-di',
        label: { lv: 'NC/NO Nepārtrauktība (Sildītāja pārkaršanas termostats)', en: 'NC/NO Continuity (Manual Overheat Klixon)' },
        probePoints: { lv: 'Sildītāja drošības termostata NC kontakti & DI2', en: 'Heater safety thermostat NC contacts & DI2' },
        reading: '∞ Ω (Atvērts! Pārkaršanas termostats izsists pēc iepriekšējas straujas apstāšanās)',
        interpretation: { lv: 'Manuāli atiestatāmais pārkaršanas termostats (Klixon / ~120 °C) ir nostrādājis un pārtraucis ķēdi!', en: 'Manual-reset overheat safety thermostat tripped and broke the interlock circuit!' },
      },
    ],
    rootCauseOptions: [
      { id: 'rc1', label: { lv: 'Nostrādājis elektriskā sildītāja manuāli atiestatāmais pārkaršanas termostats (vai trūkst plūsmas bloķējuma signāla)', en: 'Tripped manual-reset electric heater overheat thermostat (or missing airflow interlock)' }, isCorrect: true },
      { id: 'rc2', label: { lv: 'Pārāk mazs sildītāja P-band', en: 'P-band too narrow' }, isCorrect: false },
      { id: 'rc3', label: { lv: 'Nepareizi pieslēgts CO₂ sensors uz UI3', en: 'CO₂ sensor miswired on UI3' }, isCorrect: false },
    ],
    fixOptions: [
      { id: 'fx1', label: { lv: 'Pārbaudīt gaisa plūsmu / ventilatoru dzesēšanas izskrējienu (run-on timer 3–5 min), atiestatīt sarkano RESET pogu uz sildītāja korpusa un kvitēt trauksmi', en: 'Verify airflow & fan cool-down run-on timer (3–5 min), press manual RESET button on heater housing, and clear alarm' }, isCorrect: true },
      { id: 'fx2', label: { lv: 'Izņemt pārkaršanas termostatu no ķēdes (bīstami!)', en: 'Bypass the overheat thermostat permanently (unsafe!)' }, isCorrect: false },
      { id: 'fx3', label: { lv: 'Samazināt āra gaisa temperatūras kompensāciju', en: 'Lower outdoor compensation curve' }, isCorrect: false },
    ],
    explanation: {
      lv: 'Elektriskajiem sildītājiem pēc izslēgšanās OBLIGĀTI nepieciešama ventilatoru dzesēšanas aizkave (fan run-on). Ja tā ir par īsu vai pazūd strāva, nostrādā manuālais pārkaršanas termostats.',
      en: 'Electric heaters require fan cool-down run-on after heating stops; otherwise residual heat trips the manual-reset overheat Klixon.',
    },
  },
];

// === CERTIFICATION EXAM QUESTION BANK (20 QUESTIONS -> 15 RANDOMIZED PER ATTEMPT) ===
export interface ExamQuestion {
  id: string;
  category: 'WIRING' | 'RETROFIT' | 'COMMISSIONING' | 'TROUBLESHOOTING';
  question: BilingualText;
  options: BilingualText[];
  correctIndex: number;
  explanation: BilingualText;
}

export const CERTIFICATION_QUESTION_BANK: ExamQuestion[] = [
  {
    id: 'q1',
    category: 'WIRING',
    question: {
      lv: 'Kāda loģika OBLIGĀTI jāizmanto Ugunsdrošības trauksmes (DI1) un Kapilārā pretaizsalšanas termostata (DI2) ieejām?',
      en: 'Which contact logic MUST be used for Fire Alarm (DI1) and Capillary Frost Protection (DI2) inputs?',
    },
    options: [
      { lv: 'NO (Normally Open — normāli atvērts)', en: 'NO (Normally Open)' },
      { lv: 'NC (Normally Closed — normāli aizvērts)', en: 'NC (Normally Closed)' },
      { lv: '0–10 V analogais signāls', en: '0–10 V analog signal' },
      { lv: '230 V AC fāzes tiešais signāls', en: 'Direct 230 V AC mains signal' },
    ],
    correctIndex: 1,
    explanation: {
      lv: 'NC (Normally Closed) nodrošina fail-safe darbību: vada pārrāvuma vai spailes atslābšanas gadījumā iekārta droši apstājas.',
      en: 'NC ensures fail-safe operation: a broken wire immediately opens the loop and stops the AHU.',
    },
  },
  {
    id: 'q2',
    category: 'WIRING',
    question: {
      lv: 'Kas notiek, ja aktīvajam 0–10 V devējam vai pievadam nav savienota kopējā zeme (AGnd / G0) ar Corrigo kontrolieri?',
      en: 'What happens if an active 0–10 V transmitter or actuator does not share a common ground (AGnd / G0) with Corrigo?',
    },
    options: [
      { lv: 'Signāls peldēs vai piesātināsies pie ~10 V', en: 'The signal will float or saturate at ~10 V' },
      { lv: 'Kontrolieris automātiski pārslēgsies uz PT1000', en: 'Controller auto-switches to PT1000' },
      { lv: 'Ieslēgsies Modbus RTU terminācija', en: 'Modbus RTU termination turns on' },
      { lv: 'Nekas nemainīsies, jo 0–10 V ir bezpotenciāla cilpa', en: 'Nothing changes; 0–10 V is isolated' },
    ],
    correctIndex: 0,
    explanation: {
      lv: '0–10 V DC ir spriegums pret atsauces punktu. Bez kopēja G0/AGnd potenciāli peld un vārsts/rādījums aiziet uz 10 V.',
      en: '0–10 V DC is measured relative to ground. Without shared AGnd/G0, potential floats and reads/drives ~10 V.',
    },
  },
  {
    id: 'q3',
    category: 'WIRING',
    question: {
      lv: 'Kāpēc pēc Corrigo uzstādīšanas neviena digitālā izeja (DO1–DO7) neieslēdz 24 V relejus, lai gan displejā redzams ON?',
      en: 'Why would DO1–DO7 fail to energize 24 V relays even when the display shows them ON?',
    },
    options: [
      { lv: 'Nav pievienots 24 V pārmetnis no G (1) uz GDO (50)', en: 'Missing 24 V jumper from G (1) to GDO (50)' },
      { lv: 'Nav pievienots Ethernet kabelis', en: 'Ethernet cable is unplugged' },
      { lv: 'AI1 sensors rāda 21 °C', en: 'AI1 sensor reads 21 °C' },
      { lv: 'Displejs ir Operator līmenī', en: 'Display is in Operator level' },
    ],
    correctIndex: 0,
    explanation: {
      lv: 'DO1–DO7 MOSFET izejas barojas caur spaili 50 (GDO). Bez G -> GDO pārmetņa uz DO nav 24 V.',
      en: 'DO1–DO7 MOSFET outputs are fed via pin 50 (GDO). Without the G -> GDO jumper, DO outputs have no 24 V.',
    },
  },
  {
    id: 'q4',
    category: 'WIRING',
    question: {
      lv: 'Kāda ir maksimālā strāva vienai Corrigo Ardo 28 digitālajai izejai (DO1–DO7) un ko darīt ar 230 V sūkni?',
      en: 'What is the max current rating per Corrigo Ardo 28 DO output, and how should a 230 V pump be wired?',
    },
    options: [
      { lv: '10 A, pieslēgt 230 V tieši pie DO', en: '10 A, connect 230 V directly to DO' },
      { lv: '0.5 A (24 V MOSFET) — obligāti lietot 24 V starpreleju 230 V slodzei', en: '0.5 A (24 V MOSFET) — ALWAYS use a 24 V interposing relay for 230 V loads' },
      { lv: '5 A tikai līdzstrāvai', en: '5 A DC only' },
      { lv: '0.5 A, bet 230 V var pieslēgt bez releja caur AGnd', en: '0.5 A, 230 V allowed via AGnd' },
    ],
    correctIndex: 1,
    explanation: {
      lv: 'Corrigo DO ir 0.5 A 24 V MOSFET izejas (kopā max 2 A). 230 V kontaktori un sūkņi OBLIGĀTI jāvada caur 24 V starpreleju.',
      en: 'Corrigo DO outputs are 0.5 A 24 V MOSFETs (2 A total). Always isolate 230 V loads using a 24 V interposing relay.',
    },
  },
  {
    id: 'q5',
    category: 'RETROFIT',
    question: {
      lv: 'Aizstājot veco Carel vai Danfoss sistēmu, objektā paliek esošie NTC10k temperatūras sensori. Ko jādara tehniķim?',
      en: 'When retrofitting a Carel or Danfoss panel, existing NTC10k temperature sensors remain in the ducts. What must you do?',
    },
    options: [
      { lv: 'Pieslēgt pa tiešo pie AI1–AI4', en: 'Wire directly to AI1–AI4' },
      { lv: 'Pievienot 500 Ω šunta rezistoru', en: 'Add a 500 Ω shunt resistor' },
      { lv: 'Obligāti nomainīt pret PT1000 sensoriem', en: 'Must replace them with PT1000 sensors' },
      { lv: 'Pieslēgt pie DO1 un DO2', en: 'Wire to DO1 and DO2' },
    ],
    correctIndex: 2,
    explanation: {
      lv: 'Corrigo standarta ventilācijas aplikācija izmanto PT1000. NTC10k ir negatīvs temperatūras koeficients un nav savietojams.',
      en: 'Corrigo ventilation firmware expects PT1000; NTC10k has an incompatible negative resistance curve.',
    },
  },
  {
    id: 'q6',
    category: 'RETROFIT',
    question: {
      lv: 'Kā integrēt esošu 4–20 mA kanāla spiediena devēju uz Corrigo Ardo UI ieejas?',
      en: 'How can an existing 4–20 mA duct pressure transmitter be adapted to a Corrigo Ardo UI input?',
    },
    options: [
      { lv: 'Pievienot 500 Ω precīzijas rezistoru starp UI un AGnd, un iestatīt 2–10 V mērogu', en: 'Fit a 500 Ω precision shunt resistor across UI and AGnd, and scale as 2–10 V' },
      { lv: 'Pievienot 10 kΩ rezistoru virknē', en: 'Wire a 10 kΩ resistor in series' },
      { lv: 'Pieslēgt pie RS485 Port 1', en: 'Connect to RS485 Port 1' },
      { lv: 'Nav iespējams, 4–20 mA nekad nevar pārvērst spriegumā', en: 'Impossible to convert 4–20 mA to voltage' },
    ],
    correctIndex: 0,
    explanation: {
      lv: 'Pēc Oma likuma U = I * R: pie 500 Ω 4 mA = 2.0 V un 20 mA = 10.0 V, kas ideāli der 0–10 V ieejai.',
      en: 'By Ohm’s Law (V = I × R), across 500 Ω: 4 mA = 2.0 V and 20 mA = 10.0 V, ideal for UI 0–10 V input.',
    },
  },
  {
    id: 'q7',
    category: 'RETROFIT',
    question: {
      lv: 'Multimetrs uz atvienota PT1000 sensora uzrāda 1077.9 Ω. Kāda ir aptuvenā temperatūra?',
      en: 'A multimeter measures 1077.9 Ω across a disconnected PT1000 sensor. What is the approximate temperature?',
    },
    options: [
      { lv: '0.0 °C', en: '0.0 °C' },
      { lv: '+20.0 °C', en: '+20.0 °C' },
      { lv: '+50.0 °C', en: '+50.0 °C' },
      { lv: '-20.0 °C', en: '-20.0 °C' },
    ],
    correctIndex: 1,
    explanation: {
      lv: 'Atbilstoši IEC 60751: 0 °C = 1000.0 Ω, bet +20 °C = 1077.9 Ω (~3.85 Ω uz 1 °C).',
      en: 'Per IEC 60751: 0 °C = 1000.0 Ω, and +20 °C = 1077.9 Ω (~3.85 Ω/°C).',
    },
  },
  {
    id: 'q8',
    category: 'RETROFIT',
    question: {
      lv: 'Nomainot bojātu veco Corrigo E28 pret jauno Corrigo Ardo 28, vai sadales skapja durvīs esošais E3-DSP displejs ir jāmaina?',
      en: 'When replacing a failed legacy Corrigo E28 with a new Corrigo Ardo 28, must you replace the door-mounted E3-DSP display?',
    },
    options: [
      { lv: 'Jā, E3-DSP strādā tikai ar E sēriju', en: 'Yes, E3-DSP works only with E series' },
      { lv: 'Nē, E3-DSP (4P4C) ir pilnībā saderīgs arī ar jauno Corrigo Ardo', en: 'No, E3-DSP (4P4C) is backward compatible with Corrigo Ardo' },
      { lv: 'Tikai ja pievieno 230 V barošanu displejam', en: 'Only if 230 V is fed to the display' },
      { lv: 'Tikai Ardo 15 I/O modelim', en: 'Only on Ardo 15 I/O' },
    ],
    correctIndex: 1,
    explanation: {
      lv: 'Regin saglabā ārējā E3-DSP displeja saderību starp Corrigo E un Corrigo Ardo paaudzēm.',
      en: 'Regin preserves E3-DSP external display compatibility between Corrigo E and Corrigo Ardo.',
    },
  },
  {
    id: 'q9',
    category: 'COMMISSIONING',
    question: {
      lv: 'Kāda ir galvenā priekšrocība Corrigo Ardo 5.0 (W modeļiem) salīdzinājumā ar standarta veco E283D bez "W"?',
      en: 'What is the major advantage of Corrigo Ardo 5.0 (W models) compared to a legacy non-W Corrigo E283D?',
    },
    options: [
      { lv: 'Iebūvēts Ethernet TCP/IP, Web UI, Modbus TCP, BACnet/IP un CLOUDigo atbalsts', en: 'Built-in Ethernet TCP/IP, Web UI, Modbus TCP, BACnet/IP, and CLOUDigo support' },
      { lv: 'Tam nav vajadzīga 24 V barošana', en: 'Requires no 24 V power supply' },
      { lv: 'Tas atbalsta tikai NTC10k sensorus', en: 'Supports only NTC10k sensors' },
      { lv: 'Tam ir 230 V tiešās triaka izejas', en: 'Features 230 V direct triac outputs' },
    ],
    correctIndex: 0,
    explanation: {
      lv: 'Ardo 5.0 W modeļi standartā nodrošina TCP/IP, BACnet/IP, Web UI, Application Tool un CLOUDigo mākoņa savienojumu.',
      en: 'Ardo 5.0 W models include native Ethernet, Web UI, BACnet/IP, Application Tool, and CLOUDigo.',
    },
  },
  {
    id: 'q10',
    category: 'COMMISSIONING',
    question: {
      lv: 'Kā pārbaudīt 0–10 V sildīšanas vārsta gājienu pirms sistēmas palaišanas Auto režīmā?',
      en: 'How should you verify a 0–10 V heating valve stroke before leaving the unit in Auto mode?',
    },
    options: [
      { lv: 'Ieslēgt Manual Override uz AO1 pie 50% un izmērīt ~5.0 V DC pret AGnd', en: 'Set AO1 Manual Override to 50% and measure ~5.0 V DC vs AGnd' },
      { lv: 'Atslēgt pieplūdes sensoru', en: 'Disconnect the supply sensor' },
      { lv: 'Samazināt P-band uz 0.1 °C', en: 'Set P-band to 0.1 °C' },
      { lv: 'Izņemt GDO pārmetni', en: 'Remove the GDO jumper' },
    ],
    correctIndex: 0,
    explanation: {
      lv: 'Manual Override ļauj atsevišķi piespiest katru izeju (0%, 50%, 100%) un pārbaudīt gan spriegumu, gan mehānisko kustību.',
      en: 'Manual Override lets technicians force each output individually (0%, 50%, 100%) and verify voltage + valve stroke.',
    },
  },
  {
    id: 'q11',
    category: 'COMMISSIONING',
    question: {
      lv: 'Kura formula apraksta gaisa plūsmas aprēķinu no spiediena starpības ΔP ventilatora konfusorā?',
      en: 'Which formula calculates airflow from differential pressure ΔP across a fan inlet cone?',
    },
    options: [
      { lv: 'q = K × ΔP²', en: 'q = K × ΔP²' },
      { lv: 'q = K × √ΔP', en: 'q = K × √ΔP' },
      { lv: 'q = K / ΔP', en: 'q = K / ΔP' },
      { lv: 'q = ΔP + K', en: 'q = ΔP + K' },
    ],
    correctIndex: 1,
    explanation: {
      lv: 'Plūsmas aprēķinam EC/VFD ventilatoru konfusoros tiek izmantota kvadrātsaknes formula q = K × √ΔP.',
      en: 'Airflow calculation via fan inlet pressure uses the square-root relationship q = K × √ΔP.',
    },
  },
  {
    id: 'q12',
    category: 'COMMISSIONING',
    question: {
      lv: 'Pieplūdes gaisa temperatūra nepārtraukti svārstās +/- 5 °C (vārsts "zāģē"). Kādi PID iestatījumi visbiežāk jālabo?',
      en: 'Supply air temperature hunts +/- 5 °C continuously. Which PID adjustment typically stabilizes the loop?',
    },
    options: [
      { lv: 'Jāpalielina P-band (piem., no 2 K uz 20 K) un jāpalielina I-time (piem., uz 150 s)', en: 'Increase P-band (e.g., 2 K to 20 K) and increase I-time (e.g., to 150 s)' },
      { lv: 'Jāsamazina P-band uz 0.5 K un I-time uz 5 s', en: 'Decrease P-band to 0.5 K and I-time to 5 s' },
      { lv: 'Jāizslēdz I-time pavisam uz 0 s', en: 'Set I-time to 0 s' },
      { lv: 'Jāaizver āra gaisa aizbīdnis', en: 'Close the outdoor damper' },
    ],
    correctIndex: 0,
    explanation: {
      lv: 'Plašāks P-band samazina regulatora agresivitāti, un ilgāks I-time novērš pārregulēšanu.',
      en: 'A wider P-band lowers proportional gain and a longer I-time stops integral windup/oscillation.',
    },
  },
  {
    id: 'q13',
    category: 'TROUBLESHOOTING',
    question: {
      lv: 'Uz displeja pieplūdes temperatūra rāda +150.0 °C (Sensor Error). Ko visdrīzāk uzrādīs multimetrs uz atvienotā PT1000 vada?',
      en: 'Display shows Supply Air +150.0 °C (Sensor Error). What will your multimeter most likely read on the disconnected PT1000 leads?',
    },
    options: [
      { lv: '0.2 Ω (īssavienojums)', en: '0.2 Ω (short circuit)' },
      { lv: 'OL / ∞ Ω (vada pārrāvums — Open Circuit)', en: 'OL / ∞ Ω (broken wire — Open Circuit)' },
      { lv: '1000.0 Ω', en: '1000.0 Ω' },
      { lv: '24 V AC', en: '24 V AC' },
    ],
    correctIndex: 1,
    explanation: {
      lv: 'PT1000 pārrāvums (bezgalīga pretestība) liek Corrigo parādīt augšējo kļūdas robežu (~ +150 °C), īssavienojums — apakšējo (~ -50 °C).',
      en: 'An open-circuit PT1000 shows ~ +150 °C on Corrigo, whereas a short circuit reads ~ -50 °C.',
    },
  },
  {
    id: 'q14',
    category: 'TROUBLESHOOTING',
    question: {
      lv: 'AHU apstājas ar "Supply Fan Fault" tieši 30 sekundes pēc palaišanas. Kāds ir tipiskākais iemesls?',
      en: 'AHU stops with "Supply Fan Fault" exactly 30 seconds after startup. What is the typical cause?',
    },
    options: [
      { lv: 'Nav aizvēries plūsmas apstiprinājuma kontakts DI3 (norauta ΔP caurulīte, aizsērējis filtrs vai izslēgts VFD)', en: 'Airflow switch DI3 failed to close (detached ΔP tube, clogged filter, or tripped VFD)' },
      { lv: 'Pārāk augsta āra temperatūra', en: 'Outdoor temperature too high' },
      { lv: 'Nav pievienots E3-DSP displejs', en: 'E3-DSP display unplugged' },
      { lv: 'Modbus Slave ID ir 1', en: 'Modbus Slave ID is 1' },
    ],
    correctIndex: 0,
    explanation: {
      lv: 'Corrigo palaišanas taimeris gaida ~30 s, līdz DI3 apstiprina gaisa plūsmu. Ja kontakts neaizveras, iekārta bloķējas.',
      en: 'Corrigo waits ~30 s for DI3 airflow confirmation; failure to close triggers Fan Fault.',
    },
  },
  {
    id: 'q15',
    category: 'TROUBLESHOOTING',
    question: {
      lv: 'Modbus RTU (RS485) nesavienojas ar BMS. Kādi 3 parametri OBLIGĀTI pārbaudāmi uz Port 1?',
      en: 'Modbus RTU (RS485) fails to communicate with BMS. Which 3 checks are essential on Port 1?',
    },
    options: [
      { lv: 'Slave ID + Baud/Parity sakritība, A/B polaritāte un 120 Ω terminācijas rezistori', en: 'Slave ID + Baud/Parity match, A/B polarity, and 120 Ω bus termination resistors' },
      { lv: 'PT1000 pretestība, GDO pārmetnis, IP vārteja', en: 'PT1000 resistance, GDO jumper, IP gateway' },
      { lv: 'K-faktors, P-band, I-time', en: 'K-factor, P-band, I-time' },
      { lv: 'Tikai Ethernet kabeļa kategorija', en: 'Only Ethernet cable category' },
    ],
    correctIndex: 0,
    explanation: {
      lv: 'RS485 kļūdu pamatā gandrīz vienmēr ir apgriezta A/B polaritāte, nesakritošs Baud/Parity vai 120 Ω terminācijas trūkums.',
      en: 'RS485 faults almost always stem from swapped A/B polarity, Baud/Parity mismatch, or missing 120 Ω termination.',
    },
  },
  {
    id: 'q16',
    category: 'TROUBLESHOOTING',
    question: {
      lv: 'Elektriskais sildītājs nesilda, lai gan AO1 rāda 10.0 V DC. Kur ir pirmā vieta, ko pārbaudīt?',
      en: 'Electric heater stays cold even though AO1 outputs 10.0 V DC. What is the first item to check?',
    },
    options: [
      { lv: 'Manuāli atiestatāmo pārkaršanas termostatu (Klixon) un gaisa plūsmas bloķējumu', en: 'Manual-reset overheat safety thermostat (Klixon) and airflow interlock' },
      { lv: 'Nosūces temperatūras sensoru AI3', en: 'Extract air sensor AI3' },
      { lv: 'CLOUDigo abonementu', en: 'CLOUDigo subscription' },
      { lv: 'CO₂ sensora kalibrāciju', en: 'CO₂ sensor calibration' },
    ],
    correctIndex: 0,
    explanation: {
      lv: 'Ja ventilatoru dzesēšanas izskrējiens bija par īsu, nostrādā manuālais pārkaršanas termostats, kas bloķē sildītāja spēka ķēdi.',
      en: 'Insufficient fan cool-down trips the manual-reset overheat thermostat, cutting power to the heater elements.',
    },
  },
  {
    id: 'q17',
    category: 'COMMISSIONING',
    question: {
      lv: 'Kāda ir kaskādes temperatūras regulēšanas būtība Regin Corrigo kontrolierī?',
      en: 'How does cascade temperature control work in a Regin Corrigo controller?',
    },
    options: [
      { lv: 'Telpas/nosūces regulators bīda pieplūdes gaisa temperatūras uzdevumu starp Min un Max robežām', en: 'Extract/room controller shifts the supply air setpoint within Min and Max limits' },
      { lv: 'Abi sūkņi ieslēdzas vienlaicīgi', en: 'Both pumps run simultaneously' },
      { lv: 'Dzesēšana strādā kopā ar sildīšanu', en: 'Cooling and heating fight continuously' },
      { lv: 'Ventilatori griežas ar nemainīgu 100% ātrumu', en: 'Fans stay locked at 100%' },
    ],
    correctIndex: 0,
    explanation: {
      lv: 'Kaskāde novērš pārkaršanu vai aukstu caurvēju, dinamiski regulējot pieplūdes uzdevumu atbilstoši telpas/nosūces prasībai.',
      en: 'Cascade control prevents cold drafts or overheating by adjusting the supply setpoint between Min/Max bounds based on room/extract temp.',
    },
  },
  {
    id: 'q18',
    category: 'WIRING',
    question: {
      lv: 'Kādas ir četras galvenās universālo ieeju (UI1–UI4) pielietojuma iespējas Corrigo Ardo kontrolierī?',
      en: 'What signal types can Universal Inputs (UI1–UI4) accept on Corrigo Ardo?',
    },
    options: [
      { lv: 'PT1000, 0–10 V DC vai digitālā ieeja (sausais kontakts)', en: 'PT1000, 0–10 V DC, or Digital Input (dry contact)' },
      { lv: '230 V AC un 400 V trīsfāzu ieeja', en: '230 V AC and 400 V three-phase' },
      { lv: 'Tikai Ethernet un RS485', en: 'Only Ethernet and RS485' },
      { lv: 'Tikai MOSFET izejas līdz 2 A', en: 'MOSFET outputs up to 2 A' },
    ],
    correctIndex: 0,
    explanation: {
      lv: 'UI1–UI4 ir elastīgi kanāli, kurus Application Tool vidē var iestatīt kā PT1000, 0–10 V (CO₂, ΔP, RH) vai papildu DI.',
      en: 'UI1–UI4 can be configured in Application Tool as PT1000, 0–10 V (CO₂, ΔP, RH), or extra DI.',
    },
  },
];
