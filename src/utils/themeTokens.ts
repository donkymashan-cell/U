import type { SubjectColorKey } from '../types/study';

export interface SubjectColorStyle {
  topBar: string;
  progressFill: string;
  accentText: string;
  softSurface: string;
  ringFocus: string;
}

export const SUBJECT_COLORS: Record<SubjectColorKey, SubjectColorStyle> = {
  sky: {
    topBar: 'bg-sky-500',
    progressFill: 'bg-sky-500 dark:bg-sky-400',
    accentText: 'text-sky-600 dark:text-sky-400',
    softSurface: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
    ringFocus: 'focus-visible:ring-sky-500',
  },
  emerald: {
    topBar: 'bg-emerald-500',
    progressFill: 'bg-emerald-500 dark:bg-emerald-400',
    accentText: 'text-emerald-600 dark:text-emerald-400',
    softSurface: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    ringFocus: 'focus-visible:ring-emerald-500',
  },
  amber: {
    topBar: 'bg-amber-500',
    progressFill: 'bg-amber-500 dark:bg-amber-400',
    accentText: 'text-amber-600 dark:text-amber-400',
    softSurface: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
    ringFocus: 'focus-visible:ring-amber-500',
  },
  rose: {
    topBar: 'bg-rose-500',
    progressFill: 'bg-rose-500 dark:bg-rose-400',
    accentText: 'text-rose-600 dark:text-rose-400',
    softSurface: 'bg-rose-500/10 text-rose-700 dark:text-rose-300',
    ringFocus: 'focus-visible:ring-rose-500',
  },
  indigo: {
    topBar: 'bg-indigo-500',
    progressFill: 'bg-indigo-500 dark:bg-indigo-400',
    accentText: 'text-indigo-600 dark:text-indigo-400',
    softSurface: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300',
    ringFocus: 'focus-visible:ring-indigo-500',
  },
  teal: {
    topBar: 'bg-teal-500',
    progressFill: 'bg-teal-500 dark:bg-teal-400',
    accentText: 'text-teal-600 dark:text-teal-400',
    softSurface: 'bg-teal-500/10 text-teal-700 dark:text-teal-300',
    ringFocus: 'focus-visible:ring-teal-500',
  },
  lime: {
    topBar: 'bg-lime-500',
    progressFill: 'bg-lime-600 dark:bg-lime-400',
    accentText: 'text-lime-700 dark:text-lime-400',
    softSurface: 'bg-lime-500/10 text-lime-700 dark:text-lime-300',
    ringFocus: 'focus-visible:ring-lime-500',
  },
  orange: {
    topBar: 'bg-orange-500',
    progressFill: 'bg-orange-500 dark:bg-orange-400',
    accentText: 'text-orange-600 dark:text-orange-400',
    softSurface: 'bg-orange-500/10 text-orange-700 dark:text-orange-300',
    ringFocus: 'focus-visible:ring-orange-500',
  },
  cyan: {
    topBar: 'bg-cyan-500',
    progressFill: 'bg-cyan-500 dark:bg-cyan-400',
    accentText: 'text-cyan-600 dark:text-cyan-400',
    softSurface: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300',
    ringFocus: 'focus-visible:ring-cyan-500',
  },
};
