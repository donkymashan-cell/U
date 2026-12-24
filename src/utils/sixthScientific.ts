import { MASTERY_META, MASTERY_ORDER, SUBJECT_CURRICULUM } from '../data/sixthScientific';
import type {
  ChapterMasteryLevel,
  GradeSimulatorState,
  MistakeEntry,
  SixthSubjectId,
  SubjectCurriculum,
} from '../types/study';
import { addDaysIso } from './studyPlan';

export const SIXTH_SUBJECT_IDS: SixthSubjectId[] = [
  'physics',
  'chemistry',
  'math',
  'biology',
  'arabic',
  'english',
  'islamic',
];

export function createDefaultGradeSimulator(): GradeSimulatorState {
  return {
    targetAverage: 98.63,
    scores: {
      physics: 95,
      chemistry: 95,
      math: 95,
      biology: 95,
      arabic: 95,
      english: 95,
      islamic: 98,
    },
  };
}

export function getNextMasteryLevel(current: ChapterMasteryLevel): ChapterMasteryLevel {
  const idx = MASTERY_ORDER.indexOf(current);
  return MASTERY_ORDER[(idx + 1) % MASTERY_ORDER.length];
}

export function calculateCurriculumReadiness(
  curriculum: SubjectCurriculum[] = SUBJECT_CURRICULUM,
  mastery: Record<string, ChapterMasteryLevel> = {},
  midYearOnly: boolean = true
): {
  overallPercent: number;
  earnedWeight: number;
  totalWeight: number;
  masteredChapters: number;
  totalChapters: number;
  bySubject: {
    subjectId: SixthSubjectId;
    label: string;
    percent: number;
    earnedWeight: number;
    totalWeight: number;
    masteredCount: number;
    totalCount: number;
  }[];
} {
  let earnedWeight = 0;
  let totalWeight = 0;
  let masteredChapters = 0;
  let totalChapters = 0;

  const bySubject = curriculum.map((sub) => {
    const chapters = midYearOnly
      ? sub.chapters.filter((ch) => ch.inMidYear)
      : sub.chapters;

    let subEarned = 0;
    let subTotal = 0;
    let subMastered = 0;

    for (const ch of chapters) {
      const level = mastery[ch.id] ?? 'not_started';
      const weight = MASTERY_META[level].weight;
      subEarned += ch.approxWeight * weight;
      subTotal += ch.approxWeight;
      if (level === 'mastered') subMastered += 1;
    }

    earnedWeight += subEarned;
    totalWeight += subTotal;
    masteredChapters += subMastered;
    totalChapters += chapters.length;

    return {
      subjectId: sub.id,
      label: sub.label,
      percent: subTotal > 0 ? Math.round((subEarned / subTotal) * 100) : 0,
      earnedWeight: Math.round(subEarned),
      totalWeight: subTotal,
      masteredCount: subMastered,
      totalCount: chapters.length,
    };
  });

  return {
    overallPercent: totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0,
    earnedWeight: Math.round(earnedWeight),
    totalWeight,
    masteredChapters,
    totalChapters,
    bySubject,
  };
}

const REVIEW_INTERVAL_DAYS: Record<0 | 1 | 2 | 3, number> = {
  0: 1,
  1: 3,
  2: 7,
  3: 14,
};

export function computeNextMistakeReview(
  entry: MistakeEntry,
  remembered: boolean,
  todayIso: string
): MistakeEntry {
  if (!remembered) {
    return {
      ...entry,
      stage: 0,
      dueDate: todayIso,
    };
  }

  const nextStage = Math.min(3, entry.stage + 1) as 0 | 1 | 2 | 3;
  const daysToAdd = REVIEW_INTERVAL_DAYS[entry.stage];
  return {
    ...entry,
    stage: nextStage,
    dueDate: addDaysIso(todayIso, daysToAdd),
  };
}

export function getDueMistakesCount(
  mistakes: MistakeEntry[],
  todayIso: string
): number {
  return mistakes.filter((m) => m.stage < 3 && m.dueDate <= todayIso).length;
}

export function calculateGpaSummary(
  scores: Record<SixthSubjectId, number>,
  targetAverage: number
): {
  total: number;
  maxTotal: number;
  average: number;
  targetTotal: number;
  gapToTarget: number; // positive = points needed, negative = surplus above target
  roomLeft: number; // points below 100 across subjects
  isTargetAchievable: boolean;
} {
  let total = 0;
  let roomLeft = 0;

  for (const id of SIXTH_SUBJECT_IDS) {
    const raw = scores[id] ?? 0;
    const clamped = Math.min(100, Math.max(0, Math.round(raw)));
    total += clamped;
    roomLeft += 100 - clamped;
  }

  const maxTotal = SIXTH_SUBJECT_IDS.length * 100;
  const average = Math.round((total / SIXTH_SUBJECT_IDS.length) * 100) / 100;
  const clampedTarget = Math.min(100, Math.max(50, targetAverage));
  const targetTotal = Math.ceil(clampedTarget * SIXTH_SUBJECT_IDS.length);
  const gapToTarget = targetTotal - total;

  return {
    total,
    maxTotal,
    average,
    targetTotal,
    gapToTarget,
    roomLeft,
    isTargetAchievable: gapToTarget <= roomLeft,
  };
}
