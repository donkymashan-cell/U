import assert from 'node:assert/strict';
import test from 'node:test';
import {
  EARLY_EXIT_PLEDGE,
  abortSessionWithPenalty,
  createDefaultStudyLockState,
  finalizeCompletedSession,
  formatLockCountdown,
  getDailyEnforcementStats,
  isExitPledgeValid,
  reconcileActiveLockSession,
  recordLockViolation,
  startStudyLockSession,
  tickStudyLockSession,
  toggleEmergencyPause,
} from './studyLock';
import { createDefaultState, validateAndParseBackup } from './studyPlan';

test('strict lock session starts, ticks, and survives reload reconciliation', () => {
  const base = createDefaultStudyLockState();
  const started = startStudyLockSession(
    base,
    {
      subjectLabel: 'الرياضيات',
      taskLabel: 'الفصل 1: ديموافر',
      durationMinutes: 50,
      dayId: 'ir-02',
      slotId: 'morning',
    },
    1000
  );

  assert.equal(started.activeSession?.secondsLeft, 3000);
  assert.equal(started.activeSession?.status, 'active');

  const ticked = tickStudyLockSession(started, 2000);
  assert.equal(ticked.justCompleted, false);
  assert.equal(ticked.nextState.activeSession?.secondsLeft, 2999);

  // Simulate user hitting refresh after 600s elapsed
  const reconciled = reconcileActiveLockSession(ticked.nextState, 602_000);
  assert.equal(reconciled.activeSession?.secondsLeft, 2399);
  assert.equal(reconciled.activeSession?.status, 'active');

  // Simulate elapsed past end
  const finished = reconcileActiveLockSession(reconciled, 5_000_000);
  assert.equal(finished.activeSession?.secondsLeft, 0);
  assert.equal(finished.activeSession?.status, 'completed');
});

test('violation tracking deduplicates rapid events and breaks session at maxViolations', () => {
  let state = startStudyLockSession(
    createDefaultStudyLockState(),
    { subjectLabel: 'الفيزياء', taskLabel: 'المتسعات', durationMinutes: 45 },
    10_000
  );

  const v1 = recordLockViolation(state, '2027-04-01', 20_000);
  assert.equal(v1.violations, 1);
  assert.equal(v1.sessionBroken, false);
  state = v1.nextState;

  // Within 2s — should be ignored
  const dup = recordLockViolation(state, '2027-04-01', 20_500);
  assert.equal(dup.violations, 1);

  const v2 = recordLockViolation(state, '2027-04-01', 25_000);
  assert.equal(v2.violations, 2);
  assert.equal(v2.sessionBroken, false);
  state = v2.nextState;

  const v3 = recordLockViolation(state, '2027-04-01', 30_000);
  assert.equal(v3.violations, 3);
  assert.equal(v3.sessionBroken, true);
  assert.equal(v3.nextState.activeSession?.status, 'broken');
  assert.equal(v3.nextState.brokenSessionsByDate['2027-04-01'], 1);
  assert.equal(v3.nextState.streakDays, 0);
});

test('emergency pause is allowed once per session and completion increments streak', () => {
  let state = startStudyLockSession(
    createDefaultStudyLockState(),
    {
      subjectLabel: 'الكيمياء',
      taskLabel: 'قانون هيس',
      durationMinutes: 60,
      dayId: 'ir-11',
      slotId: 'morning',
    },
    1000
  );

  const p1 = toggleEmergencyPause(state, 2000);
  assert.equal(p1.allowed, true);
  assert.equal(p1.nextState.activeSession?.isPaused, true);

  // Resume
  const r1 = toggleEmergencyPause(p1.nextState, 3000);
  assert.equal(r1.allowed, true);
  assert.equal(r1.nextState.activeSession?.isPaused, false);

  // Second pause rejected
  const p2 = toggleEmergencyPause(r1.nextState, 4000);
  assert.equal(p2.allowed, false);

  // Finish session and verify stats
  const completedState = {
    ...r1.nextState,
    activeSession: {
      ...r1.nextState.activeSession!,
      secondsLeft: 0,
      status: 'completed' as const,
    },
  };
  const finalized = finalizeCompletedSession(completedState, '2027-04-11');
  assert.equal(finalized.completedDayId, 'ir-11');
  assert.equal(finalized.completedSlotId, 'morning');
  assert.equal(finalized.nextState.activeSession, null);

  const stats = getDailyEnforcementStats(finalized.nextState, '2027-04-11');
  assert.equal(stats.focusedMinutes, 60);
  assert.equal(stats.completedToday, 1);
  assert.equal(stats.streakDays, 1);
});

test('early exit pledge validation and penalty abort work cleanly', () => {
  assert.equal(isExitPledgeValid('كلام غير مطابق'), false);
  assert.equal(isExitPledgeValid(`  ${EARLY_EXIT_PLEDGE}  `), true);

  const state = startStudyLockSession(
    { ...createDefaultStudyLockState(), streakDays: 5, lastStreakDate: '2027-04-01' },
    { subjectLabel: 'الأحياء', taskLabel: 'الخلية', durationMinutes: 45 },
    1000
  );
  const aborted = abortSessionWithPenalty(state, '2027-04-02');
  assert.equal(aborted.activeSession, null);
  assert.equal(aborted.streakDays, 0);
  assert.equal(aborted.brokenSessionsByDate['2027-04-02'], 1);
  assert.equal(formatLockCountdown(3665), '01:01:05');
  assert.equal(formatLockCountdown(125), '02:05');
});

test('validateAndParseBackup preserves and reconciles active studyLock session', () => {
  const base = createDefaultState();
  const lock = startStudyLockSession(
    createDefaultStudyLockState(),
    { subjectLabel: 'الرياضيات', taskLabel: 'ف3', durationMinutes: 30 },
    1_000_000
  );
  base.studyLock = lock;

  const parsed = validateAndParseBackup(JSON.stringify(base), {
    resumeTimer: true,
    nowMs: 1_120_000, // 120 seconds elapsed
  });
  assert.equal(parsed?.studyLock?.activeSession?.secondsLeft, 1680);
  assert.equal(parsed?.studyLock?.requireLockForCheck, true);
});
