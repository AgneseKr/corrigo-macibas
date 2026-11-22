// src/modules/CertificationExam.tsx
// Technician Certification Test: 15 randomized practical field questions
// with topic-by-topic breakdown & printable/downloadable training summary report.

import React, { useState, useMemo } from 'react';
import {
  Award,
  RotateCcw,
  Printer,
  Download,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import {
  CERTIFICATION_QUESTION_BANK,
  type ExamQuestion,
} from '../data/corrigoModelsData';
import type { ExamResultSummary, Language, TrainingProgress } from '../types/training';

interface CertificationExamProps {
  lang: Language;
  progress: TrainingProgress;
  onSaveExamResult: (result: ExamResultSummary) => void;
}

function pickRandomQuestions(count: number): ExamQuestion[] {
  const pool = [...CERTIFICATION_QUESTION_BANK];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}

const CATEGORY_LABELS: Record<ExamQuestion['category'], { lv: string; en: string }> = {
  WIRING: { lv: 'Slēgumi & Spailes', en: 'Wiring & Terminals' },
  RETROFIT: { lv: 'Retrofit & Sensori', en: 'Retrofits & Sensors' },
  COMMISSIONING: { lv: 'Ieregulēšana & PID', en: 'Commissioning & PID' },
  TROUBLESHOOTING: { lv: 'Kļūdu diagnostika', en: 'Troubleshooting' },
};

export const CertificationExam: React.FC<CertificationExamProps> = ({
  lang,
  progress,
  onSaveExamResult,
}) => {
  const [technicianName, setTechnicianName] = useState<string>('');
  const [attemptSeed, setAttemptSeed] = useState<number>(1);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState<boolean>(false);

  const questions = useMemo(() => {
    void attemptSeed;
    return pickRandomQuestions(15);
  }, [attemptSeed]);

  const answeredCount = Object.keys(answers).length;

  const evaluation = useMemo(() => {
    const byCategory: Record<string, { correct: number; total: number }> = {
      WIRING: { correct: 0, total: 0 },
      RETROFIT: { correct: 0, total: 0 },
      COMMISSIONING: { correct: 0, total: 0 },
      TROUBLESHOOTING: { correct: 0, total: 0 },
    };

    let correctCount = 0;
    questions.forEach((q) => {
      byCategory[q.category].total += 1;
      if (answers[q.id] === q.correctIndex) {
        correctCount += 1;
        byCategory[q.category].correct += 1;
      }
    });

    const scorePercent = Math.round((correctCount / questions.length) * 100);
    return { correctCount, totalCount: questions.length, scorePercent, byCategory };
  }, [questions, answers]);

  const handleSubmitExam = () => {
    setSubmitted(true);
    onSaveExamResult({
      ...evaluation,
      completedAt: new Date().toISOString(),
    });
  };

  const handleRetake = () => {
    setAnswers({});
    setSubmitted(false);
    setAttemptSeed((s) => s + 1);
  };

  const handleDownloadReport = () => {
    const completedModulesCount = Object.values(progress.completedModules).filter(Boolean).length;
    const lines = [
      'REGIN CORRIGO TECHNICIAN TRAINING LAB — CERTIFICATION SUMMARY REPORT',
      '====================================================================',
      `Technician: ${technicianName.trim() || 'Field Technician'}`,
      `Date: ${new Date().toLocaleString()}`,
      `Exam Score: ${evaluation.scorePercent}% (${evaluation.correctCount}/${evaluation.totalCount}) — ${
        evaluation.scorePercent >= 80 ? 'CERTIFIED / PASSED' : 'NEEDS REVIEW'
      }`,
      '',
      'TOPIC BREAKDOWN:',
      ...Object.entries(evaluation.byCategory).map(
        ([cat, stat]) =>
          `- ${CATEGORY_LABELS[cat as ExamQuestion['category']][lang]}: ${stat.correct}/${stat.total}`
      ),
      '',
      'LAB PROGRESS:',
      `- Modules completed: ${completedModulesCount}/6`,
      `- Hardware hotspots inspected: ${progress.visitedHotspots.length}`,
      `- Validated AHU schematics: ${progress.validatedSchematics.length}/3`,
      `- Troubleshooting scenarios solved: ${progress.solvedScenarios.length}/10`,
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `regin-corrigo-report-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 no-print">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium mb-2">
            <Award className="w-3.5 h-3.5" />
            {lang === 'lv' ? 'Sertifikācijas tests' : 'Technician Certification Test'}
          </div>
          <h2 className="text-2xl font-bold text-slate-100">
            {lang === 'lv'
              ? 'Regin Corrigo Tehniķa Sertifikācijas Eksāmens (15 jautājumi)'
              : 'Regin Corrigo Technician Certification Exam (15 Questions)'}
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            {lang === 'lv'
              ? '15 nejaušināti praktiskie lauka jautājumi par slēgumiem, retrofit, ieregulēšanu un diagnostiku. Nokārtošanas slieksnis: 80%.'
              : '15 randomized practical field questions covering wiring, retrofits, commissioning, and fault-finding. Passing score: 80%.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleRetake}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          {lang === 'lv' ? 'Ģenerēt jaunu testu' : 'New Randomized Exam'}
        </button>
      </div>

      {/* Technician Name Input */}
      <div className="rounded-xl border border-slate-700/80 bg-slate-900/80 p-4 flex flex-wrap items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3 flex-1 min-w-[240px]">
          <label className="text-xs font-semibold text-slate-300 shrink-0">
            {lang === 'lv' ? 'Tehniķa vārds, uzvārds:' : 'Technician Name:'}
          </label>
          <input
            type="text"
            placeholder={lang === 'lv' ? 'piem., Jānis Bērziņš' : 'e.g., John Smith'}
            value={technicianName}
            onChange={(e) => setTechnicianName(e.target.value)}
            className="flex-1 max-w-xs px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
          />
        </div>
        <div className="text-xs font-mono text-slate-400">
          {lang === 'lv' ? 'Atbildēti:' : 'Answered:'}{' '}
          <strong className="text-emerald-400">
            {answeredCount} / {questions.length}
          </strong>
        </div>
      </div>

      {/* Results Summary Report Card (after submit) */}
      {submitted && (
        <div className="print-only-card rounded-2xl border-2 border-emerald-500/50 bg-slate-900/95 p-6 space-y-5 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <div className="text-xs font-mono uppercase text-emerald-400 font-bold">
                Regin Corrigo Training Lab • Official Summary
              </div>
              <h3 className="text-xl font-bold mt-1">
                {technicianName.trim() || (lang === 'lv' ? 'Lauka tehniķis' : 'Field Technician')}
              </h3>
              <div className="text-xs text-slate-400 mt-0.5">
                {new Date().toLocaleString()}
              </div>
            </div>

            <div className="text-right">
              <div
                className={`text-3xl font-mono font-black ${
                  evaluation.scorePercent >= 80 ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {evaluation.scorePercent}%
              </div>
              <div className="text-xs font-semibold">
                {evaluation.correctCount} / {evaluation.totalCount}{' '}
                {evaluation.scorePercent >= 80
                  ? lang === 'lv'
                    ? '— SERTIFICĒTS'
                    : '— CERTIFIED'
                  : lang === 'lv'
                  ? '— NEPIECIEŠAMS ATKĀRTOT'
                  : '— NEEDS REVIEW'}
              </div>
            </div>
          </div>

          {/* Topic-by-Topic Breakdown */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              {lang === 'lv'
                ? 'Tēmu stiprās un vājās puses'
                : 'Topic-by-Topic Strengths & Weaknesses'}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {Object.entries(evaluation.byCategory).map(([cat, stat]) => {
                const pct = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
                return (
                  <div
                    key={cat}
                    className="rounded-lg bg-slate-950/80 border border-slate-800 p-3 space-y-1.5"
                  >
                    <div className="text-xs font-semibold text-slate-200">
                      {CATEGORY_LABELS[cat as ExamQuestion['category']][lang]}
                    </div>
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className={pct >= 75 ? 'text-emerald-400' : 'text-amber-400'}>
                        {stat.correct}/{stat.total} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full ${pct >= 75 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Printable / Downloadable Actions */}
          <div className="flex flex-wrap gap-3 pt-2 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              {lang === 'lv' ? 'Drukāt / Saglabāt PDF' : 'Print / Save PDF'}
            </button>
            <button
              type="button"
              onClick={handleDownloadReport}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              {lang === 'lv' ? 'Lejupielādēt atskaiti (.txt)' : 'Download Report (.txt)'}
            </button>
          </div>
        </div>
      )}

      {/* Questions List */}
      <div className="space-y-4">
        {questions.map((q, idx) => {
          const picked = answers[q.id];
          const isCorrect = picked === q.correctIndex;

          return (
            <div
              key={q.id}
              className="rounded-xl border border-slate-700/80 bg-slate-900/80 p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-sky-300">
                    #{idx + 1} • {CATEGORY_LABELS[q.category][lang]}
                  </span>
                  <h4 className="text-sm sm:text-base font-semibold text-slate-100 pt-1">
                    {q.question[lang]}
                  </h4>
                </div>
                {submitted && (
                  <span className="shrink-0">
                    {isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-400" />
                    )}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt, oIdx) => {
                  const isPicked = picked === oIdx;
                  const showRight = submitted && oIdx === q.correctIndex;
                  const showWrong = submitted && isPicked && oIdx !== q.correctIndex;

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                      className={`text-left p-3 rounded-lg border text-xs transition cursor-pointer ${
                        showRight
                          ? 'bg-emerald-950/50 border-emerald-400 text-emerald-100'
                          : showWrong
                          ? 'bg-rose-950/50 border-rose-400 text-rose-100'
                          : isPicked
                          ? 'bg-sky-500/20 border-sky-400 text-slate-100'
                          : 'bg-slate-950/70 border-slate-800 hover:border-slate-600 text-slate-300'
                      }`}
                    >
                      <span className="font-mono font-bold mr-2 text-slate-400">
                        {String.fromCharCode(65 + oIdx)}.
                      </span>
                      {opt[lang]}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div className="rounded-lg bg-slate-950 border border-slate-800 p-3 text-xs text-slate-300">
                  <strong className="text-emerald-400">
                    {lang === 'lv' ? 'Skaidrojums: ' : 'Explanation: '}
                  </strong>
                  {q.explanation[lang]}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Submit Bar */}
      {!submitted && (
        <div className="sticky bottom-4 flex justify-end no-print">
          <button
            type="button"
            disabled={answeredCount < questions.length}
            onClick={handleSubmitExam}
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm shadow-2xl cursor-pointer transition"
          >
            {answeredCount < questions.length
              ? lang === 'lv'
                ? `Atbildi uz visiem (${answeredCount}/${questions.length})`
                : `Answer all questions (${answeredCount}/${questions.length})`
              : lang === 'lv'
              ? 'Iesniegt Sertifikācijas Eksāmenu'
              : 'Submit Certification Exam'}
          </button>
        </div>
      )}
    </div>
  );
};
