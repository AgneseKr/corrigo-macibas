// src/data/i18n.ts
// Primary UI in Latvian (for field technicians) with clean EN toggle.

import type { BilingualText } from './corrigoArdo28Data';
import type { Language } from '../types/training';

export function pickText(text: BilingualText, lang: Language): string {
  return text[lang];
}

export const UI_STRINGS = {
  appTitle: {
    lv: 'Regin Corrigo Tehniķu Mācību Laboratorija',
    en: 'Regin Corrigo Technician Training Lab',
  },
  appSubtitle: {
    lv: 'HVAC & BMS lauka inženieru interaktīvais simulators',
    en: 'HVAC & BMS Field Engineering Interactive Simulator',
  },
  overallProgress: {
    lv: 'Kopējais progress',
    en: 'Overall Progress',
  },
  markModuleComplete: {
    lv: 'Atzīmēt moduli kā apgūtu',
    en: 'Mark Module Completed',
  },
  moduleCompletedBadge: {
    lv: 'Apgūts',
    en: 'Completed',
  },
  resetProgress: {
    lv: 'Atiestatīt progresu',
    en: 'Reset Progress',
  },
  nav: {
    visualizer: {
      lv: 'AHU + Automātika (Live)',
      en: 'AHU + Automation (Live)',
    },
    constructor: {
      lv: 'AHU Konstruktors & Kabeļi',
      en: 'AHU Constructor & Cables',
    },
    module1: {
      lv: '1. Aparatūra: E vs. Ardo',
      en: '1. Hardware: E vs. Ardo',
    },
    module2: {
      lv: '2. Slēgumu Laboratorija',
      en: '2. Wiring Sandbox',
    },
    module3: {
      lv: '3. Retrofit Vednis',
      en: '3. Retrofit Wizard',
    },
    module4: {
      lv: '4. Ieregulēšana & PID',
      en: '4. Commissioning & PID',
    },
    module5: {
      lv: '5. Kļūdu Diagnostika (10)',
      en: '5. Troubleshooting (10)',
    },
    exam: {
      lv: 'Sertifikācijas Eksāmens',
      en: 'Certification Exam',
    },
    docs: {
      lv: 'Dokumenti & Atsauces',
      en: 'Documents & References',
    },
  },
  manufacturerPluginBadge: {
    lv: 'Aktīvais ražotājs: AB Regin (Corrigo sērija)',
    en: 'Active Platform: AB Regin (Corrigo Series)',
  },
  extensibleHint: {
    lv: 'Moduļu arhitektūra: gatava Zehnder / Swegon / Komfovent spraudņiem',
    en: 'Modular architecture: ready for Zehnder / Swegon / Komfovent plugins',
  },
} as const;
