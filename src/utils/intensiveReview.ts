import { INTENSIVE_REVIEW_DAYS } from '../data/intensiveReview';
import type {
  IntensiveDaySlot,
  IntensiveReviewDayTemplate,
  IntensiveReviewState,
  IntensiveRoundId,
  SixthSubjectId,
} from '../types/study';
import { formatShortDateAr, getWeekdayAr } from './studyPlan';

export interface EffectiveIntensiveSlot extends IntensiveDaySlot {
  completed: boolean;
}

export interface EffectiveIntensiveDay extends Omit<IntensiveReviewDayTemplate, 'slots'> {
  weekdayAr: string;
  shortDateAr: string;
  completed: boolean;
  solvedPapers: number;
  note: string;
  slots: EffectiveIntensiveSlot[];
  completedSlotsCount: number;
  totalSlotsCount: number;
  slotProgressPercent: number;
}

export function getSlotKey(dayId: string, slotId: string): string {
  return `${dayId}:${slotId}`;
}

export function createDefaultIntensiveReviewState(): IntensiveReviewState {
  return {
    completedDays: {},
    completedSlots: {},
    notes: {},
    solvedPapers: {},
    lastRoundFilter: 'all',
    lastSubjectFilter: 'all',
    lastFilterMode: 'all',
  };
}

export function buildEffectiveIntensiveDays(
  state: IntensiveReviewState,
  templates: IntensiveReviewDayTemplate[] = INTENSIVE_REVIEW_DAYS
): EffectiveIntensiveDay[] {
  const completedSlotsMap = state.completedSlots ?? {};
  return templates.map((day) => {
    const maxPapers = day.targetPapers ?? 0;
    const rawPapers = state.solvedPapers[day.id] ?? 0;
    const slots: EffectiveIntensiveSlot[] = day.slots.map((slot) => ({
      ...slot,
      completed: Boolean(completedSlotsMap[getSlotKey(day.id, slot.id)]),
    }));
    const completedSlotsCount = slots.filter((s) => s.completed).length;
    const totalSlotsCount = slots.length;
    const slotProgressPercent =
      totalSlotsCount > 0 ? Math.round((completedSlotsCount / totalSlotsCount) * 100) : 0;

    return {
      ...day,
      weekdayAr: getWeekdayAr(day.date),
      shortDateAr: formatShortDateAr(day.date),
      completed: Boolean(state.completedDays[day.id]),
      solvedPapers: Math.min(maxPapers, Math.max(0, rawPapers)),
      note: state.notes[day.id] ?? '',
      slots,
      completedSlotsCount,
      totalSlotsCount,
      slotProgressPercent,
    };
  });
}

export function getIntensiveProgress(
  days: EffectiveIntensiveDay[]
): {
  completedDays: number;
  totalDays: number;
  remainingDays: number;
  percent: number;
  completedSlotsTotal: number;
  totalSlotsTotal: number;
  slotPercent: number;
  mockExamsTotal: number;
  mockExamsCompleted: number;
  totalStudyHours: number;
  byRound: Record<
    IntensiveRoundId,
    { completed: number; total: number; percent: number }
  >;
  solvedPapersTotal: number;
  targetPapersTotal: number;
} {
  const byRound: Record<
    IntensiveRoundId,
    { completed: number; total: number; percent: number }
  > = {
    round1: { completed: 0, total: 0, percent: 0 },
    round2: { completed: 0, total: 0, percent: 0 },
    final: { completed: 0, total: 0, percent: 0 },
  };

  let completedDays = 0;
  let solvedPapersTotal = 0;
  let targetPapersTotal = 0;
  let completedSlotsTotal = 0;
  let totalSlotsTotal = 0;
  let mockExamsTotal = 0;
  let mockExamsCompleted = 0;
  let totalStudyHours = 0;

  for (const day of days) {
    byRound[day.roundId].total += 1;
    totalStudyHours += day.targetHours;
    completedSlotsTotal += day.completedSlotsCount;
    totalSlotsTotal += day.totalSlotsCount;
    if (day.isMockExam) {
      mockExamsTotal += 1;
      if (day.completed) mockExamsCompleted += 1;
    }
    if (day.completed) {
      completedDays += 1;
      byRound[day.roundId].completed += 1;
    }
    solvedPapersTotal += day.solvedPapers;
    targetPapersTotal += day.targetPapers ?? 0;
  }

  for (const key of ['round1', 'round2', 'final'] as IntensiveRoundId[]) {
    const r = byRound[key];
    r.percent = r.total > 0 ? Math.round((r.completed / r.total) * 100) : 0;
  }

  const totalDays = days.length;
  return {
    completedDays,
    totalDays,
    remainingDays: Math.max(0, totalDays - completedDays),
    percent: totalDays > 0 ? Math.round((completedDays / totalDays) * 100) : 0,
    completedSlotsTotal,
    totalSlotsTotal,
    slotPercent:
      totalSlotsTotal > 0 ? Math.round((completedSlotsTotal / totalSlotsTotal) * 100) : 0,
    mockExamsTotal,
    mockExamsCompleted,
    totalStudyHours,
    byRound,
    solvedPapersTotal,
    targetPapersTotal,
  };
}

export function filterIntensiveDays(
  days: EffectiveIntensiveDay[],
  roundFilter: 'all' | IntensiveRoundId,
  subjectFilter: 'all' | SixthSubjectId | 'buffer',
  modeFilter: 'all' | 'mock_exams' | 'remaining' = 'all'
): EffectiveIntensiveDay[] {
  return days.filter((day) => {
    if (roundFilter !== 'all' && day.roundId !== roundFilter) return false;
    if (subjectFilter !== 'all' && day.subjectId !== subjectFilter) return false;
    if (modeFilter === 'mock_exams' && !day.isMockExam) return false;
    if (modeFilter === 'remaining' && day.completed) return false;
    return true;
  });
}
