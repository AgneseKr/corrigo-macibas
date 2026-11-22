// src/data/documentsData.ts
// Official Regin Corrigo engineering references, field cheatsheets, access codes,
// and commissioning protocol templates.

import type { BilingualText } from './corrigoArdo28Data';

export interface ReferenceDocument {
  id: string;
  code: string;
  category: 'MANUAL' | 'SOFTWARE' | 'PROTOCOL' | 'SCHEMATIC';
  title: BilingualText;
  description: BilingualText;
  highlights: BilingualText[];
  officialUrl: string;
  urlLabel: string;
}

export const REGIN_REFERENCE_DOCUMENTS: ReferenceDocument[] = [
  {
    id: 'doc-ardo-manual',
    code: 'VCA282 / VCA152',
    category: 'MANUAL',
    title: {
      lv: 'Corrigo Ardo 5.0 Instalācijas un Lietošanas Rokasgrāmata',
      en: 'Corrigo Ardo 5.0 Installation & User Manual',
    },
    description: {
      lv: 'Pilna informācija par VCA152W-4, VCA282W-4 un VCA282DW-4 montāžu uz DIN sliedes, spaiļu slodzēm (DO 0.5 A), AHU funkcijām un I/O konfigurāciju.',
      en: 'Complete documentation for VCA152W-4, VCA282W-4, and VCA282DW-4 DIN-rail mounting, DO current limits (0.5 A), AHU functions, and I/O mapping.',
    },
    highlights: [
      { lv: 'Barošana: 24 V AC (21–27 V) / 24 V DC (21–30 V)', en: 'Supply: 24 V AC (21–27 V) / 24 V DC (21–30 V)' },
      { lv: 'DO MOSFET slodze: maks. 0.5 A uz kanālu, kopā maks. 2 A caur GDO (50)', en: 'DO MOSFET load: max 0.5 A/ch, max 2 A total via GDO (50)' },
      { lv: 'Iebūvēts Web UI, Modbus TCP, BACnet/IP un CLOUDigo', en: 'Built-in Web UI, Modbus TCP, BACnet/IP, and CLOUDigo' },
    ],
    officialUrl: 'https://www.regincontrols.com/en-GB/products/corrigo-ardo/',
    urlLabel: 'regincontrols.com — Corrigo Ardo',
  },
  {
    id: 'doc-legacy-e',
    code: 'E8 / E15 / E28',
    category: 'MANUAL',
    title: {
      lv: 'Legacy Corrigo E (Gen 3) & E3-DSP Displeja Dokumentācija',
      en: 'Legacy Corrigo E (Gen 3) & E3-DSP Display Documentation',
    },
    description: {
      lv: 'Atsauces materiāls vecākas paaudzes E283D/W/DW kontrolieru apkopei, nomaiņai pret Ardo 5.0 un ārējā E3-DSP displeja pieslēgšanai caur 4P4C.',
      en: 'Reference for servicing legacy E283D/W/DW controllers, migrating to Ardo 5.0, and wiring external E3-DSP displays via 4P4C.',
    },
    highlights: [
      { lv: 'E3-DSP 4P4C displejs ir pilnībā saderīgs arī ar jauno Ardo sēriju', en: 'E3-DSP 4P4C display remains compatible with new Ardo series' },
      { lv: 'Vecie projekti programmēti ar E tool; migrējami uz Application Tool', en: 'Legacy projects use E tool; migrate configurations to Application Tool' },
    ],
    officialUrl: 'https://www.regincontrols.com/en-GB/products/corrigo/',
    urlLabel: 'regincontrols.com — Corrigo E & Accessories',
  },
  {
    id: 'doc-app-tool',
    code: 'APP TOOL / CLOUDigo',
    category: 'SOFTWARE',
    title: {
      lv: 'Regin Application Tool & CLOUDigo Mākoņa Platforma',
      en: 'Regin Application Tool & CLOUDigo Cloud Platform',
    },
    description: {
      lv: 'Oficiālais bezmaksas konfigurācijas rīks Windows videi: AHU veidņu ielāde, I/O pārkartēšana, tiešsaistes trendi un projektu migrācija.',
      en: 'Official configuration software: AHU template setup, I/O remapping, live trends, and legacy project conversion.',
    },
    highlights: [
      { lv: 'Noklusētā Ethernet IP: 10.0.48.94 vai DHCP (System → TCP/IP)', en: 'Default Ethernet IP: 10.0.48.94 or DHCP (System → TCP/IP)' },
      { lv: 'Tiešs savienojums ar datoru caur RJ45 bez speciāla USB pārveidotāja', en: 'Direct laptop connection via RJ45 without proprietary USB adapters' },
    ],
    officialUrl: 'https://www.regincontrols.com/en-GB/software/',
    urlLabel: 'regincontrols.com — Software Downloads',
  },
  {
    id: 'doc-bms-regs',
    code: 'MODBUS / BACNET',
    category: 'PROTOCOL',
    title: {
      lv: 'Corrigo Modbus RTU / TCP & BACnet/IP Reģistru Saraksts',
      en: 'Corrigo Modbus RTU / TCP & BACnet/IP Signal & Register List',
    },
    description: {
      lv: 'BMS integratoru atsauce: Input Registers (temperatūras, spiedieni), Holding Registers (uzdevumi, režīmi), Coils/Discrete Inputs un BACnet objekti.',
      en: 'BMS integration reference: Input/Holding Registers, Coils, Discrete Inputs, and BACnet object mappings.',
    },
    highlights: [
      { lv: 'RS485 Port 1 (60/61/62): Modbus RTU vai EXOline; nepieciešami 120 Ω terminatori', en: 'RS485 Port 1 (60/61/62): Modbus RTU or EXOline; 120 Ω end termination' },
      { lv: 'Modbus TCP ports: 502 | BACnet/IP UDP ports: 47808 (0xBAC0)', en: 'Modbus TCP port: 502 | BACnet/IP UDP port: 47808 (0xBAC0)' },
    ],
    officialUrl: 'https://www.regincontrols.com/en-GB/',
    urlLabel: 'regincontrols.com — Technical Documentation',
  },
];

export interface QuickFactItem {
  key: string;
  label: BilingualText;
  value: string;
  note: BilingualText;
}

export const CORRIGO_QUICK_FACTS: QuickFactItem[] = [
  {
    key: 'pin-service',
    label: { lv: 'Service piekļuves kods (noklusētais)', en: 'Service Access Code (default)' },
    value: '2222',
    note: { lv: 'Ļauj mainīt darba režīmu (Manual/Auto) un iestatījumus', en: 'Unlocks Manual Override, setpoints, and commissioning' },
  },
  {
    key: 'pin-admin',
    label: { lv: 'Admin piekļuves kods (noklusētais)', en: 'Admin Access Code (default)' },
    value: '1111',
    note: { lv: 'Pilna piekļuve I/O konfigurācijai un tīkla iestatījumiem', en: 'Full access to I/O mapping and network configuration' },
  },
  {
    key: 'default-ip',
    label: { lv: 'Noklusētā Ethernet IP adrese', en: 'Default Ethernet IP Address' },
    value: '10.0.48.94',
    note: { lv: 'Maska 255.255.255.0 (ja nav aktīvs DHCP serveris)', en: 'Subnet 255.255.255.0 (when DHCP is inactive)' },
  },
  {
    key: 'pt1000-0',
    label: { lv: 'PT1000 pretestība pie 0 °C / 20 °C', en: 'PT1000 Resistance at 0 °C / 20 °C' },
    value: '1000.0 Ω / 1077.9 Ω',
    note: { lv: 'Pārrāvums (OL) = +150 °C; īssavienojums (<500 Ω) = -50 °C', en: 'Open (OL) = +150 °C; short (<500 Ω) = -50 °C' },
  },
  {
    key: 'shunt-420',
    label: { lv: '4–20 mA pārveidošana uz UI ieeju', en: '4–20 mA Adaptation on UI' },
    value: '500 Ω (0.1%) → 2–10 V',
    note: { lv: 'Rezistors paralēli starp UI un AGnd spaili', en: 'Precision resistor wired across UI and AGnd' },
  },
  {
    key: 'fan-delay',
    label: { lv: 'Tipiskā ventilatora plūsmas aizkave', en: 'Typical Fan Airflow Proof Delay' },
    value: '30 s (DI3 / DI4)',
    note: { lv: 'Ja ΔP presostats neaizveras, izlec Fan Fault', en: 'Triggers Fan Fault if ΔP switch fails to close' },
  },
  {
    key: 'frost-limit',
    label: { lv: 'Ūdens kalorifera aizsalšanas robeža', en: 'Water Coil Frost Alarm Threshold' },
    value: '< 7.0 °C (AI4) / NC (DI2)',
    note: { lv: 'Zem sliekšņa: apstādina AHU, atver vārstu 100%, ieslēdz sūkni', en: 'Stops fans, drives valve 100% open, runs pump' },
  },
  {
    key: 'do-limit',
    label: { lv: 'DO1–DO7 MOSFET slodzes ierobežojums', en: 'DO1–DO7 MOSFET Output Rating' },
    value: '0.5 A / kanāls (max 2 A)',
    note: { lv: '230 V slodzēm OBLIGĀTI 24 V starprelejs + G→GDO pārmetnis!', en: '230 V loads REQUIRE 24 V interposing relay + G→GDO jumper!' },
  },
];
