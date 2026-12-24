import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCurriculumReadiness,
  calculateGpaSummary,
  computeNextMistakeReview,
  createDefaultGradeSimulator,
  getDueMistakesCount,
  getNextMasteryLevel,
} from './sixthScientific';
import { SUBJECT_CURRICULUM } from '../data/sixthScientific';
import type { MistakeEntry } from '../types/study';
import { createDefaultState, validateAndParseBackup } from './studyPlan';

test('calculateCurriculumReadiness weights chapters accurately for mid-year and full-year', () => {
  const empty = calculateCurriculumReadiness(SUBJECT_CURRICULUM, {}, true);
  assert.equal(empty.overallPercent, 0);
  assert.equal(empty.masteredChapters, 0);

  // Master Physics Ch 1 (30) + Ch 3 (30) out of 85 mid-year physics marks
  const res = calculateCurriculumReadiness(
    SUBJECT_CURRICULUM,
    { 'phys-1': 'mastered', 'phys-3': 'past_papers' },
    true
  );
  const phys = res.bySubject.find((s) => s.subjectId === 'physics')!;
  assert.equal(phys.totalWeight, 85);
  assert.equal(phys.earnedWeight, Math.round(30 * 1 + 30 * 0.75));
  assert.equal(phys.masteredCount, 1);

  const full = calculateCurriculumReadiness(SUBJECT_CURRICULUM, {}, false);
  assert.ok(full.totalChapters > empty.totalChapters);
  assert.ok(full.totalWeight > empty.totalWeight);
});

test('getNextMasteryLevel cycles through all 4 levels', () => {
  assert.equal(getNextMasteryLevel('not_started'), 'first_pass');
  assert.equal(getNextMasteryLevel('first_pass'), 'past_papers');
  assert.equal(getNextMasteryLevel('past_papers'), 'mastered');
  assert.equal(getNextMasteryLevel('mastered'), 'not_started');
});

test('computeNextMistakeReview schedules spaced repetition (+1, +3, +7, mastered) and resets on error', () => {
  const base: MistakeEntry = {
    id: 'm1',
    subjectId: 'physics',
    category: 'problem',
    question: 'نسيان تحويل المايكروفاراد إلى فاراد',
    solution: 'اضرب في 10^-6 قبل حساب الطاقة المختزنة',
    stage: 0,
    dueDate: '2026-12-21',
    createdAt: '2026-12-21T10:00:00.000Z',
  };

  const s1 = computeNextMistakeReview(base, true, '2026-12-21');
  assert.equal(s1.stage, 1);
  assert.equal(s1.dueDate, '2026-12-22');

  const s2 = computeNextMistakeReview(s1, true, '2026-12-22');
  assert.equal(s2.stage, 2);
  assert.equal(s2.dueDate, '2026-12-25');

  const s3 = computeNextMistakeReview(s2, true, '2026-12-25');
  assert.equal(s3.stage, 3);
  assert.equal(s3.dueDate, '2027-01-01');

  const reset = computeNextMistakeReview(s2, false, '2026-12-25');
  assert.equal(reset.stage, 0);
  assert.equal(reset.dueDate, '2026-12-25');
});

test('getDueMistakesCount counts only non-mastered mistakes due on or before today', () => {
  const items: MistakeEntry[] = [
    { id: '1', subjectId: 'math', category: 'problem', question: 'q1', solution: 's1', stage: 0, dueDate: '2026-12-20', createdAt: '' },
    { id: '2', subjectId: 'chemistry', category: 'concept', question: 'q2', solution: 's2', stage: 1, dueDate: '2026-12-21', createdAt: '' },
    { id: '3', subjectId: 'biology', category: 'drawing', question: 'q3', solution: 's3', stage: 1, dueDate: '2026-12-22', createdAt: '' },
    { id: '4', subjectId: 'arabic', category: 'memorization', question: 'q4', solution: 's4', stage: 3, dueDate: '2026-12-19', createdAt: '' },
  ];
  assert.equal(getDueMistakesCount(items, '2026-12-21'), 2);
});

test('calculateGpaSummary calculates 7-subject average and gap to target accurately', () => {
  const sim = createDefaultGradeSimulator();
  const summary = calculateGpaSummary(sim.scores, 97);
  // 6 * 95 + 98 = 668
  assert.equal(summary.total, 668);
  assert.equal(summary.maxTotal, 700);
  assert.equal(summary.average, 95.43);
  assert.equal(summary.targetTotal, 679);
  assert.equal(summary.gapToTarget, 11);
  assert.equal(summary.isTargetAchievable, true);

  const surplus = calculateGpaSummary(
    { physics: 100, chemistry: 99, math: 98, biology: 99, arabic: 97, english: 99, islamic: 100 },
    98
  );
  assert.ok(surplus.gapToTarget <= 0);
});

test('validateAndParseBackup preserves 6th Scientific hub state safely', () => {
  const original = createDefaultState();
  original.lastHubTab = 'mistakes';
  original.chapterMastery = { 'phys-1': 'mastered', 'chem-3': 'past_papers' };
  original.mistakes = [
    {
      id: 'm-1',
      subjectId: 'chemistry',
      category: 'ministerial_trap',
      question: 'تحويل ΔS',
      solution: 'قسم على 1000',
      stage: 1,
      dueDate: '2026-12-22',
      createdAt: '2026-12-21T00:00:00.000Z',
    },
  ];
  original.gradeSimulator = {
    targetAverage: 99,
    scores: { physics: 99, chemistry: 98, math: 99, biology: 99, arabic: 98, english: 99, islamic: 100 },
  };

  const parsed = validateAndParseBackup(JSON.stringify(original));
  assert.ok(parsed);
  assert.equal(parsed.lastHubTab, 'mistakes');
  assert.equal(parsed.chapterMastery?.['phys-1'], 'mastered');
  assert.equal(parsed.mistakes?.length, 1);
  assert.equal(parsed.gradeSimulator?.targetAverage, 99);
});
