import type {
  ActiveStudyLockSession,
  StudyLockLogEntry,
  StudyLockState,
} from '../types/study';

export const EARLY_EXIT_PLEDGE =
  'أنا أتنازل عن هذه الجلسة وأتحمل مسؤولية التأخير';

export const EXIT_COOLDOWN_SECONDS = 15;

export const LOCK_DURATION_PRESETS = [
  { minutes: 25, label: '25 د' },
  { minutes: 45, label: '45 د' },
  { minutes: 60, label: '60 د' },
  { minutes: 90, label: '90 د' },
  { minutes: 120, label: 'ساعتان' },
  { minutes: 180, label: '3 س (امتحان)' },
];

export function createDefaultStudyLockState(): StudyLockState {
  return {
    requireLockForCheck: true,
    dailyTargetMinutes: 480, // 8 hours strict default
    maxViolations: 3,
    soundAlarmEnabled: true,
    activeSession: null,
    focusedMinutesByDate: {},
    completedSessionsByDate: {},
    brokenSessionsByDate: {},
    violationsByDate: {},
    streakDays: 0,
    lastStreakDate: null,
    logs: [],
  };
}

export function startStudyLockSession(
  state: StudyLockState,
  params: {
    subjectLabel: string;
    taskLabel: string;
    durationMinutes: number;
    dayId?: string;
    slotId?: string;
  },
  nowMs: number = Date.now()
): StudyLockState {
  const safeMinutes = Math.min(240, Math.max(5, Math.round(params.durationMinutes)));
  const session: ActiveStudyLockSession = {
    id: `lock-${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
    startedAtMs: nowMs,
    durationMinutes: safeMinutes,
    secondsLeft: safeMinutes * 60,
    lastTickAtMs: nowMs,
    subjectLabel: params.subjectLabel.trim() || 'مراجعة مركزة',
    taskLabel: params.taskLabel.trim() || 'جلسة تركيز إلزامية',
    dayId: params.dayId,
    slotId: params.slotId,
    violations: 0,
    maxViolations: state.maxViolations,
    isPaused: false,
    pausedSecondsLeft: 120,
    emergencyPauseUsed: false,
    status: 'active',
    lastViolationAtMs: null,
  };

  return {
    ...state,
    activeSession: session,
  };
}

export function reconcileActiveLockSession(
  state: StudyLockState,
  nowMs: number = Date.now()
): StudyLockState {
  const session = state.activeSession;
  if (!session || session.status !== 'active' || session.isPaused) {
    return state;
  }

  const elapsedSec = Math.floor((nowMs - session.lastTickAtMs) / 1000);
  if (elapsedSec <= 0) return state;

  const remaining = Math.max(0, session.secondsLeft - elapsedSec);
  if (remaining === 0) {
    return {
      ...state,
      activeSession: {
        ...session,
        secondsLeft: 0,
        lastTickAtMs: nowMs,
        status: 'completed',
      },
    };
  }

  return {
    ...state,
    activeSession: {
      ...session,
      secondsLeft: remaining,
      lastTickAtMs: nowMs,
    },
  };
}

export function tickStudyLockSession(
  state: StudyLockState,
  nowMs: number = Date.now()
): { nextState: StudyLockState; justCompleted: boolean } {
  const session = state.activeSession;
  if (!session || session.status !== 'active') {
    return { nextState: state, justCompleted: false };
  }

  if (session.isPaused) {
    const nextPauseLeft = Math.max(0, session.pausedSecondsLeft - 1);
    return {
      nextState: {
        ...state,
        activeSession: {
          ...session,
          isPaused: nextPauseLeft > 0,
          pausedSecondsLeft: nextPauseLeft,
          lastTickAtMs: nowMs,
        },
      },
      justCompleted: false,
    };
  }

  const nextLeft = Math.max(0, session.secondsLeft - 1);
  if (nextLeft === 0) {
    return {
      nextState: {
        ...state,
        activeSession: {
          ...session,
          secondsLeft: 0,
          lastTickAtMs: nowMs,
          status: 'completed',
        },
      },
      justCompleted: true,
    };
  }

  return {
    nextState: {
      ...state,
      activeSession: {
        ...session,
        secondsLeft: nextLeft,
        lastTickAtMs: nowMs,
      },
    },
    justCompleted: false,
  };
}

export function recordLockViolation(
  state: StudyLockState,
  todayIso: string,
  nowMs: number = Date.now()
): { nextState: StudyLockState; sessionBroken: boolean; violations: number } {
  const session = state.activeSession;
  if (!session || session.status !== 'active') {
    return { nextState: state, sessionBroken: false, violations: 0 };
  }

  // Prevent double-counting blur + visibilitychange firing within 2s
  if (session.lastViolationAtMs && nowMs - session.lastViolationAtMs < 2000) {
    return { nextState: state, sessionBroken: false, violations: session.violations };
  }

  const violations = session.violations + 1;
  const sessionBroken = violations >= session.maxViolations;

  const updatedViolationsByDate = {
    ...state.violationsByDate,
    [todayIso]: (state.violationsByDate[todayIso] ?? 0) + 1,
  };

  if (!sessionBroken) {
    return {
      nextState: {
        ...state,
        violationsByDate: updatedViolationsByDate,
        activeSession: {
          ...session,
          violations,
          lastViolationAtMs: nowMs,
        },
      },
      sessionBroken: false,
      violations,
    };
  }

  const logEntry: StudyLockLogEntry = {
    id: session.id,
    dateIso: todayIso,
    startedAtIso: new Date(session.startedAtMs).toISOString(),
    durationMinutes: session.durationMinutes,
    subjectLabel: session.subjectLabel,
    taskLabel: session.taskLabel,
    status: 'broken',
    violations,
    reason: 'تجاوز حد مغادرة صفحة الدراسة',
  };

  return {
    nextState: {
      ...state,
      violationsByDate: updatedViolationsByDate,
      brokenSessionsByDate: {
        ...state.brokenSessionsByDate,
        [todayIso]: (state.brokenSessionsByDate[todayIso] ?? 0) + 1,
      },
      streakDays: 0,
      lastStreakDate: null,
      logs: [logEntry, ...state.logs].slice(0, 60),
      activeSession: {
        ...session,
        violations,
        lastViolationAtMs: nowMs,
        status: 'broken',
      },
    },
    sessionBroken: true,
    violations,
  };
}

export function toggleEmergencyPause(
  state: StudyLockState,
  nowMs: number = Date.now()
): { nextState: StudyLockState; allowed: boolean; reason?: string } {
  const session = state.activeSession;
  if (!session || session.status !== 'active') {
    return { nextState: state, allowed: false, reason: 'لا توجد جلسة نشطة.' };
  }

  if (session.isPaused) {
    return {
      nextState: {
        ...state,
        activeSession: {
          ...session,
          isPaused: false,
          lastTickAtMs: nowMs,
        },
      },
      allowed: true,
    };
  }

  if (session.emergencyPauseUsed) {
    return {
      nextState: state,
      allowed: false,
      reason: 'تم استهلاك إيقاف الطوارئ الوحيد لهذه الجلسة.',
    };
  }

  return {
    nextState: {
      ...state,
      activeSession: {
        ...session,
        isPaused: true,
        emergencyPauseUsed: true,
        pausedSecondsLeft: 120,
        lastTickAtMs: nowMs,
      },
    },
    allowed: true,
  };
}

export function finalizeCompletedSession(
  state: StudyLockState,
  todayIso: string
): {
  nextState: StudyLockState;
  completedDayId?: string;
  completedSlotId?: string;
} {
  const session = state.activeSession;
  if (!session || session.status !== 'completed') {
    return { nextState: state };
  }

  const logEntry: StudyLockLogEntry = {
    id: session.id,
    dateIso: todayIso,
    startedAtIso: new Date(session.startedAtMs).toISOString(),
    durationMinutes: session.durationMinutes,
    subjectLabel: session.subjectLabel,
    taskLabel: session.taskLabel,
    status: 'completed',
    violations: session.violations,
  };

  const nextMinutes = (state.focusedMinutesByDate[todayIso] ?? 0) + session.durationMinutes;
  const nextStreak =
    state.lastStreakDate === todayIso ? state.streakDays : state.streakDays + 1;

  return {
    nextState: {
      ...state,
      activeSession: null,
      focusedMinutesByDate: {
        ...state.focusedMinutesByDate,
        [todayIso]: nextMinutes,
      },
      completedSessionsByDate: {
        ...state.completedSessionsByDate,
        [todayIso]: (state.completedSessionsByDate[todayIso] ?? 0) + 1,
      },
      streakDays: Math.max(1, nextStreak),
      lastStreakDate: todayIso,
      logs: [logEntry, ...state.logs].slice(0, 60),
    },
    completedDayId: session.dayId,
    completedSlotId: session.slotId,
  };
}

export function normalizePledgeText(input: string): string {
  return input.trim().replace(/\s+/g, ' ');
}

export function isExitPledgeValid(input: string): boolean {
  return normalizePledgeText(input) === normalizePledgeText(EARLY_EXIT_PLEDGE);
}

export function abortSessionWithPenalty(
  state: StudyLockState,
  todayIso: string,
  reason: string = 'إنهاء مبكر مع كسر التعهد'
): StudyLockState {
  const session = state.activeSession;
  if (!session) return state;

  if (session.status === 'broken') {
    return { ...state, activeSession: null };
  }

  const logEntry: StudyLockLogEntry = {
    id: session.id,
    dateIso: todayIso,
    startedAtIso: new Date(session.startedAtMs).toISOString(),
    durationMinutes: session.durationMinutes,
    subjectLabel: session.subjectLabel,
    taskLabel: session.taskLabel,
    status: 'broken',
    violations: session.violations,
    reason,
  };

  return {
    ...state,
    activeSession: null,
    brokenSessionsByDate: {
      ...state.brokenSessionsByDate,
      [todayIso]: (state.brokenSessionsByDate[todayIso] ?? 0) + 1,
    },
    streakDays: 0,
    lastStreakDate: null,
    logs: [logEntry, ...state.logs].slice(0, 60),
  };
}

export function getDailyEnforcementStats(state: StudyLockState, todayIso: string) {
  const focusedMinutes = state.focusedMinutesByDate[todayIso] ?? 0;
  const targetMinutes = Math.max(60, state.dailyTargetMinutes);
  const percent = Math.min(100, Math.round((focusedMinutes / targetMinutes) * 100));
  const completedToday = state.completedSessionsByDate[todayIso] ?? 0;
  const brokenToday = state.brokenSessionsByDate[todayIso] ?? 0;
  const violationsToday = state.violationsByDate[todayIso] ?? 0;
  const remainingMinutes = Math.max(0, targetMinutes - focusedMinutes);

  return {
    focusedMinutes,
    targetMinutes,
    remainingMinutes,
    percent,
    completedToday,
    brokenToday,
    violationsToday,
    streakDays: state.streakDays,
    goalReached: focusedMinutes >= targetMinutes,
  };
}

export function formatLockCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
