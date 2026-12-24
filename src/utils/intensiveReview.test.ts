import assert from 'node:assert/strict';
import test from 'node:test';
import {
  INTENSIVE_END_DATE,
  INTENSIVE_REVIEW_DAYS,
  INTENSIVE_START_DATE,
  MINISTERIAL_EXAMS_REF_2026,
} from '../data/intensiveReview';
import {
  buildEffectiveIntensiveDays,
  createDefaultIntensiveReviewState,
  filterIntensiveDays,
  getIntensiveProgress,
  getSlotKey,
} from './intensiveReview';
import { addDaysIso, createDefaultState, validateAndParseBackup } from './studyPlan';

test('intensive review plan covers 73 contiguous days with daily time-blocked slots', () => {
  assert.equal(INTENSIVE_REVIEW_DAYS.length, 73);
  assert.equal(INTENSIVE_REVIEW_DAYS[0].date, INTENSIVE_START_DATE);
  assert.equal(INTENSIVE_REVIEW_DAYS[72].date, INTENSIVE_END_DATE);

  for (let i = 0; i < INTENSIVE_REVIEW_DAYS.length; i++) {
    const day = INTENSIVE_REVIEW_DAYS[i];
    assert.ok(day.slots.length >= 3, `${day.id} should have at least 3 daily slots`);
    assert.ok(day.targetHours >= 3, `${day.id} should specify target hours`);
    if (i > 0) {
      assert.equal(day.date, addDaysIso(INTENSIVE_REVIEW_DAYS[i - 1].date, 1));
    }
  }

  // Reference ministerial schedule starts with Islamic on 13/6
  assert.equal(MINISTERIAL_EXAMS_REF_2026[0].dateLabel, '13/6');
  assert.equal(MINISTERIAL_EXAMS_REF_2026[0].subject, 'التربية الإسلامية');
});

test('getIntensiveProgress computes rounds, slots, mock exams, and papers accurately', () => {
  const state = createDefaultIntensiveReviewState();
  state.completedDays['ir-01'] = true;
  state.completedDays['ir-10'] = true; // Math mock exam
  state.completedDays['ir-50'] = true; // Round 2 Physics day 1
  state.completedDays['ir-73'] = true; // Final day
  state.completedSlots[getSlotKey('ir-01', 'fajr')] = true;
  state.completedSlots[getSlotKey('ir-01', 'morning')] = true;
  state.solvedPapers['ir-01'] = 2;
  state.solvedPapers['ir-73'] = 99; // clamped to target (0)

  const days = buildEffectiveIntensiveDays(state);
  const p = getIntensiveProgress(days);
  assert.equal(p.completedDays, 4);
  assert.equal(p.totalDays, 73);
  assert.equal(p.byRound.round1.total, 49);
  assert.equal(p.byRound.round1.completed, 2);
  assert.equal(p.byRound.round2.total, 19);
  assert.equal(p.byRound.round2.completed, 1);
  assert.equal(p.byRound.final.total, 5);
  assert.equal(p.byRound.final.completed, 1);
  assert.equal(p.completedSlotsTotal, 2);
  assert.equal(p.solvedPapersTotal, 2);
  assert.ok(p.mockExamsTotal >= 12);
  assert.equal(p.mockExamsCompleted, 1);
});

test('filterIntensiveDays filters by round, subject, and mode accurately', () => {
  const days = buildEffectiveIntensiveDays(createDefaultIntensiveReviewState());
  const round2Math = filterIntensiveDays(days, 'round2', 'math');
  assert.equal(round2Math.length, 3);
  const round1Phys = filterIntensiveDays(days, 'round1', 'physics');
  assert.equal(round1Phys.length, 9);
  const round1Math = filterIntensiveDays(days, 'round1', 'math');
  assert.equal(round1Math.length, 10);
  const mockExams = filterIntensiveDays(days, 'all', 'all', 'mock_exams');
  assert.equal(mockExams.length, 13);
});

test('validateAndParseBackup preserves intensiveReview slots and filter mode', () => {
  const state = createDefaultState();
  state.activePhase = 'intensive';
  state.intensiveReview = {
    completedDays: { 'ir-01': true },
    completedSlots: { 'ir-01:fajr': true },
    notes: { 'ir-01': 'راجع ديموافر' },
    solvedPapers: { 'ir-01': 1 },
    lastRoundFilter: 'round1',
    lastSubjectFilter: 'math',
    lastFilterMode: 'mock_exams',
  };

  const parsed = validateAndParseBackup(JSON.stringify(state));
  assert.equal(parsed?.activePhase, 'intensive');
  assert.equal(parsed?.intensiveReview?.completedDays['ir-01'], true);
  assert.equal(parsed?.intensiveReview?.completedSlots['ir-01:fajr'], true);
  assert.equal(parsed?.intensiveReview?.notes['ir-01'], 'راجع ديموافر');
  assert.equal(parsed?.intensiveReview?.solvedPapers['ir-01'], 1);
  assert.equal(parsed?.intensiveReview?.lastRoundFilter, 'round1');
  assert.equal(parsed?.intensiveReview?.lastSubjectFilter, 'math');
  assert.equal(parsed?.intensiveReview?.lastFilterMode, 'mock_exams');
});
