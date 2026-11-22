// src/modules/DocumentsAndReferences.tsx
// Documents & References Hub: Official Regin manuals/software links,
// printable/downloadable Ardo 28 I/O terminal map, PT1000 pocket table,
// quick field parameters, and commissioning checklist export.

import React, { useState, useMemo } from 'react';
import {
  FileText,
  ExternalLink,
  Download,
  Printer,
  Search,
  BookOpen,
  KeyRound,
  ClipboardList,
} from 'lucide-react';
import {
  CORRIGO_ARDO_28_TERMINALS,
  PT1000_TABLE,
  type TerminalBlockGroup,
} from '../data/corrigoArdo28Data';
import {
  CORRIGO_QUICK_FACTS,
  REGIN_REFERENCE_DOCUMENTS,
} from '../data/documentsData';
import type { Language } from '../types/training';

interface DocumentsAndReferencesProps {
  lang: Language;
}

export const DocumentsAndReferences: React.FC<DocumentsAndReferencesProps> = ({
  lang,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [blockFilter, setBlockFilter] = useState<TerminalBlockGroup | 'ALL'>('ALL');

  const filteredTerminals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CORRIGO_ARDO_28_TERMINALS.filter((t) => {
      if (blockFilter !== 'ALL' && t.block !== blockFilter) return false;
      if (!q) return true;
      return (
        t.marking.toLowerCase().includes(q) ||
        t.pinNumber.toLowerCase().includes(q) ||
        t.defaultAhuFunction[lang].toLowerCase().includes(q) ||
        t.wiringTip[lang].toLowerCase().includes(q)
      );
    });
  }, [searchQuery, blockFilter, lang]);

  const downloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPinout = () => {
    const lines = [
      'REGIN CORRIGO ARDO 28 I/O (VCA282W-4 / VCA282DW-4) — TERMINAL PINOUT',
      '====================================================================',
      ...CORRIGO_ARDO_28_TERMINALS.map(
        (t) =>
          `Pin #${t.pinNumber.padEnd(7)} | ${t.marking.padEnd(16)} | [${t.block}] | ${
            t.defaultAhuFunction[lang]
          }\n   Tip: ${t.wiringTip[lang]}`
      ),
    ];
    downloadFile('corrigo-ardo-28-pinout.txt', lines.join('\n'));
  };

  const handleDownloadPt1000 = () => {
    const lines = [
      'IEC 60751 PT1000 RESISTANCE TABLE (-30 C to +100 C)',
      '==================================================',
      ...PT1000_TABLE.map(
        (p) => `${String(p.tempC).padStart(4)} °C  =>  ${p.ohms.toFixed(1)} Ω`
      ),
    ];
    downloadFile('pt1000-resistance-table.txt', lines.join('\n'));
  };

  const handleDownloadCommissioningProtocol = () => {
    const content =
      lang === 'lv'
        ? [
            'REGIN CORRIGO — OBJEKTA NODOŠANAS UN RETROFIT PROTOKOLS',
            '=======================================================',
            'Objekts / AHU Nr.: _______________________   Datums: ____________',
            'Kontroliera modelis (VCA282DW-4 / VCA152W-4 / E28): ______________',
            '',
            '[ ] 1. Barošana 24 V AC/DC uz spailēm 1 (G) un 2 (G0) izmērīta: _____ V',
            '[ ] 2. Pārmetnis G -> GDO (50) uzstādīts DO1–DO7 barošanai',
            '[ ] 3. Ugunsdrošības trauksme (DI1) pārbaudīta kā NC kontakts (pārraujot apstādina AHU)',
            '[ ] 4. Aizsalšanas / pārkaršanas aizsardzība (DI2) pārbaudīta kā NC kontakts',
            '[ ] 5. Visi temperatūras sensori ir PT1000 (NTC10k / Ni1000 nomainīti)',
            '[ ] 6. Visiem 0–10 V devējiem un pievadiem apvienota kopējā zeme AGnd / G0',
            '[ ] 7. 230 V sūkņi/kontaktori vadīti tikai caur 24 V starprelejiem (DO <= 0.5 A)',
            '[ ] 8. Manual Override tests katrai izejai (AO 0%/50%/100%, DO ON/OFF) veikts',
            '[ ] 9. Tīkls / BMS: IP ____________  Modbus ID: ___  Baud/Parity: ________',
            '[ ] 10. Konfigurācija saglabāta Application Tool un nodota Auto režīmā',
          ].join('\n')
        : [
            'REGIN CORRIGO — FIELD COMMISSIONING & RETROFIT PROTOCOL',
            '=======================================================',
            'Site / AHU ID: ___________________________   Date: ______________',
            'Controller Model (VCA282DW-4 / VCA152W-4): ______________________',
            '',
            '[ ] 1. 24 V AC/DC supply verified on pins 1 (G) & 2 (G0): _____ V',
            '[ ] 2. Jumper G -> GDO (50) installed to power DO1–DO7',
            '[ ] 3. Fire Alarm (DI1) tested as fail-safe NC contact',
            '[ ] 4. Frost / Overheat protection (DI2) tested as NC contact',
            '[ ] 5. All temperature sensors verified as PT1000',
            '[ ] 6. Common AGnd / G0 bonded for all active 0–10 V transmitters & actuators',
            '[ ] 7. 230 V loads isolated via 24 V interposing relays (DO max 0.5 A)',
            '[ ] 8. Manual Override test completed on every AO (0%/50%/100%) and DO',
            '[ ] 9. Network / BMS: IP ____________  Modbus ID: ___  Baud/Parity: ________',
            '[ ] 10. Configuration saved in Application Tool and left in Auto mode',
          ].join('\n');
    downloadFile('corrigo-commissioning-checklist.txt', content);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 no-print">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs font-medium mb-2">
            <BookOpen className="w-3.5 h-3.5" />
            {lang === 'lv'
              ? 'Dokumentācija, Spaiļu Katalogs & Atsauces'
              : 'Documentation, Pinout & Engineering References'}
          </div>
          <h2 className="text-2xl font-bold text-slate-100">
            {lang === 'lv'
              ? 'Regin Corrigo Tehniskie Dokumenti un Kabatas Atsauces'
              : 'Regin Corrigo Technical Documents & Pocket References'}
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            {lang === 'lv'
              ? 'Oficiālās ražotāja saites, lejupielādējamās spaiļu un PT1000 tabulas, noklusētie piekļuves kodi un nodošanas protokols darbam objektā.'
              : 'Official Regin documentation links, downloadable terminal pinouts, PT1000 charts, default access codes, and field commissioning checklist.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            {lang === 'lv' ? 'Drukāt atsauci / PDF' : 'Print Reference / PDF'}
          </button>
          <button
            type="button"
            onClick={handleDownloadCommissioningProtocol}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
          >
            <ClipboardList className="w-4 h-4" />
            {lang === 'lv' ? 'Lejupielādēt nodošanas protokolu' : 'Download Commissioning Protocol'}
          </button>
        </div>
      </div>

      {/* Official Regin Documentation & Software Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {REGIN_REFERENCE_DOCUMENTS.map((doc) => (
          <div
            key={doc.id}
            className="rounded-xl border border-slate-700/80 bg-slate-900/85 p-4 flex flex-col justify-between space-y-3"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono text-[11px] font-bold">
                  {doc.code}
                </span>
                <span className="text-[11px] font-mono text-slate-400">{doc.category}</span>
              </div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <FileText className="w-4 h-4 text-sky-400 shrink-0" />
                {doc.title[lang]}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">{doc.description[lang]}</p>
              <ul className="space-y-1 pt-1">
                {doc.highlights.map((h, i) => (
                  <li key={i} className="text-[11px] text-slate-400 flex items-start gap-1.5">
                    <span className="text-emerald-400 font-bold">•</span>
                    <span>{h[lang]}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2 border-t border-slate-800 flex justify-end no-print">
              <a
                href={doc.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300 transition"
              >
                <span>{doc.urlLabel}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Field Parameters & Access Codes */}
      <div className="rounded-xl border border-slate-700/80 bg-slate-900/80 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-amber-400" />
            <h3 className="font-semibold text-slate-100 text-sm">
              {lang === 'lv'
                ? 'Kritiskie lauka parametri, paroles un noklusētie iestatījumi'
                : 'Critical Field Parameters, PIN Codes & Defaults'}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleDownloadPt1000}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 cursor-pointer no-print"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            {lang === 'lv' ? 'Lejupielādēt PT1000 tabulu (.txt)' : 'Download PT1000 Table (.txt)'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {CORRIGO_QUICK_FACTS.map((fact) => (
            <div
              key={fact.key}
              className="rounded-lg bg-slate-950/80 border border-slate-800 p-3 space-y-1"
            >
              <div className="text-[11px] text-slate-400">{fact.label[lang]}</div>
              <div className="font-mono text-sm font-bold text-emerald-400">{fact.value}</div>
              <div className="text-[11px] text-slate-400 leading-snug">{fact.note[lang]}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Searchable Ardo 28 I/O Terminal Pinout Table */}
      <div className="rounded-xl border border-slate-700/80 bg-slate-900/80 overflow-hidden">
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-slate-100 text-sm">
              {lang === 'lv'
                ? 'Pilnā Corrigo Ardo 28 I/O Spaiļu Atsauces Tabula'
                : 'Complete Corrigo Ardo 28 I/O Terminal Reference Table'}
            </h3>
            <p className="text-xs text-slate-400">
              {lang === 'lv'
                ? 'Dati tieši no corrigoArdo28Data.ts (100% saskaņoti ar 2. moduli)'
                : 'Generated directly from corrigoArdo28Data.ts'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={lang === 'lv' ? 'Meklēt spaili / funkciju...' : 'Search pin or function...'}
                className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <select
              value={blockFilter}
              onChange={(e) => setBlockFilter(e.target.value as TerminalBlockGroup | 'ALL')}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200"
            >
              <option value="ALL">{lang === 'lv' ? 'Visi bloki' : 'All Blocks'}</option>
              <option value="POWER">POWER (G/G0)</option>
              <option value="AI">AI (10–15)</option>
              <option value="DI">DI (20–29)</option>
              <option value="UI">UI (30–35)</option>
              <option value="AO">AO (40–45)</option>
              <option value="DO">DO (50–57)</option>
              <option value="COMM">COMM (RS485/IP)</option>
            </select>

            <button
              type="button"
              onClick={handleDownloadPinout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {lang === 'lv' ? 'Eksportēt (.txt)' : 'Export (.txt)'}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[460px] overflow-y-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-2.5 font-mono">#</th>
                <th className="p-2.5">{lang === 'lv' ? 'Spaile' : 'Terminal'}</th>
                <th className="p-2.5">{lang === 'lv' ? 'Bloks' : 'Block'}</th>
                <th className="p-2.5">{lang === 'lv' ? 'Standarta AHU funkcija' : 'Default AHU Function'}</th>
                <th className="p-2.5">{lang === 'lv' ? 'Montāžas padoms' : 'Wiring Tip'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredTerminals.map((t) => (
                <tr key={t.id} className="hover:bg-slate-800/40">
                  <td className="p-2.5 font-mono text-slate-400">{t.pinNumber}</td>
                  <td className="p-2.5 font-mono font-bold text-emerald-300">{t.marking}</td>
                  <td className="p-2.5 font-mono text-sky-300">{t.block}</td>
                  <td className="p-2.5 font-medium text-slate-200">{t.defaultAhuFunction[lang]}</td>
                  <td className="p-2.5 text-slate-400">{t.wiringTip[lang]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
