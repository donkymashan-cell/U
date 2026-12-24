import assert from 'node:assert/strict';
import test from 'node:test';
import {
  POST_MIDYEAR_END_DATE,
  POST_MIDYEAR_SCHEDULE,
  POST_MIDYEAR_START_DATE,
} from '../data/postMidYear';
import {
  buildPostMidYearWeeks,
  createDefaultPostMidYearState,
  getPostMidYearDateItemKey,
  getPostMidYearDayIdForDate,
  getPostMidYearOverallProgress,
  getPostMidYearWeekProgress,
  toggleAllDateItems,
} from './postMidYear';
import { createDefaultState, validateAndParseBackup } from './studyPlan';

test('Sunday has NO math lesson and only Wed/Thu/Fri/Sat have math lessons', () => {
  const sunday = POST_MIDYEAR_SCHEDULE.find((d) => d.id === 'sun');
  assert.ok(sunday);
  assert.equal(
    sunday.items.some((i) => i.isMathExtra),
    false
  );

  const mathDays = POST_MIDYEAR_SCHEDULE.filter((d) =>
    d.items.some((i) => i.isMathExtra)
  ).map((d) => d.id);
  assert.deepEqual(mathDays, ['wed', 'thu', 'fri', 'sat']);

  const friday = POST_MIDYEAR_SCHEDULE.find((d) => d.id === 'fri');
  assert.ok(friday);
  assert.deepEqual(
    friday.items.filter((i) => i.isRedHighlight).map((i) => i.label),
    ['كيمياء', 'قواعد']
  );
});

test('buildPostMidYearWeeks covers 53 consecutive days from 2/8/2027 to 4/1/2027 across 8 weeks', () => {
  const weeks = buildPostMidYearWeeks(POST_MIDYEAR_START_DATE, POST_MIDYEAR_END_DATE);
  assert.equal(weeks.length, 8);
  assert.equal(weeks[0].startDate, '2027-02-08');
  assert.equal(weeks[7].endDate, '2027-04-01');
  const totalDays = weeks.reduce((sum, w) => sum + w.dates.length, 0);
  assert.equal(totalDays, 53);
  assert.equal(weeks[7].dates.length, 4); // Mon 29/3 - Thu 1/4
});

test('per-date progress and overall 53-day progress update accurately', () => {
  const weeks = buildPostMidYearWeeks();
  let state = createDefaultPostMidYearState();

  const initial = getPostMidYearOverallProgress(state, weeks);
  assert.equal(initial.totalDays, 53);
  assert.equal(initial.totalCount, 7 * 31 + 17); // 234 total lectures across 8 weeks
  assert.equal(initial.checkedCount, 0);

  // Toggle Monday 2027-02-08 (4 items)
  state = toggleAllDateItems(state, '2027-02-08', 'mon');
  const w1 = getPostMidYearWeekProgress(state, weeks[0]);
  assert.equal(w1.checkedCount, 4);
  assert.equal(w1.completedDays, 1);

  const afterMon = getPostMidYearOverallProgress(state, weeks);
  assert.equal(afterMon.checkedCount, 4);
  assert.equal(afterMon.completedDays, 1);

  // Week 2 should remain completely untouched
  const w2 = getPostMidYearWeekProgress(state, weeks[1]);
  assert.equal(w2.checkedCount, 0);
});

test('getPostMidYearDayIdForDate maps calendar dates accurately to weekday ids', () => {
  assert.equal(getPostMidYearDayIdForDate('2027-02-08'), 'mon');
  assert.equal(getPostMidYearDayIdForDate('2027-04-01'), 'thu');
});

test('validateAndParseBackup preserves activePhase and upgraded postMidYear state', () => {
  const state = createDefaultState();
  state.activePhase = 'post_midyear';
  state.postMidYear = {
    selectedWeekNumber: 4,
    checkedByDate: { [getPostMidYearDateItemKey('2027-03-01', 'phys')]: true },
    notesByDate: { '2027-03-01': 'فصل 4' },
    wedThuTime: 'من 9 إلى 11 ص',
    friSatTime: 'من 4 إلى 7 م',
  };

  const parsed = validateAndParseBackup(JSON.stringify(state));
  assert.equal(parsed?.activePhase, 'post_midyear');
  assert.equal(parsed?.postMidYear?.selectedWeekNumber, 4);
  assert.equal(parsed?.postMidYear?.checkedByDate['2027-03-01:phys'], true);
  assert.equal(parsed?.postMidYear?.notesByDate['2027-03-01'], 'فصل 4');
});
