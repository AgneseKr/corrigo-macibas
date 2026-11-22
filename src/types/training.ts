// src/types/training.ts
// Platform-level types designed so additional HVAC controller manufacturers
// (e.g., Zehnder, Swegon, Komfovent) can be plugged into the same training architecture.

import type { BilingualText } from '../data/corrigoArdo28Data';

export type Language = 'lv' | 'en';

export type ModuleId =
  | 'visualizer'
  | 'constructor'
  | 'module1'
  | 'module2'
  | 'module3'
  | 'module4'
  | 'module5'
  | 'exam'
  | 'docs';

export type ControllerVariantId = 'ardo28' | 'ardo15' | 'e28';

export interface ManufacturerModuleMeta {
  id: string;
  brand: string;
  platformName: BilingualText;
  supportedControllers: string[];
}

export interface ExamResultSummary {
  scorePercent: number;
  correctCount: number;
  totalCount: number;
  completedAt: string;
  byCategory: Record<string, { correct: number; total: number }>;
}

export interface TrainingProgress {
  completedModules: Record<ModuleId, boolean>;
  visitedHotspots: string[];
  validatedSchematics: string[];
  solvedScenarios: string[];
  commissioningTasks: string[];
  lastExamResult: ExamResultSummary | null;
}
