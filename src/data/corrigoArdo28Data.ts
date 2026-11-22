// src/data/corrigoArdo28Data.ts
// Regin Corrigo Ardo 28 I/O (VCA282W-4 / VCA282DW-4) spaiļu arhitektūra,
// ventilācijas pieslēgumu sagataves, retrofit matrica un IEC 60751 PT1000 dati.

export interface BilingualText {
  lv: string;
  en: string;
}

export type TerminalBlockGroup =
  | 'POWER'
  | 'AI'
  | 'UI'
  | 'DI'
  | 'AO'
  | 'DO'
  | 'COMM';

export type SignalType =
  | '24V_AC_DC'
  | 'GND_0V'
  | '24V_DO_SUPPLY'
  | '24V_DC_DI_COMMON'
  | 'AGND'
  | 'PT1000'
  | '0_10V_IN'
  | '0_10V_OUT'
  | 'DI_DRY_CONTACT'
  | 'DO_24V_MOSFET'
  | 'RS485'
  | 'ETHERNET'
  | 'EXT_DISPLAY';

export interface TerminalPin {
  id: string;
  /** Skrūves/spailes numurs atbilstoši standarta Corrigo 28 I/O bloku numerācijai */
  pinNumber: string;
  marking: string;
  row: 'top' | 'bottom';
  block: TerminalBlockGroup;
  supportedSignals: SignalType[];
  /** Obligātā atsauces (kopējās zemes / barošanas) spaile */
  referenceTerminal?: string;
  /** Drošības ķēdes loģika digitālajām ieejām */
  safetyLogic?: 'NC' | 'NO' | 'CONFIGURABLE';
  defaultAhuFunction: BilingualText;
  wiringTip: BilingualText;
}

export interface AhuWiringPreset {
  id: string;
  name: BilingualText;
  description: BilingualText;
  connections: Array<{
    terminalId: string;
    componentLabel: BilingualText;
    signal: SignalType;
    wireColor: string;
    secondaryTerminalId?: string;
  }>;
}

export interface SensorRetrofitRule {
  sensorType: string;
  status: 'DIRECT_COMPATIBLE' | 'ADAPTER_REQUIRED' | 'REPLACE_REQUIRED';
  targetTerminalGroup: 'AI' | 'UI' | 'NONE';
  action: BilingualText;
  technicalNote: BilingualText;
}

export interface Pt1000Point {
  tempC: number;
  ohms: number;
}

export interface Pt1000DiagnosticResult {
  status: 'OPEN_CIRCUIT' | 'SHORT_CIRCUIT' | 'VALID' | 'OUT_OF_HVAC_RANGE';
  estimatedTempC: number | null;
  corrigoDisplayHint: BilingualText;
  action: BilingualText;
}

export const CORRIGO_ARDO_28_META = {
  series: 'Corrigo Ardo (Gen 5)',
  models: ['VCA282W-4', 'VCA282DW-4'],
  legacyEquivalent: ['Corrigo E283W-3', 'Corrigo E283D-3'],
  supplyVoltage: '24 V AC (21–27 V AC) / 24 V DC (21–30 V DC)',
  ioSummary: {
    total: 28,
    AI: 4,
    UI: 4,
    DI: 8,
    AO: 5,
    DO: 7,
  },
  doMaxLoad: '0.5 A per output (MOSFET 24 V AC/DC), max 2 A total via GDO',
  communications: [
    'TCP/IP (Web UI, Modbus TCP, BACnet/IP, EXOline TCP, CLOUDigo)',
    'RS485 Port 1 (Modbus RTU / EXOline)',
    'RS485 Port 2 (Modbus RTU / EXOline — paplašinājuma vai sensoru kopne)',
    'External Display Port (E3-DSP / ED-RU)',
  ],
} as const;

export const CORRIGO_ARDO_28_TERMINALS: TerminalPin[] = [
  // === POWER SUPPLY (BAROŠANA) ===
  {
    id: 'PWR_G',
    pinNumber: '1',
    marking: 'G',
    row: 'top',
    block: 'POWER',
    supportedSignals: ['24V_AC_DC'],
    referenceTerminal: 'PWR_G0',
    defaultAhuFunction: {
      lv: 'Kontroliera barošana 24 V AC/DC (fāze / +)',
      en: 'Controller power supply 24 V AC/DC (Phase / +)',
    },
    wiringTip: {
      lv: 'Izmanto atsevišķu 24 V AC drošības transformatoru; pārbaudi slodzi pirms pievieno izpildmehānismus tam pašam trafam.',
      en: 'Use a dedicated 24 V AC safety transformer; verify VA rating before sharing with actuators.',
    },
  },
  {
    id: 'PWR_G0',
    pinNumber: '2',
    marking: 'G0',
    row: 'top',
    block: 'POWER',
    supportedSignals: ['GND_0V'],
    defaultAhuFunction: {
      lv: 'Sistēmas kopējā nulle / zeme (0 V)',
      en: 'System neutral / common reference (0 V)',
    },
    wiringTip: {
      lv: 'Visiem 0–10 V devējiem un izpildmehānismiem obligāti jābūt vienotai G0 / AGnd atsaucei ar kontrolieri.',
      en: 'All 0–10 V sensors and actuators must share a common G0 / AGnd reference with the controller.',
    },
  },

  // === ANALOG INPUTS (AI1–AI4) ===
  {
    id: 'AI1',
    pinNumber: '10',
    marking: 'AI1',
    row: 'bottom',
    block: 'AI',
    supportedSignals: ['PT1000', '0_10V_IN'],
    referenceTerminal: 'AGND_AI1',
    defaultAhuFunction: {
      lv: 'Pieplūdes gaisa temperatūras sensors (PT1000)',
      en: 'Supply air temperature sensor (PT1000)',
    },
    wiringTip: {
      lv: 'Galvenais regulēšanas sensors. Pārbaudi polaritāti tikai 0–10 V gadījumā; PT1000 polaritātei nav nozīmes.',
      en: 'Primary control sensor. Polarity does not matter for PT1000; required only if configured as 0–10 V.',
    },
  },
  {
    id: 'AI2',
    pinNumber: '11',
    marking: 'AI2',
    row: 'bottom',
    block: 'AI',
    supportedSignals: ['PT1000', '0_10V_IN'],
    referenceTerminal: 'AGND_AI1',
    defaultAhuFunction: {
      lv: 'Āra gaisa temperatūras sensors (PT1000)',
      en: 'Outdoor air temperature sensor (PT1000)',
    },
    wiringTip: {
      lv: 'Izmanto laika kompensācijai, vasaras apvedceļam un aizsalšanas loģikai.',
      en: 'Used for outdoor compensation, bypass logic, and frost protection.',
    },
  },
  {
    id: 'AGND_AI1',
    pinNumber: '12',
    marking: 'AGnd',
    row: 'bottom',
    block: 'AI',
    supportedSignals: ['AGND'],
    defaultAhuFunction: {
      lv: 'Analogā zeme (atsauce AI1–AI2)',
      en: 'Analog ground (reference for AI1–AI2)',
    },
    wiringTip: {
      lv: 'Pievieno otru PT1000 vada galu šeit. Garām trasēm (>30 m) izmanto ekranētu kabeli.',
      en: 'Connect the second PT1000 lead here. Use shielded cable for runs over 30 m.',
    },
  },
  {
    id: 'AI3',
    pinNumber: '13',
    marking: 'AI3',
    row: 'bottom',
    block: 'AI',
    supportedSignals: ['PT1000', '0_10V_IN'],
    referenceTerminal: 'AGND_AI2',
    defaultAhuFunction: {
      lv: 'Nosūces vai telpas temperatūras sensors (PT1000)',
      en: 'Extract or room temperature sensor (PT1000)',
    },
    wiringTip: {
      lv: 'Nepieciešams kaskādes (telpas/nosūces) temperatūras regulēšanai.',
      en: 'Required for cascade extract/room temperature control.',
    },
  },
  {
    id: 'AI4',
    pinNumber: '14',
    marking: 'AI4',
    row: 'bottom',
    block: 'AI',
    supportedSignals: ['PT1000', '0_10V_IN'],
    referenceTerminal: 'AGND_AI2',
    defaultAhuFunction: {
      lv: 'Ūdens sildītāja pretaizsalšanas atgaitas sensors (PT1000)',
      en: 'Water heating coil frost protection return sensor (PT1000)',
    },
    wiringTip: {
      lv: 'Uzstāda ar siltumvadošu pastu uz kalorifera atgaitas caurules. Kritisks aizsalšanas aizsardzībai.',
      en: 'Mount with thermal paste on the coil return pipe. Critical for frost protection.',
    },
  },
  {
    id: 'AGND_AI2',
    pinNumber: '15',
    marking: 'AGnd',
    row: 'bottom',
    block: 'AI',
    supportedSignals: ['AGND'],
    defaultAhuFunction: {
      lv: 'Analogā zeme (atsauce AI3–AI4)',
      en: 'Analog ground (reference for AI3–AI4)',
    },
    wiringTip: {
      lv: 'Kopējā analogā atsauce AI3 un AI4 sensoriem.',
      en: 'Common analog reference for AI3 and AI4 sensors.',
    },
  },

  // === UNIVERSAL INPUTS (UI1–UI4) ===
  {
    id: 'UI1',
    pinNumber: '30',
    marking: 'UI1',
    row: 'bottom',
    block: 'UI',
    supportedSignals: ['PT1000', '0_10V_IN', 'DI_DRY_CONTACT'],
    referenceTerminal: 'AGND_UI1',
    safetyLogic: 'CONFIGURABLE',
    defaultAhuFunction: {
      lv: 'Pieplūdes kanāla spiediena devējs ΔP (0–10 V) vai CO₂',
      en: 'Supply duct pressure transmitter ΔP (0–10 V) or CO₂',
    },
    wiringTip: {
      lv: 'Aktīvajam 0–10 V devējam pieslēdz barošanu (G/G0), signāla izvadu uz UI1 un 0 V atsauci uz AGnd.',
      en: 'For active 0–10 V transmitters, power via G/G0, wire signal to UI1, and link 0 V reference to AGnd.',
    },
  },
  {
    id: 'UI2',
    pinNumber: '31',
    marking: 'UI2',
    row: 'bottom',
    block: 'UI',
    supportedSignals: ['PT1000', '0_10V_IN', 'DI_DRY_CONTACT'],
    referenceTerminal: 'AGND_UI1',
    safetyLogic: 'CONFIGURABLE',
    defaultAhuFunction: {
      lv: 'Nosūces kanāla spiediena devējs ΔP (0–10 V)',
      en: 'Extract duct pressure transmitter ΔP (0–10 V)',
    },
    wiringTip: {
      lv: 'Pārliecinies, ka Application Tool iestatītais spiediena diapazons (piem., 0–500 Pa) sakrīt ar devēja DIP slēdžiem.',
      en: 'Ensure the pressure range in Application Tool (e.g., 0–500 Pa) matches the transmitter DIP switches.',
    },
  },
  {
    id: 'AGND_UI1',
    pinNumber: '32',
    marking: 'AGnd',
    row: 'bottom',
    block: 'UI',
    supportedSignals: ['AGND'],
    defaultAhuFunction: {
      lv: 'Analogā zeme (atsauce UI1–UI2)',
      en: 'Analog ground (reference for UI1–UI2)',
    },
    wiringTip: {
      lv: 'Ja 0–10 V signāls peld vai rāda 10 V, pārbaudi savienojumu starp devēja GND un šo AGnd.',
      en: 'If a 0–10 V signal floats or saturates at 10 V, check continuity between sensor GND and AGnd.',
    },
  },
  {
    id: 'UI3',
    pinNumber: '33',
    marking: 'UI3',
    row: 'bottom',
    block: 'UI',
    supportedSignals: ['PT1000', '0_10V_IN', 'DI_DRY_CONTACT'],
    referenceTerminal: 'AGND_UI2',
    safetyLogic: 'CONFIGURABLE',
    defaultAhuFunction: {
      lv: 'CO₂ vai relatīvā mitruma (RH) devējs (0–10 V)',
      en: 'CO₂ or relative humidity (RH) sensor (0–10 V)',
    },
    wiringTip: {
      lv: 'Viegli konfigurējama pieprasījuma ventilācijai (DCV) Application Tool vidē.',
      en: 'Easily configured for Demand-Controlled Ventilation (DCV) in Application Tool.',
    },
  },
  {
    id: 'UI4',
    pinNumber: '34',
    marking: 'UI4',
    row: 'bottom',
    block: 'UI',
    supportedSignals: ['PT1000', '0_10V_IN', 'DI_DRY_CONTACT'],
    referenceTerminal: 'AGND_UI2',
    safetyLogic: 'CONFIGURABLE',
    defaultAhuFunction: {
      lv: 'Izplūdes gaisa sensors (PT1000) / papildu spiediens vai DI',
      en: 'Exhaust air sensor (PT1000) / auxiliary pressure or DI',
    },
    wiringTip: {
      lv: 'Izmanto plākšņveida rekuperatora pretapledošanas kontrolei vai rotora efektivitātes uzraudzībai.',
      en: 'Used for plate exchanger de-icing control or rotor efficiency monitoring.',
    },
  },
  {
    id: 'AGND_UI2',
    pinNumber: '35',
    marking: 'AGnd',
    row: 'bottom',
    block: 'UI',
    supportedSignals: ['AGND'],
    defaultAhuFunction: {
      lv: 'Analogā zeme (atsauce UI3–UI4)',
      en: 'Analog ground (reference for UI3–UI4)',
    },
    wiringTip: {
      lv: 'Kopējā analogā atsauce UI3 un UI4 kanāliem.',
      en: 'Common analog reference for UI3 and UI4 channels.',
    },
  },

  // === DIGITAL INPUTS (DI1–DI8) ===
  {
    id: 'DI1',
    pinNumber: '20',
    marking: 'DI1',
    row: 'bottom',
    block: 'DI',
    supportedSignals: ['DI_DRY_CONTACT'],
    referenceTerminal: 'DI_COM_1',
    safetyLogic: 'NC',
    defaultAhuFunction: {
      lv: 'Ugunsdrošības trauksme (Fire Alarm — NC kontakts)',
      en: 'Fire alarm interlock (NC contact)',
    },
    wiringTip: {
      lv: 'OBLIGĀTI NC (Normally Closed)! Vada pārrāvuma gadījumā iekārtai nekavējoties jāapstājas. Galda testam uzliec pārmetni uz +C.',
      en: 'MUST be NC (Normally Closed)! Broken wire must stop the AHU. Place a jumper to +C during bench testing.',
    },
  },
  {
    id: 'DI2',
    pinNumber: '21',
    marking: 'DI2',
    row: 'bottom',
    block: 'DI',
    supportedSignals: ['DI_DRY_CONTACT'],
    referenceTerminal: 'DI_COM_1',
    safetyLogic: 'NC',
    defaultAhuFunction: {
      lv: 'Kapilārais pretaizsalšanas termostats (NC) vai elektriskā sildītāja pārkaršana (NC)',
      en: 'Capillary frost thermostat (NC) or electric heater overheat trip (NC)',
    },
    wiringTip: {
      lv: 'Pievieno sauso NC kontaktu starp +C un DI2. Nekad nepadod 230 V uz DI ieejām!',
      en: 'Connect dry NC contact between +C and DI2. Never apply 230 V to DI inputs!',
    },
  },
  {
    id: 'DI3',
    pinNumber: '22',
    marking: 'DI3',
    row: 'bottom',
    block: 'DI',
    supportedSignals: ['DI_DRY_CONTACT'],
    referenceTerminal: 'DI_COM_1',
    safetyLogic: 'NO',
    defaultAhuFunction: {
      lv: 'Pieplūdes ventilatora darbības / plūsmas apstiprinājums (ΔP vai VFD Run)',
      en: 'Supply fan run / airflow confirmation (ΔP switch or VFD Run)',
    },
    wiringTip: {
      lv: 'Ja pēc starta ~30 sekunžu laikā kontakts neaizveras, Corrigo izmet Fan Fault trauksmi.',
      en: 'If contact fails to close within ~30 s after start, Corrigo triggers a Fan Fault alarm.',
    },
  },
  {
    id: 'DI4',
    pinNumber: '23',
    marking: 'DI4',
    row: 'bottom',
    block: 'DI',
    supportedSignals: ['DI_DRY_CONTACT'],
    referenceTerminal: 'DI_COM_1',
    safetyLogic: 'NO',
    defaultAhuFunction: {
      lv: 'Nosūces ventilatora darbības / plūsmas apstiprinājums (ΔP vai VFD Run)',
      en: 'Extract fan run / airflow confirmation (ΔP switch or VFD Run)',
    },
    wiringTip: {
      lv: 'Izmanto tikai bezpotenciāla (sausos) kontaktus no VFD vai diferenciālā presostata.',
      en: 'Use potential-free (dry) contacts only from VFD or differential pressure switch.',
    },
  },
  {
    id: 'DI_COM_1',
    pinNumber: '24',
    marking: '+C',
    row: 'bottom',
    block: 'DI',
    supportedSignals: ['24V_DC_DI_COMMON'],
    defaultAhuFunction: {
      lv: 'Kopējais +24 V DC izvads digitālajām ieejām DI1–DI4',
      en: 'Common +24 V DC reference for digital inputs DI1–DI4',
    },
    wiringTip: {
      lv: 'Sausie slēdžu kontakti tiek slēgti starp +C un attiecīgo DI spaili.',
      en: 'Wire dry switch contacts between +C and the target DI terminal.',
    },
  },
  {
    id: 'DI5',
    pinNumber: '25',
    marking: 'DI5',
    row: 'bottom',
    block: 'DI',
    supportedSignals: ['DI_DRY_CONTACT'],
    referenceTerminal: 'DI_COM_2',
    safetyLogic: 'NO',
    defaultAhuFunction: {
      lv: 'Pieplūdes filtra piesārņojuma presostats (Filter Guard)',
      en: 'Supply filter clogged pressure switch (Filter Guard)',
    },
    wiringTip: {
      lv: 'Tipisks B-klases brīdinājums — iekārtu neapstādina, bet iedeg filtra maiņas signālu.',
      en: 'Typical Class B warning — does not stop the unit, raises filter replacement alert.',
    },
  },
  {
    id: 'DI6',
    pinNumber: '26',
    marking: 'DI6',
    row: 'bottom',
    block: 'DI',
    supportedSignals: ['DI_DRY_CONTACT'],
    referenceTerminal: 'DI_COM_2',
    safetyLogic: 'NO',
    defaultAhuFunction: {
      lv: 'Nosūces filtra piesārņojuma presostats vai rotora griešanās sensors',
      en: 'Extract filter clogged switch or rotor rotation guard',
    },
    wiringTip: {
      lv: 'Rotora siksnas pārrāvuma gadījumā magnētiskais sensors neiesūta impulsus -> Rotor Alarm.',
      en: 'If rotor belt snaps, magnetic pickup loses pulses -> triggers Rotor Alarm.',
    },
  },
  {
    id: 'DI7',
    pinNumber: '27',
    marking: 'DI7',
    row: 'bottom',
    block: 'DI',
    supportedSignals: ['DI_DRY_CONTACT'],
    referenceTerminal: 'DI_COM_2',
    safetyLogic: 'NO',
    defaultAhuFunction: {
      lv: 'Ārējais palaides/apstādināšanas slēdzis (External Start/Stop)',
      en: 'External Start/Stop switch',
    },
    wiringTip: {
      lv: 'Var izmantot pieslēgšanai pie apsardzes signalizācijas vai sienas atslēgas slēdža.',
      en: 'Can be tied to security system or wall-mounted key switch.',
    },
  },
  {
    id: 'DI8',
    pinNumber: '28',
    marking: 'DI8',
    row: 'bottom',
    block: 'DI',
    supportedSignals: ['DI_DRY_CONTACT'],
    referenceTerminal: 'DI_COM_2',
    safetyLogic: 'NO',
    defaultAhuFunction: {
      lv: 'Pagarinātās darbības poga (Extended Run / Boost)',
      en: 'Extended Run / Boost push-button',
    },
    wiringTip: {
      lv: 'Impulsa poga piespiež iekārtu strādāt ārpus laika grafika uz iestatīto minūšu skaitu.',
      en: 'Momentary button forces operation outside time schedule for configured minutes.',
    },
  },
  {
    id: 'DI_COM_2',
    pinNumber: '29',
    marking: '+C',
    row: 'bottom',
    block: 'DI',
    supportedSignals: ['24V_DC_DI_COMMON'],
    defaultAhuFunction: {
      lv: 'Kopējais +24 V DC izvads digitālajām ieejām DI5–DI8',
      en: 'Common +24 V DC reference for digital inputs DI5–DI8',
    },
    wiringTip: {
      lv: 'Iekšēji savienots ar spaili 24 (+C). Paredzēts tikai sausajiem kontaktiem.',
      en: 'Internally linked with pin 24 (+C). Strictly for dry contacts.',
    },
  },

  // === ANALOG OUTPUTS (AO1–AO5) ===
  {
    id: 'AO1',
    pinNumber: '40',
    marking: 'AO1',
    row: 'top',
    block: 'AO',
    supportedSignals: ['0_10V_OUT'],
    referenceTerminal: 'AGND_AO',
    defaultAhuFunction: {
      lv: 'Sildīšanas vārsta vai elektriskā sildītāja (TTC/Pulser) vadība (0–10 V)',
      en: 'Heating valve or electric heater (TTC/Pulser) control (0–10 V)',
    },
    wiringTip: {
      lv: 'Pārbaudi ar multimetru Manual režīmā pie 50% (jārāda ~5.0 V DC pret AGnd/G0).',
      en: 'Verify with multimeter in Manual mode at 50% (must read ~5.0 V DC vs AGnd/G0).',
    },
  },
  {
    id: 'AO2',
    pinNumber: '41',
    marking: 'AO2',
    row: 'top',
    block: 'AO',
    supportedSignals: ['0_10V_OUT'],
    referenceTerminal: 'AGND_AO',
    defaultAhuFunction: {
      lv: 'Rekuperatora vadība: rotora ātrums vai apvedceļa (Bypass) vārsts (0–10 V)',
      en: 'Heat exchanger control: rotor speed or bypass damper (0–10 V)',
    },
    wiringTip: {
      lv: 'Sekvences 1. pakāpe: pirms sildītāja atvēršanas Corrigo vispirms palielina AO2 līdz 10 V.',
      en: 'Sequence stage 1: Corrigo ramps AO2 to 10 V before opening the heating valve.',
    },
  },
  {
    id: 'AO3',
    pinNumber: '42',
    marking: 'AO3',
    row: 'top',
    block: 'AO',
    supportedSignals: ['0_10V_OUT'],
    referenceTerminal: 'AGND_AO',
    defaultAhuFunction: {
      lv: 'Dzesēšanas vārsta vai DX kompresora jaudas vadība (0–10 V)',
      en: 'Cooling valve or DX inverter capacity control (0–10 V)',
    },
    wiringTip: {
      lv: 'Pārliecinies, ka dzesēšanas vārsta pievads ir iestatīts uz 0–10 V (nevis 2–10 V), vai pielāgo mērogu.',
      en: 'Confirm actuator is set to 0–10 V (not 2–10 V), or match scaling in Application Tool.',
    },
  },
  {
    id: 'AO4',
    pinNumber: '43',
    marking: 'AO4',
    row: 'top',
    block: 'AO',
    supportedSignals: ['0_10V_OUT'],
    referenceTerminal: 'AGND_AO',
    defaultAhuFunction: {
      lv: 'Pieplūdes ventilatora ātruma vadība — EC motors vai VFD (0–10 V)',
      en: 'Supply fan speed reference — EC motor or VFD (0–10 V)',
    },
    wiringTip: {
      lv: 'Savieno AO4 ar EC ventilatora 0–10 V ieeju un AGnd ar EC ventilatora GND.',
      en: 'Wire AO4 to EC fan 0–10 V input and AGnd to EC fan GND.',
    },
  },
  {
    id: 'AO5',
    pinNumber: '44',
    marking: 'AO5',
    row: 'top',
    block: 'AO',
    supportedSignals: ['0_10V_OUT'],
    referenceTerminal: 'AGND_AO',
    defaultAhuFunction: {
      lv: 'Nosūces ventilatora ātruma vadība — EC motors vai VFD (0–10 V)',
      en: 'Extract fan speed reference — EC motor or VFD (0–10 V)',
    },
    wiringTip: {
      lv: 'Atsevišķa nosūces vadība ļauj uzturēt spiediena bilanci un nakts dzesēšanu.',
      en: 'Independent extract control enables pressure balancing and night cooling.',
    },
  },
  {
    id: 'AGND_AO',
    pinNumber: '45',
    marking: 'AGnd',
    row: 'top',
    block: 'AO',
    supportedSignals: ['AGND'],
    defaultAhuFunction: {
      lv: 'Analogā zeme izejām AO1–AO5',
      en: 'Analog ground for outputs AO1–AO5',
    },
    wiringTip: {
      lv: 'Kritiski svarīga 0–10 V izeju darbībai. Pārbaudi, lai nav sprieguma starpības starp AGnd un izpildmehānisma 0 V.',
      en: 'Essential for 0–10 V outputs. Ensure zero potential difference between AGnd and actuator 0 V.',
    },
  },

  // === DIGITAL OUTPUTS (DO1–DO7) ===
  {
    id: 'GDO',
    pinNumber: '50',
    marking: 'GDO',
    row: 'top',
    block: 'DO',
    supportedSignals: ['24V_DO_SUPPLY'],
    defaultAhuFunction: {
      lv: '24 V AC/DC barošanas ieeja digitālajām izejām DO1–DO7',
      en: '24 V AC/DC supply input for digital outputs DO1–DO7',
    },
    wiringTip: {
      lv: 'Ja DO1–DO7 neieslēdz relejus, pārbaudi, vai uz GDO ir padots 24 V (pārmetnis no spailes G)!',
      en: 'If DO1–DO7 fail to energize relays, verify 24 V is supplied to GDO (jumper from terminal G)!',
    },
  },
  {
    id: 'DO1',
    pinNumber: '51',
    marking: 'DO1',
    row: 'top',
    block: 'DO',
    supportedSignals: ['DO_24V_MOSFET'],
    referenceTerminal: 'PWR_G0',
    defaultAhuFunction: {
      lv: 'Pieplūdes ventilatora palaišanas komanda (24 V uz starpreleju vai VFD)',
      en: 'Supply fan Start command (24 V to interposing relay or VFD)',
    },
    wiringTip: {
      lv: 'Maks. 0.5 A MOSFET izeja — 230 V kontaktoriem vai motoriem OBLIGĀTI izmanto 24 V starpreleju!',
      en: 'Max 0.5 A MOSFET output — ALWAYS use a 24 V interposing relay for 230 V contactors or motors!',
    },
  },
  {
    id: 'DO2',
    pinNumber: '52',
    marking: 'DO2',
    row: 'top',
    block: 'DO',
    supportedSignals: ['DO_24V_MOSFET'],
    referenceTerminal: 'PWR_G0',
    defaultAhuFunction: {
      lv: 'Nosūces ventilatora palaišanas komanda (24 V)',
      en: 'Extract fan Start command (24 V)',
    },
    wiringTip: {
      lv: 'Slodzes otrais gals pieslēdzas pie G0 (0 V).',
      en: 'Connect the load return leg to G0 (0 V).',
    },
  },
  {
    id: 'DO3',
    pinNumber: '53',
    marking: 'DO3',
    row: 'top',
    block: 'DO',
    supportedSignals: ['DO_24V_MOSFET'],
    referenceTerminal: 'PWR_G0',
    defaultAhuFunction: {
      lv: 'Āra / izplūdes gaisa aizbīdņu (Damper) atvēršana',
      en: 'Outdoor / exhaust air damper open command',
    },
    wiringTip: {
      lv: 'Iekārtai startējot, DO3 atver aizbīdni PIRMS ventilatoru palaišanas (aizkave konfigurējama).',
      en: 'On startup, DO3 opens the damper BEFORE fans start (configurable delay).',
    },
  },
  {
    id: 'DO4',
    pinNumber: '54',
    marking: 'DO4',
    row: 'top',
    block: 'DO',
    supportedSignals: ['DO_24V_MOSFET'],
    referenceTerminal: 'PWR_G0',
    defaultAhuFunction: {
      lv: 'Ūdens sildītāja cirkulācijas sūkņa palaišana (P1-H)',
      en: 'Heating coil circulation pump start (P1-H)',
    },
    wiringTip: {
      lv: 'Vadi 230 V cirkulācijas sūkni caur 24 V starpreleju. Corrigo nodrošina arī vasaras sūkņa izkustināšanu (exercise).',
      en: 'Drive 230 V pump through a 24 V interposing relay. Corrigo includes automatic pump exercising.',
    },
  },
  {
    id: 'DO5',
    pinNumber: '55',
    marking: 'DO5',
    row: 'top',
    block: 'DO',
    supportedSignals: ['DO_24V_MOSFET'],
    referenceTerminal: 'PWR_G0',
    defaultAhuFunction: {
      lv: 'Rekuperatora rotora starta komanda (vai elektriskā sildītāja 1. pakāpe)',
      en: 'Rotary exchanger start command (or electric heater stage 1)',
    },
    wiringTip: {
      lv: 'Atļauj rotora frekvenčniekam griezties, kad pieprasījums pārsniedz minimālo slieksni.',
      en: 'Enables rotor VFD when heat recovery demand exceeds minimum threshold.',
    },
  },
  {
    id: 'DO6',
    pinNumber: '56',
    marking: 'DO6',
    row: 'top',
    block: 'DO',
    supportedSignals: ['DO_24V_MOSFET'],
    referenceTerminal: 'PWR_G0',
    defaultAhuFunction: {
      lv: 'Dzesēšanas sūkņa vai DX agregāta palaišana (P1-C)',
      en: 'Cooling pump or DX unit enable command (P1-C)',
    },
    wiringTip: {
      lv: 'Ieslēdzas tikai tad, kad dzesēšanas pieprasījums AO3 pārsniedz iestatīto palaišanas slieksni.',
      en: 'Activates only when cooling demand AO3 exceeds configured start threshold.',
    },
  },
  {
    id: 'DO7',
    pinNumber: '57',
    marking: 'DO7',
    row: 'top',
    block: 'DO',
    supportedSignals: ['DO_24V_MOSFET'],
    referenceTerminal: 'PWR_G0',
    defaultAhuFunction: {
      lv: 'Kopsavilkuma avārijas signāls (Sum Alarm A/B)',
      en: 'Summary Alarm output (Sum Alarm A/B)',
    },
    wiringTip: {
      lv: 'Var pieslēgt vadības skapja sarkanajai lampiņai vai ārējai signalizācijai caur starpreleju.',
      en: 'Wire to panel red alarm lamp or external BMS alarm input via interposing relay.',
    },
  },

  // === COMMUNICATIONS (KOMUNIKĀCIJA) ===
  {
    id: 'COMM_RS485_1',
    pinNumber: '60/61/62',
    marking: 'Port 1 (A / B / N)',
    row: 'top',
    block: 'COMM',
    supportedSignals: ['RS485'],
    defaultAhuFunction: {
      lv: 'RS485 Port 1: Modbus RTU vai EXOline (BMS / ārējie moduļi)',
      en: 'RS485 Port 1: Modbus RTU or EXOline (BMS / expansion modules)',
    },
    wiringTip: {
      lv: 'Ievēro polaritāti A(+) un B(-). Līnijas galos nepieciešams 120 Ω terminācijas rezistors.',
      en: 'Observe A(+) and B(-) polarity. Terminate both ends of the bus with 120 Ω resistors.',
    },
  },
  {
    id: 'COMM_RS485_2',
    pinNumber: '70/71/72',
    marking: 'Port 2 (A / B / N)',
    row: 'top',
    block: 'COMM',
    supportedSignals: ['RS485'],
    defaultAhuFunction: {
      lv: 'RS485 Port 2: Modbus Master (VFD, CO₂ sensori, skaitītāji)',
      en: 'RS485 Port 2: Modbus Master (VFDs, CO₂ sensors, meters)',
    },
    wiringTip: {
      lv: 'Ļauj vadīt frekvences pārveidotājus vai lasīt Modbus sensorus bez papildu analogajām ieejām.',
      en: 'Allows controlling VFDs or reading Modbus sensors without consuming analog inputs.',
    },
  },
  {
    id: 'COMM_ETH',
    pinNumber: 'RJ45',
    marking: 'TCP/IP',
    row: 'top',
    block: 'COMM',
    supportedSignals: ['ETHERNET'],
    defaultAhuFunction: {
      lv: 'Ethernet: Web UI, Application Tool, Modbus TCP, BACnet/IP, CLOUDigo',
      en: 'Ethernet: Web UI, Application Tool, Modbus TCP, BACnet/IP, CLOUDigo',
    },
    wiringTip: {
      lv: 'Noklusētā rūpnīcas IP parasti 10.0.48.94 vai DHCP (pārbaudi uz displeja -> System -> TCP/IP).',
      en: 'Default factory IP is typically 10.0.48.94 or DHCP (verify via Display -> System -> TCP/IP).',
    },
  },
  {
    id: 'COMM_DISP',
    pinNumber: '4P4C',
    marking: 'Ext Disp',
    row: 'bottom',
    block: 'COMM',
    supportedSignals: ['EXT_DISPLAY'],
    defaultAhuFunction: {
      lv: 'Ārējā displeja pieslēgvieta (E3-DSP / ED-RU)',
      en: 'External display port (E3-DSP / ED-RU)',
    },
    wiringTip: {
      lv: 'Pieslēdz ar standarta 4-dzīslu displeja kabeli (maks. garums parasti līdz 100 m ar atbilstošu kabeli).',
      en: 'Connect via standard 4-wire display cable (check max cable length specifications).',
    },
  },
];

// === 3 STANDARTA VENTILĀCIJAS PIESLĒGUMA SHĒMAS (MODULE 2 PRESETS) ===
export const AHU_WIRING_PRESETS: AhuWiringPreset[] = [
  {
    id: 'rotary-water',
    name: {
      lv: 'Rotācijas rekuperators + Ūdens sildītājs',
      en: 'Rotary Heat Exchanger + Water Heating Coil',
    },
    description: {
      lv: 'Klasiska komerciālā AHU sistēma ar rotoru, ūdens kaloriferu, aizsalšanas aizsardzību un EC ventilatoriem.',
      en: 'Classic commercial AHU with rotary wheel, water heating coil, frost protection, and EC fans.',
    },
    connections: [
      { terminalId: 'PWR_G', secondaryTerminalId: 'PWR_G0', componentLabel: { lv: '24 V AC barošanas transformators', en: '24 V AC Power Transformer' }, signal: '24V_AC_DC', wireColor: '#ef4444' },
      { terminalId: 'GDO', secondaryTerminalId: 'PWR_G', componentLabel: { lv: 'Pārmetnis G -> GDO (DO barošana)', en: 'Jumper G -> GDO (DO supply)' }, signal: '24V_DO_SUPPLY', wireColor: '#f97316' },
      { terminalId: 'AI1', secondaryTerminalId: 'AGND_AI1', componentLabel: { lv: 'Pieplūdes sensors PT1000', en: 'Supply Air PT1000' }, signal: 'PT1000', wireColor: '#3b82f6' },
      { terminalId: 'AI2', secondaryTerminalId: 'AGND_AI1', componentLabel: { lv: 'Āra gaisa sensors PT1000', en: 'Outdoor Air PT1000' }, signal: 'PT1000', wireColor: '#06b6d4' },
      { terminalId: 'AI3', secondaryTerminalId: 'AGND_AI2', componentLabel: { lv: 'Nosūces sensors PT1000', en: 'Extract Air PT1000' }, signal: 'PT1000', wireColor: '#8b5cf6' },
      { terminalId: 'AI4', secondaryTerminalId: 'AGND_AI2', componentLabel: { lv: 'Ūdens atgaitas pretaizsalšanas PT1000', en: 'Water Return Frost PT1000' }, signal: 'PT1000', wireColor: '#ec4899' },
      { terminalId: 'DI1', secondaryTerminalId: 'DI_COM_1', componentLabel: { lv: 'Ugunsdrošības trauksme (NC)', en: 'Fire Alarm (NC)' }, signal: 'DI_DRY_CONTACT', wireColor: '#dc2626' },
      { terminalId: 'DI2', secondaryTerminalId: 'DI_COM_1', componentLabel: { lv: 'Kapilārais pretaizsalšanas termostats (NC)', en: 'Capillary Frost Thermostat (NC)' }, signal: 'DI_DRY_CONTACT', wireColor: '#0ea5e9' },
      { terminalId: 'AO1', secondaryTerminalId: 'AGND_AO', componentLabel: { lv: 'Sildīšanas 3-gaitas vārsts (0–10 V)', en: 'Heating 3-Way Valve (0–10 V)' }, signal: '0_10V_OUT', wireColor: '#f59e0b' },
      { terminalId: 'AO2', secondaryTerminalId: 'AGND_AO', componentLabel: { lv: 'Rotora ātruma vadība (0–10 V)', en: 'Rotor Speed Control (0–10 V)' }, signal: '0_10V_OUT', wireColor: '#10b981' },
      { terminalId: 'AO4', secondaryTerminalId: 'AGND_AO', componentLabel: { lv: 'Pieplūdes EC ventilators (0–10 V)', en: 'Supply EC Fan (0–10 V)' }, signal: '0_10V_OUT', wireColor: '#22c55e' },
      { terminalId: 'AO5', secondaryTerminalId: 'AGND_AO', componentLabel: { lv: 'Nosūces EC ventilators (0–10 V)', en: 'Extract EC Fan (0–10 V)' }, signal: '0_10V_OUT', wireColor: '#14b8a6' },
      { terminalId: 'DO3', secondaryTerminalId: 'PWR_G0', componentLabel: { lv: 'Gaisa aizbīdnis (24 V)', en: 'Air Damper (24 V)' }, signal: 'DO_24V_MOSFET', wireColor: '#a855f7' },
      { terminalId: 'DO4', secondaryTerminalId: 'PWR_G0', componentLabel: { lv: 'Sildīšanas sūkņa starprelejs (24 V)', en: 'Heating Pump Interposing Relay (24 V)' }, signal: 'DO_24V_MOSFET', wireColor: '#f43f5e' },
    ],
  },
  {
    id: 'plate-electric',
    name: {
      lv: 'Plākšņveida rekuperators + Elektriskais sildītājs (TTC/Pulser)',
      en: 'Plate Heat Exchanger + Electric Heater (TTC/Pulser)',
    },
    description: {
      lv: 'Iekārta ar plākšņu siltummaini, bypass aizbīdni un triaka jaudas regulatoru elektriskajam sildītājam.',
      en: 'Unit with plate exchanger, bypass damper, and triac power controller for electric heater.',
    },
    connections: [
      { terminalId: 'AI1', secondaryTerminalId: 'AGND_AI1', componentLabel: { lv: 'Pieplūdes sensors PT1000', en: 'Supply Air PT1000' }, signal: 'PT1000', wireColor: '#3b82f6' },
      { terminalId: 'AI2', secondaryTerminalId: 'AGND_AI1', componentLabel: { lv: 'Āra gaisa sensors PT1000', en: 'Outdoor Air PT1000' }, signal: 'PT1000', wireColor: '#06b6d4' },
      { terminalId: 'UI4', secondaryTerminalId: 'AGND_UI2', componentLabel: { lv: 'Izplūdes (pretapledošanas) PT1000', en: 'Exhaust De-icing PT1000' }, signal: 'PT1000', wireColor: '#6366f1' },
      { terminalId: 'DI1', secondaryTerminalId: 'DI_COM_1', componentLabel: { lv: 'Ugunsdrošības trauksme (NC)', en: 'Fire Alarm (NC)' }, signal: 'DI_DRY_CONTACT', wireColor: '#dc2626' },
      { terminalId: 'DI2', secondaryTerminalId: 'DI_COM_1', componentLabel: { lv: 'El. sildītāja pārkaršanas termostats (NC)', en: 'Electric Heater Overheat Trip (NC)' }, signal: 'DI_DRY_CONTACT', wireColor: '#e11d48' },
      { terminalId: 'DI3', secondaryTerminalId: 'DI_COM_1', componentLabel: { lv: 'Pieplūdes plūsmas ΔP presostats', en: 'Supply Airflow ΔP Switch' }, signal: 'DI_DRY_CONTACT', wireColor: '#0ea5e9' },
      { terminalId: 'AO1', secondaryTerminalId: 'AGND_AO', componentLabel: { lv: 'Regin TTC / Pulser vadība (0–10 V)', en: 'Regin TTC / Pulser Control (0–10 V)' }, signal: '0_10V_OUT', wireColor: '#f59e0b' },
      { terminalId: 'AO2', secondaryTerminalId: 'AGND_AO', componentLabel: { lv: 'Plākšņu rekuperatora Bypass pievads (0–10 V)', en: 'Plate Exchanger Bypass Actuator (0–10 V)' }, signal: '0_10V_OUT', wireColor: '#10b981' },
      { terminalId: 'AO4', secondaryTerminalId: 'AGND_AO', componentLabel: { lv: 'Pieplūdes EC ventilators (0–10 V)', en: 'Supply EC Fan (0–10 V)' }, signal: '0_10V_OUT', wireColor: '#22c55e' },
      { terminalId: 'AO5', secondaryTerminalId: 'AGND_AO', componentLabel: { lv: 'Nosūces EC ventilators (0–10 V)', en: 'Extract EC Fan (0–10 V)' }, signal: '0_10V_OUT', wireColor: '#14b8a6' },
    ],
  },
  {
    id: 'cooling-co2',
    name: {
      lv: 'Pilna klimata iekārta: Dzesēšana (DX/Ūdens) + CO₂ vadība',
      en: 'Full Climate AHU: Cooling (DX/Chilled Water) + CO₂ Control',
    },
    description: {
      lv: 'Pieprasījuma ventilācija (DCV) ar CO₂ devēju, kanālu spiediena kontroli un dzesēšanas sekciju.',
      en: 'Demand-Controlled Ventilation (DCV) with CO₂ transmitter, duct pressure control, and cooling stage.',
    },
    connections: [
      { terminalId: 'AI1', secondaryTerminalId: 'AGND_AI1', componentLabel: { lv: 'Pieplūdes sensors PT1000', en: 'Supply Air PT1000' }, signal: 'PT1000', wireColor: '#3b82f6' },
      { terminalId: 'AI2', secondaryTerminalId: 'AGND_AI1', componentLabel: { lv: 'Āra gaisa sensors PT1000', en: 'Outdoor Air PT1000' }, signal: 'PT1000', wireColor: '#06b6d4' },
      { terminalId: 'AI3', secondaryTerminalId: 'AGND_AI2', componentLabel: { lv: 'Nosūces sensors PT1000', en: 'Extract Air PT1000' }, signal: 'PT1000', wireColor: '#8b5cf6' },
      { terminalId: 'UI1', secondaryTerminalId: 'AGND_UI1', componentLabel: { lv: 'Pieplūdes spiediens ΔP (0–10 V)', en: 'Supply Duct Pressure ΔP (0–10 V)' }, signal: '0_10V_IN', wireColor: '#0284c7' },
      { terminalId: 'UI2', secondaryTerminalId: 'AGND_UI1', componentLabel: { lv: 'Nosūces spiediens ΔP (0–10 V)', en: 'Extract Duct Pressure ΔP (0–10 V)' }, signal: '0_10V_IN', wireColor: '#0d9488' },
      { terminalId: 'UI3', secondaryTerminalId: 'AGND_UI2', componentLabel: { lv: 'CO₂ devējs 0–2000 ppm (0–10 V)', en: 'CO₂ Transmitter 0–2000 ppm (0–10 V)' }, signal: '0_10V_IN', wireColor: '#84cc16' },
      { terminalId: 'AO1', secondaryTerminalId: 'AGND_AO', componentLabel: { lv: 'Sildīšanas vārsts (0–10 V)', en: 'Heating Valve (0–10 V)' }, signal: '0_10V_OUT', wireColor: '#f59e0b' },
      { terminalId: 'AO3', secondaryTerminalId: 'AGND_AO', componentLabel: { lv: 'Dzesēšanas vārsts / DX (0–10 V)', en: 'Cooling Valve / DX (0–10 V)' }, signal: '0_10V_OUT', wireColor: '#38bdf8' },
      { terminalId: 'DO6', secondaryTerminalId: 'PWR_G0', componentLabel: { lv: 'Dzesēšanas sūknis / DX palaide', en: 'Cooling Pump / DX Enable' }, signal: 'DO_24V_MOSFET', wireColor: '#0369a1' },
    ],
  },
];

// === RETROFIT SENSORU SADERĪBAS MATRICA (MODULE 3) ===
export const SENSOR_RETROFIT_MATRIX: SensorRetrofitRule[] = [
  {
    sensorType: 'PT1000',
    status: 'DIRECT_COMPATIBLE',
    targetTerminalGroup: 'AI',
    action: {
      lv: 'Var atstāt bez izmaiņām',
      en: 'Keep as-is (Direct match)',
    },
    technicalNote: {
      lv: 'Regin Corrigo standarta temperatūras sensors. Pirms pieslēgšanas izmēri pretestību (piem., 20 °C ≈ 1077.9 Ω).',
      en: 'Native Regin Corrigo temperature sensor. Verify resistance before connecting (e.g., 20 °C ≈ 1077.9 Ω).',
    },
  },
  {
    sensorType: '0–10 V DC',
    status: 'DIRECT_COMPATIBLE',
    targetTerminalGroup: 'UI',
    action: {
      lv: 'Var atstāt — pieslēdz pie UI (vai AI) un apvieno AGnd/G0',
      en: 'Keep — wire to UI (or AI) and share AGnd/G0',
    },
    technicalNote: {
      lv: 'Konfigurē mērogojumu (Min/Max vērtības) Application Tool. Pārbaudi devēja 24 V barošanas kopējo zemi.',
      en: 'Configure scaling (Min/Max) in Application Tool. Verify shared 24 V power common.',
    },
  },
  {
    sensorType: '4–20 mA',
    status: 'ADAPTER_REQUIRED',
    targetTerminalGroup: 'UI',
    action: {
      lv: 'Nepieciešams 500 Ω precīzijas rezistors (pārveido uz 2–10 V)',
      en: 'Requires 500 Ω precision shunt resistor (converts to 2–10 V)',
    },
    technicalNote: {
      lv: 'Pieslēdz 500 Ω (0.1% vai 0.5%) rezistoru paralēli starp UI ieeju un AGnd, tad Application Tool iestati 2–10 V skalu.',
      en: 'Install a 500 Ω precision resistor across UI and AGnd, then scale input as 2–10 V in Application Tool.',
    },
  },
  {
    sensorType: 'Ni1000 (LG-Ni1000 / Siemens)',
    status: 'REPLACE_REQUIRED',
    targetTerminalGroup: 'NONE',
    action: {
      lv: 'Ieteicams nomainīt pret PT1000',
      en: 'Recommended to replace with PT1000',
    },
    technicalNote: {
      lv: 'Siemens Synco/Climatix bieži izmanto LG-Ni1000 (atšķirīga līkne no DIN Ni1000 un PT1000). Nomaiņa pret PT1000 novērš 2–6 °C mērījumu nobīdi.',
      en: 'Siemens systems often use LG-Ni1000 which differs from PT1000. Replacing with PT1000 prevents 2–6 °C drift.',
    },
  },
  {
    sensorType: 'NTC10k (Carel / Danfoss)',
    status: 'REPLACE_REQUIRED',
    targetTerminalGroup: 'NONE',
    action: {
      lv: 'Obligāti jānomaina pret PT1000',
      en: 'Must replace with PT1000',
    },
    technicalNote: {
      lv: 'Corrigo ventilācijas aplikācija standarta režīmā neatbalsta NTC10k (negatīva temperatūras koeficienta) līkni.',
      en: 'Corrigo standard ventilation firmware does not support NTC10k negative-coefficient curves.',
    },
  },
  {
    sensorType: 'PT100',
    status: 'REPLACE_REQUIRED',
    targetTerminalGroup: 'NONE',
    action: {
      lv: 'Jānomaina pret PT1000 vai jāizmanto 0–10 V pārveidotājs',
      en: 'Replace with PT1000 or add a 0–10 V transmitter',
    },
    technicalNote: {
      lv: 'PT100 ir 10x mazāka pretestība (100 Ω pie 0 °C) un bez ārēja pārveidotāja radīs sensora kļūdu.',
      en: 'PT100 has 10x lower resistance (100 Ω at 0 °C) and will trigger a sensor fault directly on Corrigo.',
    },
  },
];

// === PILNA IEC 60751 PT1000 PRETESTĪBU TABULA (-30 °C līdz +100 °C) ===
export const PT1000_TABLE: Pt1000Point[] = [
  { tempC: -30, ohms: 882.2 },
  { tempC: -25, ohms: 901.9 },
  { tempC: -20, ohms: 921.6 },
  { tempC: -15, ohms: 941.2 },
  { tempC: -10, ohms: 960.9 },
  { tempC: -5, ohms: 980.4 },
  { tempC: 0, ohms: 1000.0 },
  { tempC: 5, ohms: 1019.5 },
  { tempC: 10, ohms: 1039.0 },
  { tempC: 15, ohms: 1058.5 },
  { tempC: 18, ohms: 1070.2 },
  { tempC: 20, ohms: 1077.9 },
  { tempC: 22, ohms: 1085.7 },
  { tempC: 25, ohms: 1097.3 },
  { tempC: 30, ohms: 1116.7 },
  { tempC: 35, ohms: 1136.1 },
  { tempC: 40, ohms: 1155.4 },
  { tempC: 45, ohms: 1174.7 },
  { tempC: 50, ohms: 1194.0 },
  { tempC: 55, ohms: 1213.2 },
  { tempC: 60, ohms: 1232.4 },
  { tempC: 65, ohms: 1251.6 },
  { tempC: 70, ohms: 1270.8 },
  { tempC: 75, ohms: 1289.9 },
  { tempC: 80, ohms: 1309.0 },
  { tempC: 85, ohms: 1328.0 },
  { tempC: 90, ohms: 1347.1 },
  { tempC: 95, ohms: 1366.1 },
  { tempC: 100, ohms: 1385.1 },
];

// === IEC 60751 CALLENDAR-VAN DUSEN APRĒĶINA FUNKCIJAS SLĪDNIM UN MULTIMETRAM ===
const R0 = 1000.0;
const CVD_A = 3.9083e-3;
const CVD_B = -5.775e-7;
const CVD_C = -4.183e-12;

/** Precīzi aprēķina PT1000 pretestību (Ω) pie jebkuras temperatūras (°C) */
export function pt1000TempToOhms(tempC: number): number {
  const resistance =
    tempC >= 0
      ? R0 * (1 + CVD_A * tempC + CVD_B * tempC * tempC)
      : R0 *
        (1 +
          CVD_A * tempC +
          CVD_B * tempC * tempC +
          CVD_C * (tempC - 100) * tempC * tempC * tempC);
  return Math.round(resistance * 10) / 10;
}

/** Precīzi aprēķina temperatūru (°C) no izmērītās PT1000 pretestības (Ω) */
export function pt1000OhmsToTemp(ohms: number): number {
  if (ohms >= R0) {
    const discriminant = CVD_A * CVD_A - 4 * CVD_B * (1 - ohms / R0);
    const temp = (-CVD_A + Math.sqrt(Math.max(0, discriminant))) / (2 * CVD_B);
    return Math.round(temp * 10) / 10;
  }
  // Newton-Raphson iterācija negatīvām temperatūrām (< 0 °C)
  let t = (ohms - R0) / 3.9083;
  for (let i = 0; i < 8; i++) {
    const f =
      R0 * (1 + CVD_A * t + CVD_B * t * t + CVD_C * (t - 100) * t * t * t) -
      ohms;
    const df =
      R0 * (CVD_A + 2 * CVD_B * t + CVD_C * (4 * t * t * t - 300 * t * t));
    t -= f / df;
  }
  return Math.round(t * 10) / 10;
}

/** Virtuālā multimetra diagnostika tehniķim */
export function diagnosePt1000Ohms(ohms: number): Pt1000DiagnosticResult {
  if (!Number.isFinite(ohms) || ohms > 2500) {
    return {
      status: 'OPEN_CIRCUIT',
      estimatedTempC: null,
      corrigoDisplayHint: {
        lv: 'Corrigo rāda ~ +150 °C vai "Sensor Error" (pārrāvums)',
        en: 'Corrigo displays ~ +150 °C or "Sensor Error" (open circuit)',
      },
      action: {
        lv: 'Vada pārrāvums, vaļīga spaile AI/AGnd vai bojāts sensors. Pārbaudi spailes un kabeļa veselumu.',
        en: 'Broken wire, loose AI/AGnd terminal, or failed sensor. Check terminations and cable continuity.',
      },
    };
  }

  if (ohms < 500) {
    return {
      status: 'SHORT_CIRCUIT',
      estimatedTempC: null,
      corrigoDisplayHint: {
        lv: 'Corrigo rāda ~ -50 °C vai "Sensor Error" (īssavienojums)',
        en: 'Corrigo displays ~ -50 °C or "Sensor Error" (short circuit)',
      },
      action: {
        lv: 'Īssavienojums sensora kabelī vai pieslēgts nepareizs sensors (piem., PT100). Atvieno kabeli no spailes un mēri vēlreiz.',
        en: 'Short circuit in cable or wrong sensor type (e.g., PT100). Disconnect leads from controller and re-measure.',
      },
    };
  }

  const tempC = pt1000OhmsToTemp(ohms);

  if (tempC < -40 || tempC > 120) {
    return {
      status: 'OUT_OF_HVAC_RANGE',
      estimatedTempC: tempC,
      corrigoDisplayHint: {
        lv: `Ārpus tipiskā HVAC diapazona (${tempC} °C)`,
        en: `Outside typical HVAC range (${tempC} °C)`,
      },
      action: {
        lv: 'Pārbaudi, vai nav pievienots cits sensora tips (NTC10k vai korodējis savienojums ar papildu pretestību).',
        en: 'Check for wrong sensor type (NTC10k) or corroded splice adding resistance.',
      },
    };
  }

  return {
    status: 'VALID',
    estimatedTempC: tempC,
    corrigoDisplayHint: {
      lv: `Vesels PT1000 sensors -> atbilst ${tempC} °C`,
      en: `Healthy PT1000 sensor -> corresponds to ${tempC} °C`,
    },
    action: {
      lv: 'Mērījums normā. Ja displejs rāda citu temperatūru, pārbaudi vai Application Tool ieeja nav iestatīta uz 0–10 V.',
      en: 'Reading is valid. If display disagrees, verify input is not configured as 0–10 V in Application Tool.',
    },
  };
}
