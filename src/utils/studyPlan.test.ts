import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CURRENT_SCHEDULE_REVISION,
  buildEffectiveSchedule,
  clearBacklogToDate,
  createDefaultState,
  diffDaysIso,
  filterBlocks,
  getCountdownToTarget,
  getNearestUpcomingExam,
  getOverallProgress,
  reconcileTimerState,
  shiftScheduleByOneReserveDay,
  validateAndParseBackup,
} from './studyPlan';

test('default schedule covers 43 continuous days (16/12 to 27/1) with +2 Chem/Phys/Bio days and 1 reserve day', () => {
  const state = createDefaultState();
  const { blocks, reserveBlock, allDays, bufferDaysUsed, remainingReserveDays } =
    buildEffectiveSchedule(state);

  assert.equal(blocks.length, 8);
  const totalCoreDays = blocks.reduce((acc, b) => acc + b.totalDaysCount, 0);
  assert.equal(totalCoreDays, 42);
  assert.equal(reserveBlock.totalDaysCount, 1);
  assert.equal(reserveBlock.dateRangeLabel, '27/1');
  assert.equal(bufferDaysUsed, 0);
  assert.equal(remainingReserveDays, 1);

  // Verify zero gaps & zero duplicates from 2026-12-16 through 2027-01-27
  const sortedDates = allDays.map((d) => d.effectiveDate).sort();
  assert.equal(sortedDates.length, 43);
  assert.equal(sortedDates[0], '2026-12-16');
  assert.equal(sortedDates[sortedDates.length - 1], '2027-01-27');
  for (let i = 1; i < sortedDates.length; i++) {
    assert.equal(
      diffDaysIso(sortedDates[i], sortedDates[i - 1]),
      1,
      `Expected consecutive day between ${sortedDates[i - 1]} and ${sortedDates[i]}`
    );
  }

  // Chemistry block: 10 days total (7 original + 3 consecutive rescue days: 28/12 – 30/12)
  assert.equal(blocks[1].totalDaysCount, 10);
  assert.equal(blocks[1].dateRangeLabel, '19/12 – 25/12 · 28/12 – 30/12');

  // Math block: day 1 pre-exam (26/12) + 4 remaining days after Physics (8/1 – 11/1)
  assert.equal(blocks[2].totalDaysCount, 5);
  assert.equal(blocks[2].dateRangeLabel, '26/12 · 8/1 – 11/1');
  assert.equal(blocks[2].days[2].counterMax, undefined);

  // Physics block: 8 days contiguous starting on Physics exam day (31/12 – 7/1)
  assert.equal(blocks[4].totalDaysCount, 8);
  assert.equal(blocks[4].dateRangeLabel, '31/12 – 7/1');

  // Verify allDays is strictly chronological
  for (let i = 1; i < allDays.length; i++) {
    assert.equal(diffDaysIso(allDays[i].effectiveDate, allDays[i - 1].effectiveDate), 1);
  }

  // Islamic block: 2 days shifted after consecutive Chemistry rescue days
  assert.equal(blocks[5].totalDaysCount, 2);
  assert.equal(blocks[5].dateRangeLabel, '12/1 – 13/1');

  // Biology block: 8 days total (7 original + 1 extra)
  assert.equal(blocks[6].totalDaysCount, 8);
  assert.equal(blocks[6].dateRangeLabel, '14/1 – 21/1');

  // Arabic block: 5 days total (3 original + 2 extra), literature counters intact
  assert.equal(blocks[7].totalDaysCount, 5);
  assert.equal(blocks[7].dateRangeLabel, '22/1 – 26/1');
  assert.equal(blocks[7].days[0].counterMax, undefined);
  assert.equal(blocks[7].days[1].counterMax, 10);
  assert.equal(blocks[7].days[2].counterMax, 10);
});

test('school exams attach dynamically to fixed calendar dates 19/12, 27/12, 29/12, and 31/12', () => {
  const state = createDefaultState();
  const { allDays } = buildEffectiveSchedule(state);
  const examDays = allDays.filter((d) => d.schoolExam !== null);

  assert.equal(examDays.length, 4);
  assert.equal(examDays[0].effectiveDate, '2026-12-19');
  assert.match(examDays[0].schoolExam!.title, /قواعد إنكليزي/);
  assert.equal(examDays[1].effectiveDate, '2026-12-27');
  assert.match(examDays[1].schoolExam!.title, /رياضيات/);
  assert.equal(examDays[2].effectiveDate, '2026-12-29');
  assert.match(examDays[2].schoolExam!.title, /كيمياء/);
  assert.equal(examDays[3].effectiveDate, '2026-12-31');
  assert.match(examDays[3].schoolExam!.title, /فيزياء/);
});

test('overall progress and block completion math calculate accurately', () => {
  const state = createDefaultState();
  state.completedDays = { 'd-1': true, 'd-2': true, 'd-3': true };
  const { blocks } = buildEffectiveSchedule(state);
  const progress = getOverallProgress(blocks);

  assert.equal(blocks[0].isCompleted, true);
  assert.equal(blocks[0].progressPercent, 100);
  assert.equal(progress.completedDays, 3);
  assert.equal(progress.totalDays, 42);
  assert.equal(progress.remainingDays, 39);
  assert.equal(progress.completedBlocks, 1);
  assert.equal(progress.percent, Math.round((3 / 42) * 100));
});

test('emergency reserve day shift consumes the 1 available reserve day and blocks further shifting', () => {
  const state = createDefaultState();
  state.completedDays['d-1'] = true;

  const res = shiftScheduleByOneReserveDay(state);
  assert.equal(res.shifted, true);
  const after = buildEffectiveSchedule(res.nextState);
  assert.equal(after.bufferDaysUsed, 1);
  assert.equal(after.remainingReserveDays, 0);

  const second = shiftScheduleByOneReserveDay(res.nextState);
  assert.equal(second.shifted, false);

  const backlogRes = clearBacklogToDate(res.nextState, '2026-12-20');
  assert.equal(backlogRes.shiftedDays, 0);
});

test('filterBlocks filters completed, in_progress, and exam blocks properly', () => {
  const state = createDefaultState();
  state.completedDays = { 'd-1': true, 'd-2': true, 'd-3': true };
  const { blocks } = buildEffectiveSchedule(state);

  assert.equal(filterBlocks(blocks, 'all').length, 8);
  assert.equal(filterBlocks(blocks, 'completed').length, 1);
  assert.equal(filterBlocks(blocks, 'in_progress').length, 7);
  const examBlocks = filterBlocks(blocks, 'exams');
  assert.equal(examBlocks.length, 3); // block-2 (2 exams: 19/12 & 29/12) + block-rest (1 exam: 27/12) + block-4 (1 exam: 31/12)
  assert.equal(examBlocks[0].days.length, 2);
  assert.equal(examBlocks[2].days.length, 1);
});

test('nearest upcoming exam and countdown calculations work deterministically', () => {
  const next = getNearestUpcomingExam('2026-12-14');
  assert.ok(next);
  assert.equal(next.exam.id, 'exam-en');
  assert.equal(next.daysRemaining, 5);

  const targetMs = new Date('2027-01-27T08:00:00').getTime();
  const countdown = getCountdownToTarget(targetMs - (2 * 86400 + 3 * 3600 + 15) * 1000);
  assert.equal(countdown.days, 2);
  assert.equal(countdown.hours, 3);
  assert.equal(countdown.seconds, 15);
  assert.equal(countdown.isReached, false);
});

test('reconcileTimerState catches up elapsed time and completes finished focus session', () => {
  const base = createDefaultState().timer;
  const startedAt = 1_700_000_000_000;

  // Still running after 120 seconds
  const mid = reconcileTimerState(
    { ...base, isRunning: true, lastTickAt: startedAt, secondsLeft: 300 },
    startedAt + 120_000
  );
  assert.equal(mid.isRunning, true);
  assert.equal(mid.secondsLeft, 180);

  // Completed focus phase while tab was closed
  const done = reconcileTimerState(
    { ...base, isRunning: true, lastTickAt: startedAt, secondsLeft: 60, linkedBlockId: 'block-2' },
    startedAt + 90_000
  );
  assert.equal(done.isRunning, false);
  assert.equal(done.mode, 'break');
  assert.equal(done.totalFocusMinutes, 50);
  assert.equal(done.sessionsCompleted, 1);
  assert.equal(done.blockFocusMinutes['block-2'], 50);
});

test('validateAndParseBackup rejects malformed JSON and restores full session state', () => {
  assert.equal(validateAndParseBackup('not-json'), null);
  assert.equal(validateAndParseBackup('{"foo": 1}'), null);

  const original = createDefaultState();
  original.completedDays = { 'd-1': true };
  original.counters = { 'd-5': 7 };
  original.notes = { 'd-1': 'توقفت عند صفحة 12' };
  original.lastSelectedDayId = 'd-math-extra-1';
  original.lastFilter = 'in_progress';
  original.lastScrollY = 420;
  original.lastUpdatedAt = '2026-12-19T12:00:00.000Z';
  const nowMs = 1_700_000_050_000;
  original.timer.isRunning = true;
  original.timer.lastTickAt = nowMs - 25_000;
  original.timer.secondsLeft = 100;

  const restored = validateAndParseBackup(JSON.stringify(original), {
    resumeTimer: true,
    nowMs,
  });
  assert.ok(restored);
  assert.equal(restored.completedDays['d-1'], true);
  assert.equal(restored.counters['d-5'], 7);
  assert.equal(restored.notes['d-1'], 'توقفت عند صفحة 12');
  assert.equal(restored.lastSelectedDayId, 'd-math-extra-1');
  assert.equal(restored.lastFilter, 'in_progress');
  assert.equal(restored.lastScrollY, 420);
  assert.equal(restored.timer.isRunning, true);
  assert.equal(restored.timer.secondsLeft, 75);
});

test('pre-revision-2 stale dayOffsets reset cleanly without losing progress or colliding dates', () => {
  const legacyState = {
    version: 1,
    theme: 'dark',
    completedDays: { 'd-1': true, 'd-4': true },
    counters: { 'd-5': 8 },
    notes: { 'd-9': 'مراجعة الفصل الأول والثاني' },
    dayOffsets: {
      'd-9': 1,
      'd-10': 1,
      'd-11': 1,
      'd-math-extra-1': 1,
      'd-math-extra-2': 1,
      'd-12': 1,
    },
    timer: createDefaultState().timer,
  };

  const migrated = validateAndParseBackup(JSON.stringify(legacyState));
  assert.ok(migrated);
  assert.equal(migrated.scheduleRevision, CURRENT_SCHEDULE_REVISION);
  assert.deepEqual(migrated.dayOffsets, {});
  assert.equal(migrated.completedDays['d-1'], true);
  assert.equal(migrated.completedDays['d-4'], true);
  assert.equal(migrated.counters['d-5'], 8);
  assert.equal(migrated.notes['d-9'], 'مراجعة الفصل الأول والثاني');

  const schedule = buildEffectiveSchedule(migrated);
  const mathExamDay = schedule.allDays.find((d) => d.id === 'd-12');
  const mathBlock = schedule.blocks.find((b) => b.id === 'block-3');
  const chemRescue2 = schedule.allDays.find((d) => d.id === 'd-chem-rescue-2');

  assert.equal(mathExamDay?.effectiveDate, '2026-12-27');
  assert.equal(mathExamDay?.shiftedByDays, 0);
  assert.match(mathExamDay?.schoolExam?.title ?? '', /رياضيات/);
  assert.equal(mathBlock?.dateRangeLabel, '26/12 · 8/1 – 11/1');
  assert.equal(chemRescue2?.effectiveDate, '2026-12-29');

  // Verify zero duplicate dates across the entire schedule
  const uniqueDates = new Set(schedule.allDays.map((d) => d.effectiveDate));
  assert.equal(uniqueDates.size, schedule.allDays.length);
  assert.equal(schedule.remainingReserveDays, 1);

  // An intentional revision-2 shift must persist across reloads and keep zero duplicate dates
  const shifted = shiftScheduleByOneReserveDay(migrated);
  assert.equal(shifted.shifted, true);
  const reloaded = validateAndParseBackup(JSON.stringify(shifted.nextState));
  assert.ok(reloaded);
  assert.equal(reloaded.scheduleRevision, CURRENT_SCHEDULE_REVISION);
  assert.ok(Object.values(reloaded.dayOffsets).some((v) => v === 1));
  const shiftedSchedule = buildEffectiveSchedule(reloaded);
  const shiftedUniqueDates = new Set(shiftedSchedule.allDays.map((d) => d.effectiveDate));
  assert.equal(shiftedUniqueDates.size, shiftedSchedule.allDays.length);
});

