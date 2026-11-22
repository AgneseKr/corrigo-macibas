// src/data/hardwareAssets.ts
// Structured config referencing Regin controller visuals in public/images/corrigo/
// and exact 1:1 SVG overlay coordinates so terminal hotspots, LEDs, and labels
// remain sharp offline or when the user swaps in their own site photos.

import type { BilingualText } from './corrigoArdo28Data';

export type HardwareAssetId = 'ardo-28' | 'ardo-15' | 'corrigo-e28' | 'e3-dsp';

export interface HardwareHotspot {
  id: string;
  /** Optional terminalId matching corrigoArdo28Data.ts when it represents a wiring pin */
  terminalId?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  shape?: 'circle' | 'rect';
  category: 'POWER' | 'AI' | 'UI' | 'DI' | 'AO' | 'DO' | 'COMM' | 'DISPLAY' | 'LED';
  label: string;
  title: BilingualText;
  description: BilingualText;
  installerDifference?: BilingualText;
}

export interface HardwareAssetConfig {
  id: HardwareAssetId;
  name: BilingualText;
  modelCode: string;
  generation: 'ARDO_GEN5' | 'LEGACY_GEN3' | 'ACCESSORY';
  imagePath: string;
  fallbackNote: BilingualText;
  viewBoxWidth: number;
  viewBoxHeight: number;
  hotspots: HardwareHotspot[];
}

export const HARDWARE_ASSETS: Record<HardwareAssetId, HardwareAssetConfig> = {
  'ardo-28': {
    id: 'ardo-28',
    name: {
      lv: 'Corrigo Ardo 28 I/O (5. paaudze)',
      en: 'Corrigo Ardo 28 I/O (Gen 5)',
    },
    modelCode: 'VCA282W-4 / VCA282DW-4',
    generation: 'ARDO_GEN5',
    imagePath: './images/corrigo/corrigo-ardo-28.svg',
    fallbackNote: {
      lv: 'Vari aizstāt /public/images/corrigo/corrigo-ardo-28.svg vai augšupielādēt savu objekta foto.',
      en: 'Replace /public/images/corrigo/corrigo-ardo-28.svg or upload your own site photo.',
    },
    viewBoxWidth: 960,
    viewBoxHeight: 540,
    hotspots: [
      {
        id: 'ardo28-pwr-g',
        terminalId: 'PWR_G',
        x: 64,
        y: 44,
        width: 24,
        height: 28,
        shape: 'circle',
        category: 'POWER',
        label: '1: G (24V)',
        title: { lv: 'Spaile 1 — G (24 V AC/DC)', en: 'Terminal 1 — G (24 V AC/DC)' },
        description: {
          lv: 'Galvenā 24 V AC/DC barošanas ieeja kontrolierim. Izmanto atsevišķu drošības transformatoru.',
          en: 'Main 24 V AC/DC power input for the controller. Use a dedicated safety transformer.',
        },
        installerDifference: {
          lv: 'Ardo atbalsta 21–27 V AC vai 21–30 V DC ar augstāku efektivitāti.',
          en: 'Ardo supports 21–27 V AC or 21–30 V DC with improved power efficiency.',
        },
      },
      {
        id: 'ardo28-pwr-g0',
        terminalId: 'PWR_G0',
        x: 102,
        y: 44,
        width: 24,
        height: 28,
        shape: 'circle',
        category: 'POWER',
        label: '2: G0 (0V)',
        title: { lv: 'Spaile 2 — G0 (0 V / Kopējā zeme)', en: 'Terminal 2 — G0 (0 V Common)' },
        description: {
          lv: 'Sistēmas 0 V atsauce. Obligāti jāapvieno ar aktīvo 0–10 V devēju un pievadu 0 V.',
          en: 'System 0 V reference. Must be bonded with active 0–10 V transmitters and actuators.',
        },
      },
      {
        id: 'ardo28-rs485-1',
        terminalId: 'COMM_RS485_1',
        x: 168,
        y: 36,
        width: 80,
        height: 46,
        shape: 'rect',
        category: 'COMM',
        label: 'RS485-1 (60-62)',
        title: { lv: 'RS485 Ports 1 (60/61/62 — A/B/N)', en: 'RS485 Port 1 (60/61/62 — A/B/N)' },
        description: {
          lv: 'Galvenais RS485 interfeiss Modbus RTU vai EXOline savienojumam ar BMS vai paplašinājuma moduļiem.',
          en: 'Primary RS485 interface for Modbus RTU or EXOline BMS integration.',
        },
      },
      {
        id: 'ardo28-rs485-2',
        terminalId: 'COMM_RS485_2',
        x: 260,
        y: 36,
        width: 80,
        height: 46,
        shape: 'rect',
        category: 'COMM',
        label: 'RS485-2 (70-72)',
        title: { lv: 'RS485 Ports 2 (70/71/72 — Modbus Master)', en: 'RS485 Port 2 (70/71/72 — Modbus Master)' },
        description: {
          lv: 'Neatkarīgs otrais RS485 ports frekvences pārveidotāju (VFD), skaitītāju vai telpas sensoru lasīšanai.',
          en: 'Independent second RS485 bus for driving VFDs, meters, or Modbus room sensors.',
        },
      },
      {
        id: 'ardo28-eth',
        terminalId: 'COMM_ETH',
        x: 360,
        y: 36,
        width: 70,
        height: 46,
        shape: 'rect',
        category: 'COMM',
        label: 'RJ45 TCP/IP',
        title: { lv: 'Iebūvēts TCP/IP + CLOUDigo ports', en: 'Built-in TCP/IP + CLOUDigo Port' },
        description: {
          lv: 'Tiešs savienojums Web UI, Application Tool, Modbus TCP, BACnet/IP un Regin CLOUDigo mākonim.',
          en: 'Direct access for Web UI, Application Tool, Modbus TCP, BACnet/IP, and Regin CLOUDigo.',
        },
        installerDifference: {
          lv: 'Atšķirībā no vecā Corrigo E (kur TCP/IP bija tikai "W" modeļiem bez Web/CLOUDigo), Ardo standarta komplektācijā nodrošina pilnu Web serveri un CLOUDigo.',
          en: 'Unlike legacy Corrigo E (where TCP/IP was W-only without modern Web/CLOUDigo), Ardo provides full Web UI and CLOUDigo natively.',
        },
      },
      {
        id: 'ardo28-ao',
        terminalId: 'AO1',
        x: 456,
        y: 36,
        width: 192,
        height: 46,
        shape: 'rect',
        category: 'AO',
        label: 'AO1–AO5 + AGnd (40-45)',
        title: { lv: 'Analogās izejas AO1–AO5 (0–10 V DC)', en: 'Analog Outputs AO1–AO5 (0–10 V DC)' },
        description: {
          lv: 'Spailes 40–44 (AO1–AO5) un 45 (AGnd). Vada sildīšanas/dzesēšanas vārstus, rotoru un EC ventilatorus.',
          en: 'Pins 40–44 (AO1–AO5) and 45 (AGnd). Controls heating/cooling valves, rotor, and EC fans.',
        },
        installerDifference: {
          lv: 'Ardo izmanto atsevišķu spaili 45 (AGnd) visām 5 analogajām izejām, samazinot zemes cilpu traucējumus.',
          en: 'Ardo dedicates pin 45 (AGnd) for all 5 analog outputs, reducing ground-loop interference.',
        },
      },
      {
        id: 'ardo28-do',
        terminalId: 'DO1',
        x: 658,
        y: 36,
        width: 252,
        height: 46,
        shape: 'rect',
        category: 'DO',
        label: 'GDO + DO1–DO7 (50-57)',
        title: { lv: 'Digitālās izejas GDO + DO1–DO7 (MOSFET 0.5A)', en: 'Digital Outputs GDO + DO1–DO7 (MOSFET 0.5A)' },
        description: {
          lv: 'Spailes 50 (GDO barošana 24 V) un 51–57 (DO1–DO7). Maks. 0.5 A uz izeju, kopā max 2 A.',
          en: 'Pin 50 (GDO 24 V supply) and pins 51–57 (DO1–DO7). Max 0.5 A per output, 2 A total.',
        },
      },
      {
        id: 'ardo28-ai',
        terminalId: 'AI1',
        x: 56,
        y: 458,
        width: 194,
        height: 46,
        shape: 'rect',
        category: 'AI',
        label: 'AI1–AI4 + AGnd (10-15)',
        title: { lv: 'Analogās ieejas AI1–AI4 (PT1000 / 0–10 V)', en: 'Analog Inputs AI1–AI4 (PT1000 / 0–10 V)' },
        description: {
          lv: 'Spailes 10–15 ar divām AGnd atsaucēm (12 un 15). Primāri PT1000 temperatūras sensoriem.',
          en: 'Pins 10–15 with dual AGnd terminals (12 and 15). Primarily for PT1000 temperature sensors.',
        },
      },
      {
        id: 'ardo28-di',
        terminalId: 'DI1',
        x: 260,
        y: 458,
        width: 318,
        height: 46,
        shape: 'rect',
        category: 'DI',
        label: 'DI1–DI8 + +C (20-29)',
        title: { lv: 'Digitālās ieejas DI1–DI8 + +C (20–29)', en: 'Digital Inputs DI1–DI8 + +C (20–29)' },
        description: {
          lv: 'Sausie kontakti pret +24 V DC (+C, spailes 24 un 29). DI1/DI2 drošības ķēdēm jābūt NC!',
          en: 'Dry contacts referenced to +24 V DC (+C, pins 24 and 29). DI1/DI2 safety loops must be NC!',
        },
      },
      {
        id: 'ardo28-ui',
        terminalId: 'UI1',
        x: 588,
        y: 458,
        width: 192,
        height: 46,
        shape: 'rect',
        category: 'UI',
        label: 'UI1–UI4 + AGnd (30-35)',
        title: { lv: 'Universālās ieejas UI1–UI4 (PT1000 / 0–10V / DI)', en: 'Universal Inputs UI1–UI4 (PT1000 / 0–10V / DI)' },
        description: {
          lv: 'Spailes 30–35. Elastīgas ieejas ΔP spiedienam, CO₂, RH vai papildu PT1000/DI signāliem.',
          en: 'Pins 30–35. Flexible channels for ΔP pressure, CO₂, RH, or extra PT1000/DI.',
        },
      },
      {
        id: 'ardo28-extdisp',
        terminalId: 'COMM_DISP',
        x: 818,
        y: 458,
        width: 72,
        height: 46,
        shape: 'rect',
        category: 'COMM',
        label: '4P4C Ext Disp',
        title: { lv: 'Ārējā displeja ports (E3-DSP / ED-RU)', en: 'External Display Port (E3-DSP / ED-RU)' },
        description: {
          lv: 'Ļauj pieslēgt ārējo displeju pie sadales skapja durvīm vai telpas bloku.',
          en: 'Connects panel-door E3-DSP display or room unit.',
        },
      },
      {
        id: 'ardo28-lcd',
        x: 424,
        y: 152,
        width: 452,
        height: 238,
        shape: 'rect',
        category: 'DISPLAY',
        label: 'Built-in LCD + Keypad',
        title: { lv: 'Iebūvētais 4-rindu displejs un pogas (DW modelis)', en: 'Built-in 4-line Display & Keypad (DW model)' },
        description: {
          lv: 'VCA282DW-4 ietver iebūvētu LCD displeju un spiedpogas piekļuves līmeņiem (Operator/Service/Admin).',
          en: 'VCA282DW-4 includes an integrated backlit LCD and tactile keys for Operator/Service/Admin menus.',
        },
      },
      {
        id: 'ardo28-leds',
        x: 68,
        y: 286,
        width: 290,
        height: 106,
        shape: 'rect',
        category: 'LED',
        label: 'Status LEDs',
        title: { lv: 'Diagnostikas gaismas diodes (LED)', en: 'Diagnostic Status LEDs' },
        description: {
          lv: 'PWR (zaļš = 24 V OK), RUN/CLOUDigo (darbība un mākoņa statuss), TX/RX 485 (kopnes datu plūsma), ALARM (sarkans = aktīva kļūda).',
          en: 'PWR (green = 24 V OK), RUN/CLOUDigo, TX/RX 485 bus traffic, and ALARM indicator.',
        },
      },
    ],
  },

  'ardo-15': {
    id: 'ardo-15',
    name: {
      lv: 'Corrigo Ardo 15 I/O (Kompaktais)',
      en: 'Corrigo Ardo 15 I/O (Compact)',
    },
    modelCode: 'VCA152W-4',
    generation: 'ARDO_GEN5',
    imagePath: './images/corrigo/corrigo-ardo-15.svg',
    fallbackNote: {
      lv: 'Kompaktais 15 I/O kontrolieris mazākām AHU sistēmām bez iebūvēta displeja.',
      en: 'Compact 15 I/O controller for smaller AHU units without built-in display.',
    },
    viewBoxWidth: 720,
    viewBoxHeight: 540,
    hotspots: [
      {
        id: 'ardo15-pwr',
        terminalId: 'PWR_G',
        x: 64,
        y: 34,
        width: 80,
        height: 50,
        shape: 'rect',
        category: 'POWER',
        label: '1:G / 2:G0',
        title: { lv: 'Barošana 24 V AC/DC (G / G0)', en: 'Power Supply 24 V AC/DC (G / G0)' },
        description: {
          lv: 'Identiska barošanas arhitektūra kā Ardo 28 I/O modelim.',
          en: 'Identical power supply architecture to Ardo 28 I/O.',
        },
      },
      {
        id: 'ardo15-eth',
        terminalId: 'COMM_ETH',
        x: 252,
        y: 34,
        width: 74,
        height: 50,
        shape: 'rect',
        category: 'COMM',
        label: 'TCP/IP',
        title: { lv: 'Iebūvēts TCP/IP + CLOUDigo', en: 'Built-in TCP/IP + CLOUDigo' },
        description: {
          lv: 'Pilna Web UI, Application Tool, BACnet/IP un CLOUDigo funkcionalitāte arī kompaktajā 15 I/O versijā.',
          en: 'Full Web UI, Application Tool, BACnet/IP, and CLOUDigo support in compact 15 I/O chassis.',
        },
      },
      {
        id: 'ardo15-ao',
        terminalId: 'AO1',
        x: 342,
        y: 34,
        width: 136,
        height: 50,
        shape: 'rect',
        category: 'AO',
        label: 'AO1–AO3 + AGnd',
        title: { lv: '3x Analogās izejas (AO1–AO3)', en: '3x Analog Outputs (AO1–AO3)' },
        description: {
          lv: 'Sildīšana, rekuperators un ventilatora ātruma vadība (0–10 V).',
          en: 'Heating, heat recovery, and fan speed control (0–10 V).',
        },
      },
      {
        id: 'ardo15-do',
        terminalId: 'DO1',
        x: 488,
        y: 34,
        width: 166,
        height: 50,
        shape: 'rect',
        category: 'DO',
        label: 'GDO + DO1–DO4',
        title: { lv: '4x Digitālās izejas (DO1–DO4)', en: '4x Digital Outputs (DO1–DO4)' },
        description: {
          lv: 'Ventilatoru starti, gaisa aizbīdnis un sūknis/trauksme caur GDO 24 V barošanu.',
          en: 'Fan start, damper, and pump/alarm via GDO 24 V supply.',
        },
      },
      {
        id: 'ardo15-ai',
        terminalId: 'AI1',
        x: 64,
        y: 456,
        width: 108,
        height: 50,
        shape: 'rect',
        category: 'AI',
        label: 'AI1–AI2 + AGnd',
        title: { lv: '2x Analogās ieejas (AI1–AI2)', en: '2x Analog Inputs (AI1–AI2)' },
        description: {
          lv: 'Parasti pieplūdes un āra gaisa PT1000 sensoriem.',
          en: 'Typically assigned to supply and outdoor PT1000 sensors.',
        },
      },
      {
        id: 'ardo15-di',
        terminalId: 'DI1',
        x: 184,
        y: 456,
        width: 174,
        height: 50,
        shape: 'rect',
        category: 'DI',
        label: 'DI1–DI4 + +C',
        title: { lv: '4x Digitālās ieejas (DI1–DI4)', en: '4x Digital Inputs (DI1–DI4)' },
        description: {
          lv: 'Ugunsdrošības NC, aizsalšanas/pārkaršanas NC un gaisa plūsmas apstiprinājumi.',
          en: 'Fire NC, frost/overheat NC, and airflow run confirmation.',
        },
      },
      {
        id: 'ardo15-ui',
        terminalId: 'UI1',
        x: 370,
        y: 456,
        width: 108,
        height: 50,
        shape: 'rect',
        category: 'UI',
        label: 'UI1–UI2 + AGnd',
        title: { lv: '2x Universālās ieejas (UI1–UI2)', en: '2x Universal Inputs (UI1–UI2)' },
        description: {
          lv: 'Konfigurējamas kā PT1000, 0–10 V (ΔP/CO₂) vai papildu DI.',
          en: 'Configurable as PT1000, 0–10 V (ΔP/CO₂), or extra DI.',
        },
      },
    ],
  },

  'corrigo-e28': {
    id: 'corrigo-e28',
    name: {
      lv: 'Legacy Corrigo E28 ar displeju (3. paaudze)',
      en: 'Legacy Corrigo E28 with Display (Gen 3)',
    },
    modelCode: 'E283DW-3 / E283D-3',
    generation: 'LEGACY_GEN3',
    imagePath: './images/corrigo/corrigo-e28.svg',
    fallbackNote: {
      lv: 'Vecākās paaudzes Corrigo E korpuss ar zilo LCD un E tool programmēšanu.',
      en: 'Legacy Corrigo E enclosure with blue backlit LCD and E tool programming.',
    },
    viewBoxWidth: 960,
    viewBoxHeight: 540,
    hotspots: [
      {
        id: 'e28-pwr',
        x: 54,
        y: 34,
        width: 82,
        height: 50,
        shape: 'rect',
        category: 'POWER',
        label: 'G / G0',
        title: { lv: 'Barošana 24 V AC/DC (G / G0)', en: 'Power Supply 24 V AC/DC (G / G0)' },
        description: {
          lv: '24 V AC (+/-15%) vai 24 V DC. Pārbaudi rezerves daļu savietojamību — vecais E28 patērē vairāk mA pie displeja apgaismojuma.',
          en: '24 V AC (+/-15%) or 24 V DC. Note slightly different inrush current vs Ardo.',
        },
      },
      {
        id: 'e28-comm',
        x: 166,
        y: 34,
        width: 266,
        height: 50,
        shape: 'rect',
        category: 'COMM',
        label: 'RS485 + TCP/IP (tikai W)',
        title: { lv: 'Komunikācijas porti (E28 vs E283W)', en: 'Communication Ports (E28 vs E283W)' },
        description: {
          lv: 'Standarta E283D nav Ethernet porta — TCP/IP ir tikai "W" modeļos (E283W / E283DW). Atbalsta EXOline un Modbus, bet bez CLOUDigo.',
          en: 'Standard E283D lacks Ethernet — TCP/IP exists only on "W" models (E283W / E283DW). No CLOUDigo support.',
        },
        installerDifference: {
          lv: 'Ja objektā ir E283D bez "W", tad attālinātai piekļuvei jālieto RS485 EXOline vārteja vai jāmaina uz Ardo!',
          en: 'If replacing non-W E283D, upgrading to Ardo immediately adds Ethernet, Web UI & CLOUDigo.',
        },
      },
      {
        id: 'e28-ao',
        x: 454,
        y: 34,
        width: 196,
        height: 50,
        shape: 'rect',
        category: 'AO',
        label: 'AO1–AO5 + G0',
        title: { lv: 'Analogās izejas AO1–AO5 (kopā ar G0)', en: 'Analog Outputs AO1–AO5 (referenced to G0)' },
        description: {
          lv: 'Legacy E sērijā analogo izeju atsauce bieži ir apzīmēta kā G0 vai AGnd atkarībā no revīzijas.',
          en: 'On legacy E series, AO reference is labeled G0 or AGnd depending on hardware revision.',
        },
        installerDifference: {
          lv: 'Pārceļot vadus uz Ardo, pārbaudi atsauces spailes numuru 45 (AGnd) un pārliecinies par kopēju G0 tiltu.',
          en: 'When migrating wires to Ardo, land analog ground cleanly on pin 45 (AGnd).',
        },
      },
      {
        id: 'e28-lcd',
        x: 424,
        y: 152,
        width: 452,
        height: 238,
        shape: 'rect',
        category: 'DISPLAY',
        label: 'Legacy E-Series LCD',
        title: { lv: 'Vecās paaudzes displejs un E tool', en: 'Legacy Display & E tool Workflow' },
        description: {
          lv: 'Konfigurācija caur vecāko E tool programmatūru vai lokālo displeju. Piekļuves kodi (1111, 2222 u.c.) līdzīgi, bet izvēlnes struktūra lēnāka.',
          en: 'Configured via legacy E tool or front LCD. Slower menu navigation and no built-in responsive Web UI.',
        },
      },
    ],
  },

  'e3-dsp': {
    id: 'e3-dsp',
    name: {
      lv: 'E3-DSP Ārējais displeja modulis',
      en: 'E3-DSP External Display Unit',
    },
    modelCode: 'E3-DSP',
    generation: 'ACCESSORY',
    imagePath: './images/corrigo/e3-dsp.svg',
    fallbackNote: {
      lv: 'Saderīgs gan ar Legacy Corrigo E, gan ar jauno Corrigo Ardo caur 4P4C kabeli.',
      en: 'Compatible with both Legacy Corrigo E and new Corrigo Ardo via 4P4C cable.',
    },
    viewBoxWidth: 560,
    viewBoxHeight: 380,
    hotspots: [
      {
        id: 'e3dsp-lcd',
        x: 68,
        y: 92,
        width: 290,
        height: 142,
        shape: 'rect',
        category: 'DISPLAY',
        label: '4x20 Backlit LCD',
        title: { lv: '4x20 simbolu LCD ekrāns', en: '4x20 Character LCD Screen' },
        description: {
          lv: 'Parāda reāllaika temperatūras, darba režīmu, trauksmes un ļauj mainīt iestatījumus bez datora.',
          en: 'Displays live temperatures, run mode, alarms, and allows parameter editing without a laptop.',
        },
      },
      {
        id: 'e3dsp-keys',
        x: 372,
        y: 96,
        width: 146,
        height: 136,
        shape: 'rect',
        category: 'DISPLAY',
        label: 'Navigācijas pogas',
        title: { lv: '▲ ▼ ◀ ▶ un OK pogas', en: '▲ ▼ ◀ ▶ and OK Keys' },
        description: {
          lv: 'Izmanto ▲/▼ izvēlņu ritināšanai, OK apstiprināšanai un vērtību rediģēšanai, C atcelšanai.',
          en: 'Use ▲/▼ to scroll, OK to enter/edit, and C to cancel or go back.',
        },
      },
      {
        id: 'e3dsp-alarm',
        x: 198,
        y: 264,
        width: 140,
        height: 44,
        shape: 'rect',
        category: 'LED',
        label: 'ALARM poga',
        title: { lv: 'Trauksmju saraksts un kvitēšana', en: 'Alarm List & Acknowledgement' },
        description: {
          lv: 'Mirgojoša trauksme norāda uz nekvitētu avāriju. Nospied ALARM, lai apskatītu un atiestatītu.',
          en: 'Flashing alarm indicates an unacknowledged fault. Press ALARM to inspect and reset.',
        },
      },
    ],
  },
};
