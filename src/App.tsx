// src/App.tsx
// Regin Corrigo Technician Training Lab — Main Application Shell
// Persistent sidebar, top progress bar, localStorage persistence, LV/EN toggle,
// and modular plugin structure ready for additional HVAC manufacturers.

import React, { useState, useEffect, useMemo } from 'react';
import {
  Cpu,
  Cable,
  RefreshCw,
  SlidersHorizontal,
  Wrench,
  Award,
  CheckCircle2,
  Menu,
  X,
  RotateCcw,
  Languages,
  ShieldCheck,
  Eye,
  BookOpen,
  Boxes,
  Sun,
  Moon,
  LogOut,
} from 'lucide-react';
import { LoginGate, AUTH_STORAGE_KEY } from './components/LoginGate';
import { UI_STRINGS } from './data/i18n';
import type {
  ExamResultSummary,
  Language,
  ModuleId,
  TrainingProgress,
} from './types/training';
import { AhuLiveVisualizer } from './modules/AhuLiveVisualizer';
import { AhuConstructor } from './modules/AhuConstructor';
import { Module1Hardware } from './modules/Module1Hardware';
import { Module2WiringLab } from './modules/Module2WiringLab';
import { Module3RetrofitWizard } from './modules/Module3RetrofitWizard';
import { Module4Commissioning } from './modules/Module4Commissioning';
import { Module5Troubleshooting } from './modules/Module5Troubleshooting';
import { CertificationExam } from './modules/CertificationExam';
import { DocumentsAndReferences } from './modules/DocumentsAndReferences';

const STORAGE_KEY = 'regin-corrigo-training-progress-v1';
const LANG_STORAGE_KEY = 'regin-corrigo-training-lang-v1';
const THEME_STORAGE_KEY = 'regin-corrigo-training-theme-v1';

const INITIAL_PROGRESS: TrainingProgress = {
  completedModules: {
    visualizer: false,
    constructor: false,
    module1: false,
    module2: false,
    module3: false,
    module4: false,
    module5: false,
    exam: false,
    docs: false,
  },
  visitedHotspots: [],
  validatedSchematics: [],
  solvedScenarios: [],
  commissioningTasks: [],
  lastExamResult: null,
};

function loadInitialProgress(): TrainingProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<TrainingProgress>;
    return {
      ...INITIAL_PROGRESS,
      ...parsed,
      completedModules: {
        ...INITIAL_PROGRESS.completedModules,
        ...(parsed.completedModules ?? {}),
      },
    };
  } catch {
    return INITIAL_PROGRESS;
  }
}

export function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'en' ? 'en' : 'lv';
    } catch {
      return 'lv';
    }
  });

  const [activeModule, setActiveModule] = useState<ModuleId>('visualizer');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [progress, setProgress] = useState<TrainingProgress>(loadInitialProgress);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [authUser, setAuthUser] = useState<string | null>(() => {
    try {
      return (
        localStorage.getItem(AUTH_STORAGE_KEY) ||
        sessionStorage.getItem(AUTH_STORAGE_KEY) ||
        null
      );
    } catch {
      return null;
    }
  });

  const handleAuthenticated = (username: string, remember: boolean) => {
    setAuthUser(username);
    try {
      if (remember) {
        localStorage.setItem(AUTH_STORAGE_KEY, username);
        sessionStorage.removeItem(AUTH_STORAGE_KEY);
      } else {
        sessionStorage.setItem(AUTH_STORAGE_KEY, username);
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  };

  const handleLogout = () => {
    setAuthUser(null);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
    if (theme === 'light') {
      document.documentElement.classList.add('theme-light');
    } else {
      document.documentElement.classList.remove('theme-light');
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore quota errors
    }
  }, [progress]);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  const totalCompleted = useMemo(
    () =>
      (['module1', 'module2', 'module3', 'module4', 'module5', 'exam'] as const).filter(
        (k) => progress.completedModules[k]
      ).length,
    [progress.completedModules]
  );

  const overallPercent = Math.round((totalCompleted / 6) * 100);

  const toggleModuleComplete = (mod: ModuleId) => {
    setProgress((prev) => ({
      ...prev,
      completedModules: {
        ...prev.completedModules,
        [mod]: !prev.completedModules[mod],
      },
    }));
  };

  const handleVisitHotspot = (hotspotId: string) => {
    setProgress((prev) => {
      if (prev.visitedHotspots.includes(hotspotId)) return prev;
      return { ...prev, visitedHotspots: [...prev.visitedHotspots, hotspotId] };
    });
  };

  const handleValidateSchematic = (presetId: string) => {
    setProgress((prev) => {
      if (prev.validatedSchematics.includes(presetId)) return prev;
      return {
        ...prev,
        validatedSchematics: [...prev.validatedSchematics, presetId],
      };
    });
  };

  const handleCompleteCommissioningTask = (taskId: string) => {
    setProgress((prev) => {
      if (prev.commissioningTasks.includes(taskId)) return prev;
      return {
        ...prev,
        commissioningTasks: [...prev.commissioningTasks, taskId],
      };
    });
  };

  const handleSolveScenario = (scenarioId: string) => {
    setProgress((prev) => {
      if (prev.solvedScenarios.includes(scenarioId)) return prev;
      const nextSolved = [...prev.solvedScenarios, scenarioId];
      return {
        ...prev,
        solvedScenarios: nextSolved,
        completedModules: {
          ...prev.completedModules,
          module5: nextSolved.length >= 10 ? true : prev.completedModules.module5,
        },
      };
    });
  };

  const handleSaveExamResult = (result: ExamResultSummary) => {
    setProgress((prev) => ({
      ...prev,
      lastExamResult: result,
      completedModules: {
        ...prev.completedModules,
        exam: result.scorePercent >= 80 ? true : prev.completedModules.exam,
      },
    }));
  };

  const handleResetProgress = () => {
    setProgress(INITIAL_PROGRESS);
    localStorage.removeItem(STORAGE_KEY);
  };

  const navItems: Array<{
    id: ModuleId;
    label: string;
    icon: React.ReactNode;
    badge?: string;
  }> = [
    {
      id: 'visualizer',
      label: UI_STRINGS.nav.visualizer[lang],
      icon: <Eye className="w-4 h-4" />,
      badge: 'LIVE',
    },
    {
      id: 'constructor',
      label: UI_STRINGS.nav.constructor[lang],
      icon: <Boxes className="w-4 h-4" />,
      badge: 'NEW',
    },
    {
      id: 'module1',
      label: UI_STRINGS.nav.module1[lang],
      icon: <Cpu className="w-4 h-4" />,
    },
    {
      id: 'module2',
      label: UI_STRINGS.nav.module2[lang],
      icon: <Cable className="w-4 h-4" />,
      badge: `${progress.validatedSchematics.length}/3`,
    },
    {
      id: 'module3',
      label: UI_STRINGS.nav.module3[lang],
      icon: <RefreshCw className="w-4 h-4" />,
    },
    {
      id: 'module4',
      label: UI_STRINGS.nav.module4[lang],
      icon: <SlidersHorizontal className="w-4 h-4" />,
    },
    {
      id: 'module5',
      label: UI_STRINGS.nav.module5[lang],
      icon: <Wrench className="w-4 h-4" />,
      badge: `${progress.solvedScenarios.length}/10`,
    },
    {
      id: 'exam',
      label: UI_STRINGS.nav.exam[lang],
      icon: <Award className="w-4 h-4" />,
      badge: progress.lastExamResult ? `${progress.lastExamResult.scorePercent}%` : undefined,
    },
    {
      id: 'docs',
      label: UI_STRINGS.nav.docs[lang],
      icon: <BookOpen className="w-4 h-4" />,
    },
  ];

  if (!authUser) {
    return (
      <LoginGate
        lang={lang}
        onChangeLang={setLang}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors ${
        theme === 'light' ? 'bg-slate-100 text-slate-900' : 'bg-slate-950 text-slate-100'
      }`}
    >
      {/* Top Engineering Workbench Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/95 backdrop-blur px-4 py-3 no-print">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 cursor-pointer"
              aria-label="Toggle Menu"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <div className="w-9 h-9 rounded-lg bg-[#009a44] flex items-center justify-center font-black text-white tracking-tighter shadow-md shadow-emerald-950">
              RC
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-bold text-slate-100 leading-tight">
                {UI_STRINGS.appTitle[lang]}
              </h1>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                {UI_STRINGS.appSubtitle[lang]}
              </p>
            </div>
          </div>

          {/* Progress Bar + Theme Switcher + Language Switcher */}
          <div className="flex items-center gap-2 sm:gap-3 ml-auto">
            <div className="hidden md:flex items-center gap-3 min-w-[200px]">
              <div className="flex-1">
                <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1">
                  <span>{UI_STRINGS.overallProgress[lang]}</span>
                  <span className="text-emerald-400 font-bold">
                    {overallPercent}% ({totalCompleted}/6)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#009a44] to-emerald-400 transition-all duration-300"
                    style={{ width: `${overallPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Compact mobile progress pill */}
            <span className="md:hidden text-[11px] font-mono font-bold px-2 py-1 rounded bg-slate-900 border border-slate-700 text-emerald-400">
              {overallPercent}%
            </span>

            {/* Dark / Light Mode Toggle */}
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              title={
                theme === 'dark'
                  ? lang === 'lv'
                    ? 'Pārslēgt uz gaišo režīmu'
                    : 'Switch to Light Mode'
                  : lang === 'lv'
                  ? 'Pārslēgt uz tumšo režīmu'
                  : 'Switch to Dark Mode'
              }
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-200 hover:border-slate-500 cursor-pointer transition"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">{lang === 'lv' ? 'Gaišais' : 'Light'}</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-sky-500" />
                  <span className="hidden sm:inline">{lang === 'lv' ? 'Tumšais' : 'Dark'}</span>
                </>
              )}
            </button>

            {/* LV / EN Language Toggle */}
            <div className="flex items-center gap-1 rounded-lg bg-slate-900 border border-slate-700 p-1">
              <Languages className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-1" />
              {(['lv', 'en'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`px-2.5 py-1 rounded text-xs font-mono font-bold uppercase cursor-pointer transition ${
                    lang === code
                      ? 'bg-[#009a44] text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            {/* Session User & Logout */}
            <button
              type="button"
              onClick={handleLogout}
              title={lang === 'lv' ? `Iziet (${authUser})` : `Sign out (${authUser})`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-300 hover:text-rose-300 hover:border-rose-500/60 cursor-pointer transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline font-mono">{authUser}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout: Persistent Sidebar + Workspace */}
      <div className="flex-1 max-w-[1600px] w-full mx-auto flex relative">
        {/* Sidebar */}
        <aside
          className={`fixed lg:static inset-y-0 left-0 z-20 w-72 bg-slate-900/95 lg:bg-slate-900/50 border-r border-slate-800 p-4 flex flex-col justify-between transition-transform duration-200 no-print ${
            sidebarOpen ? 'translate-x-0 pt-20 lg:pt-4' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="space-y-5">
            {/* Manufacturer Platform Badge */}
            <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-400 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                {UI_STRINGS.manufacturerPluginBadge[lang]}
              </div>
              <div className="text-[11px] text-slate-500">
                {UI_STRINGS.extensibleHint[lang]}
              </div>
            </div>

            {/* Navigation */}
            <nav className="space-y-1.5">
              {navItems.map((item) => {
                const active = activeModule === item.id;
                const done = progress.completedModules[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveModule(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      active
                        ? 'bg-[#009a44]/20 border-[#009a44] text-emerald-200 shadow-sm'
                        : 'bg-slate-950/40 border-transparent hover:bg-slate-800/70 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={active ? 'text-emerald-400' : 'text-slate-400'}>
                        {item.icon}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {item.badge && (
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                          {item.badge}
                        </span>
                      )}
                      {done && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom Reset & Telemetry */}
          <div className="pt-4 border-t border-slate-800 space-y-3">
            <div className="rounded-lg bg-slate-950 border border-slate-800 p-3 text-[11px] font-mono text-slate-400 space-y-1">
              <div className="flex justify-between">
                <span>PWR 24V</span>
                <span className="text-emerald-400">● OK</span>
              </div>
              <div className="flex justify-between">
                <span>DATA SOURCE</span>
                <span className="text-sky-400">corrigoArdo28Data.ts</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleResetProgress}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-rose-300 border border-slate-800 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {UI_STRINGS.resetProgress[lang]}
            </button>
          </div>
        </aside>

        {/* Main Active Module Workspace */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {activeModule === 'visualizer' && <AhuLiveVisualizer lang={lang} />}

          {activeModule === 'constructor' && <AhuConstructor lang={lang} />}

          {activeModule === 'module1' && (
            <Module1Hardware
              lang={lang}
              visitedHotspots={progress.visitedHotspots}
              onVisitHotspot={handleVisitHotspot}
              isCompleted={progress.completedModules.module1}
              onMarkComplete={() => toggleModuleComplete('module1')}
            />
          )}

          {activeModule === 'module2' && (
            <Module2WiringLab
              lang={lang}
              validatedSchematics={progress.validatedSchematics}
              onValidateSchematic={handleValidateSchematic}
              isCompleted={progress.completedModules.module2}
              onMarkComplete={() => toggleModuleComplete('module2')}
            />
          )}

          {activeModule === 'module3' && (
            <Module3RetrofitWizard
              lang={lang}
              isCompleted={progress.completedModules.module3}
              onMarkComplete={() => toggleModuleComplete('module3')}
            />
          )}

          {activeModule === 'module4' && (
            <Module4Commissioning
              lang={lang}
              commissioningTasks={progress.commissioningTasks}
              onCompleteTask={handleCompleteCommissioningTask}
              isCompleted={progress.completedModules.module4}
              onMarkComplete={() => toggleModuleComplete('module4')}
            />
          )}

          {activeModule === 'module5' && (
            <Module5Troubleshooting
              lang={lang}
              solvedScenarios={progress.solvedScenarios}
              onSolveScenario={handleSolveScenario}
              isCompleted={progress.completedModules.module5}
              onMarkComplete={() => toggleModuleComplete('module5')}
            />
          )}

          {activeModule === 'exam' && (
            <CertificationExam
              lang={lang}
              progress={progress}
              onSaveExamResult={handleSaveExamResult}
            />
          )}

          {activeModule === 'docs' && <DocumentsAndReferences lang={lang} />}
        </main>
      </div>
    </div>
  );
}

export default App;
