import { CheckCircle2, Filter, Info, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CelebrationOverlay } from './components/CelebrationOverlay';
import { ConfirmModal } from './components/ConfirmModal';
import { DashboardHeader } from './components/DashboardHeader';
import { IntensiveReviewView } from './components/IntensiveReviewView';
import { LectureVaultView } from './components/LectureVaultView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PostMidYearBlock } from './components/PostMidYearBlock';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SixthScientificHub } from './components/SixthScientificHub';
import { StudyBlockCard } from './components/StudyBlockCard';
import { StudyLockOverlay } from './components/StudyLockOverlay';
import { StudyToolsPanel } from './components/StudyToolsPanel';
import { TodaysFocusCard } from './components/TodaysFocusCard';
import { TopBar } from './components/TopBar';
import { INTENSIVE_REVIEW_DAYS } from './data/intensiveReview';
import type {
  AppPhase,
  BlockFilter,
  GradeSimulatorState,
  HubTab,
  IntensiveRoundId,
  MistakeEntry,
  PersistedStudyState,
  PostMidYearDayId,
  SixthSubjectId,
  TimerPreset,
} from './types/study';
import { playGentleChime, playViolationAlarm } from './utils/audio';
import {
  createDefaultIntensiveReviewState,
  getSlotKey,
} from './utils/intensiveReview';
import {
  buildPostMidYearWeeks,
  createDefaultPostMidYearState,
  getPostMidYearDateItemKey,
  getPostMidYearWeekProgress,
  toggleAllDateItems,
} from './utils/postMidYear';
import {
  computeNextMistakeReview,
  createDefaultGradeSimulator,
  getNextMasteryLevel,
} from './utils/sixthScientific';
import {
  abortSessionWithPenalty,
  createDefaultStudyLockState,
  finalizeCompletedSession,
  recordLockViolation,
  startStudyLockSession,
  tickStudyLockSession,
  toggleEmergencyPause,
} from './utils/studyLock';
import {
  STORAGE_KEY,
  TIMER_PRESETS,
  buildEffectiveSchedule,
  clearBacklogToDate,
  createDefaultState,
  filterBlocks,
  getLocalTodayIso,
  getOverallProgress,
  shiftScheduleByOneReserveDay,
  validateAndParseBackup,
} from './utils/studyPlan';

function loadInitialState(): PersistedStudyState {
  if (typeof window === 'undefined') return createDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = validateAndParseBackup(raw, { resumeTimer: true, nowMs: Date.now() });
    return parsed ?? createDefaultState();
  } catch {
    return createDefaultState();
  }
}

function writeStateToStorage(nextState: PersistedStudyState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // Ignore storage quota errors
  }
}

export default function App() {
  const initialStateRef = useRef<PersistedStudyState | null>(null);
  if (initialStateRef.current === null) {
    initialStateRef.current = loadInitialState();
  }
  const initialState = initialStateRef.current;

  const [state, setState] = useState<PersistedStudyState>(initialState);
  const [filter, setFilter] = useState<BlockFilter>(initialState.lastFilter ?? 'all');
  const [todayIso] = useState<string>(() => getLocalTodayIso());
  const [celebratingBlockTitle, setCelebratingBlockTitle] = useState<string | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; kind: 'info' | 'error' } | null>(
    null
  );
  const toastTimeoutRef = useRef<number | null>(null);
  const latestStateRef = useRef<PersistedStudyState>(state);
  const hasRestoredScrollRef = useRef(false);

  const showToast = (message: string, kind: 'info' | 'error' = 'info') => {
    setToast({ message, kind });
    if (toastTimeoutRef.current !== null) {
      window.clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = window.setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Build derived schedule
  const schedule = useMemo(() => buildEffectiveSchedule(state), [state]);
  const overallProgress = useMemo(
    () => getOverallProgress(schedule.blocks),
    [schedule.blocks]
  );

  // Selected day resumes the last opened day; falls back to today or first uncompleted only on first launch
  const [selectedDayId, setSelectedDayId] = useState<string>(() => {
    const initialSchedule = buildEffectiveSchedule(initialState);
    if (
      initialState.lastSelectedDayId &&
      initialSchedule.allDays.some((d) => d.id === initialState.lastSelectedDayId)
    ) {
      return initialState.lastSelectedDayId;
    }
    const exactToday = initialSchedule.allDays.find((d) => d.effectiveDate === getLocalTodayIso());
    if (exactToday) return exactToday.id;
    const firstUncompleted = initialSchedule.allDays.find((d) => !d.completed);
    return firstUncompleted?.id ?? initialSchedule.allDays[0]?.id ?? 'd-1';
  });

  // Ensure selectedDayId stays valid if schedule changes
  useEffect(() => {
    const exists = schedule.allDays.some((d) => d.id === selectedDayId);
    if (!exists && schedule.allDays[0]) {
      setSelectedDayId(schedule.allDays[0].id);
    }
  }, [schedule.allDays, selectedDayId]);

  // Keep selectedDayId and filter synced inside state for seamless persistence
  const handleSelectDayId = (dayId: string) => {
    setSelectedDayId(dayId);
    setState((prev) => ({
      ...prev,
      lastSelectedDayId: dayId,
      lastUpdatedAt: new Date().toISOString(),
    }));
  };

  const handleSetFilter = (nextFilter: BlockFilter) => {
    setFilter(nextFilter);
    setState((prev) => ({
      ...prev,
      lastFilter: nextFilter,
      lastUpdatedAt: new Date().toISOString(),
    }));
  };

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  // Keep latest ref in sync & persist to localStorage automatically
  useEffect(() => {
    const toSave: PersistedStudyState = {
      ...state,
      lastSelectedDayId: selectedDayId,
      lastFilter: filter,
      timer: {
        ...state.timer,
        lastTickAt: state.timer.isRunning ? (state.timer.lastTickAt ?? Date.now()) : null,
      },
    };
    latestStateRef.current = toSave;
    writeStateToStorage(toSave);
  }, [state, selectedDayId, filter]);

  // Restore last scroll position once on initial mount
  useEffect(() => {
    if (hasRestoredScrollRef.current) return;
    hasRestoredScrollRef.current = true;
    const savedY = initialState.lastScrollY ?? 0;
    if (savedY > 0) {
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: savedY, behavior: 'auto' });
      });
    }
  }, [initialState.lastScrollY]);

  // Save scroll position (debounced) & flush state on tab close / hide
  useEffect(() => {
    let scrollTimer: number | null = null;

    const persistScrollNow = () => {
      const next: PersistedStudyState = {
        ...latestStateRef.current,
        lastScrollY: Math.max(0, Math.round(window.scrollY)),
        timer: {
          ...latestStateRef.current.timer,
          lastTickAt: latestStateRef.current.timer.isRunning ? Date.now() : null,
        },
      };
      latestStateRef.current = next;
      writeStateToStorage(next);
    };

    const handleScroll = () => {
      if (scrollTimer !== null) window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(persistScrollNow, 250);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        persistScrollNow();
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pagehide', persistScrollNow);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (scrollTimer !== null) window.clearTimeout(scrollTimer);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pagehide', persistScrollNow);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Pomodoro 1-second tick with accurate timestamp tracking
  useEffect(() => {
    if (!state.timer.isRunning) return;

    const intervalId = window.setInterval(() => {
      const nowMs = Date.now();
      setState((prev) => {
        if (!prev.timer.isRunning) return prev;
        if (prev.timer.secondsLeft > 1) {
          return {
            ...prev,
            timer: {
              ...prev.timer,
              secondsLeft: prev.timer.secondsLeft - 1,
              lastTickAt: nowMs,
            },
          };
        }

        // Phase finished
        const preset =
          TIMER_PRESETS.find((p) => p.id === prev.timer.presetId) ?? TIMER_PRESETS[0];

        if (prev.timer.soundEnabled) {
          playGentleChime(prev.timer.mode === 'focus' ? 'focus_done' : 'break_done');
        }

        if (prev.timer.mode === 'focus') {
          const addedMinutes = preset.focusMinutes;
          const blockId = prev.timer.linkedBlockId;
          return {
            ...prev,
            lastUpdatedAt: new Date(nowMs).toISOString(),
            timer: {
              ...prev.timer,
              mode: 'break',
              secondsLeft: preset.breakMinutes * 60,
              isRunning: false,
              lastTickAt: null,
              totalFocusMinutes: prev.timer.totalFocusMinutes + addedMinutes,
              sessionsCompleted: prev.timer.sessionsCompleted + 1,
              blockFocusMinutes: {
                ...prev.timer.blockFocusMinutes,
                [blockId]: (prev.timer.blockFocusMinutes[blockId] ?? 0) + addedMinutes,
              },
            },
          };
        }

        return {
          ...prev,
          lastUpdatedAt: new Date(nowMs).toISOString(),
          timer: {
            ...prev.timer,
            mode: 'focus',
            secondsLeft: preset.focusMinutes * 60,
            isRunning: false,
            lastTickAt: null,
          },
        };
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [state.timer.isRunning]);

  // Strict Study Lock 1-second tick
  const lockStatus = state.studyLock?.activeSession?.status;
  const lockIsActive = lockStatus === 'active';
  useEffect(() => {
    if (!lockIsActive) return;

    const intervalId = window.setInterval(() => {
      const nowMs = Date.now();
      setState((prev) => {
        const lock = prev.studyLock;
        if (!lock?.activeSession || lock.activeSession.status !== 'active') return prev;
        const { nextState, justCompleted } = tickStudyLockSession(lock, nowMs);
        if (justCompleted && lock.soundAlarmEnabled) {
          playGentleChime('focus_done');
        }
        return {
          ...prev,
          studyLock: nextState,
        };
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [lockIsActive]);

  // Anti-escape listeners: tab switch, blur & beforeunload guard during active lock session
  const lockPaused = Boolean(state.studyLock?.activeSession?.isPaused);
  useEffect(() => {
    if (!lockIsActive || lockPaused) return;

    const triggerViolation = () => {
      setState((prev) => {
        const lock = prev.studyLock;
        if (!lock?.activeSession || lock.activeSession.status !== 'active' || lock.activeSession.isPaused) {
          return prev;
        }
        const prevViol = lock.activeSession.violations;
        const { nextState } = recordLockViolation(lock, todayIso, Date.now());
        if (
          nextState.activeSession &&
          nextState.activeSession.violations > prevViol &&
          lock.soundAlarmEnabled
        ) {
          playViolationAlarm();
        }
        return {
          ...prev,
          lastUpdatedAt: new Date().toISOString(),
          studyLock: nextState,
        };
      });
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        triggerViolation();
      }
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', triggerViolation);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', triggerViolation);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [lockIsActive, lockPaused, todayIso]);

  const handleToggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleToggleDay = (dayId: string) => {
    setState((prev) => {
      const nextCompleted = !prev.completedDays[dayId];
      const nextState: PersistedStudyState = {
        ...prev,
        lastUpdatedAt: new Date().toISOString(),
        completedDays: {
          ...prev.completedDays,
          [dayId]: nextCompleted,
        },
      };

      if (nextCompleted) {
        const prevSchedule = buildEffectiveSchedule(prev);
        const nextSchedule = buildEffectiveSchedule(nextState);
        const allPrev = [...prevSchedule.blocks, prevSchedule.reserveBlock];
        const allNext = [...nextSchedule.blocks, nextSchedule.reserveBlock];

        const newlyCompletedBlock = allNext.find((nb) => {
          const pb = allPrev.find((b) => b.id === nb.id);
          return nb.isCompleted && pb && !pb.isCompleted;
        });

        if (newlyCompletedBlock) {
          window.setTimeout(() => {
            setCelebratingBlockTitle(newlyCompletedBlock.title);
          }, 80);
        }
      }

      return nextState;
    });
  };

  const handleChangeCounter = (dayId: string, delta: number) => {
    const targetDay = schedule.allDays.find((d) => d.id === dayId);
    const maxVal = targetDay?.counterMax ?? 0;
    if (maxVal <= 0) return;

    setState((prev) => {
      const current = prev.counters[dayId] ?? 0;
      const next = Math.min(maxVal, Math.max(0, current + delta));
      return {
        ...prev,
        lastUpdatedAt: new Date().toISOString(),
        counters: {
          ...prev.counters,
          [dayId]: next,
        },
      };
    });
  };

  const handleUpdateNote = (dayId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      lastUpdatedAt: new Date().toISOString(),
      notes: {
        ...prev.notes,
        [dayId]: note,
      },
    }));
  };

  // Timer Handlers
  const handleToggleTimerRun = () => {
    setState((prev) => {
      const nextRunning = !prev.timer.isRunning;
      return {
        ...prev,
        lastUpdatedAt: new Date().toISOString(),
        timer: {
          ...prev.timer,
          isRunning: nextRunning,
          lastTickAt: nextRunning ? Date.now() : null,
        },
      };
    });
  };

  const handleResetTimer = () => {
    setState((prev) => {
      const preset =
        TIMER_PRESETS.find((p) => p.id === prev.timer.presetId) ?? TIMER_PRESETS[0];
      const durationMinutes =
        prev.timer.mode === 'focus' ? preset.focusMinutes : preset.breakMinutes;
      return {
        ...prev,
        lastUpdatedAt: new Date().toISOString(),
        timer: {
          ...prev.timer,
          isRunning: false,
          lastTickAt: null,
          secondsLeft: durationMinutes * 60,
        },
      };
    });
  };

  const handleSkipTimerPhase = () => {
    setState((prev) => {
      const preset =
        TIMER_PRESETS.find((p) => p.id === prev.timer.presetId) ?? TIMER_PRESETS[0];
      const nextMode = prev.timer.mode === 'focus' ? 'break' : 'focus';
      const nextSeconds =
        (nextMode === 'focus' ? preset.focusMinutes : preset.breakMinutes) * 60;
      return {
        ...prev,
        lastUpdatedAt: new Date().toISOString(),
        timer: {
          ...prev.timer,
          mode: nextMode,
          secondsLeft: nextSeconds,
          isRunning: false,
          lastTickAt: null,
        },
      };
    });
  };

  const handleSelectPreset = (presetId: TimerPreset['id']) => {
    const preset = TIMER_PRESETS.find((p) => p.id === presetId) ?? TIMER_PRESETS[0];
    setState((prev) => ({
      ...prev,
      lastUpdatedAt: new Date().toISOString(),
      timer: {
        ...prev.timer,
        presetId,
        mode: 'focus',
        secondsLeft: preset.focusMinutes * 60,
        isRunning: false,
        lastTickAt: null,
      },
    }));
  };

  const handleToggleSound = () => {
    setState((prev) => ({
      ...prev,
      timer: {
        ...prev.timer,
        soundEnabled: !prev.timer.soundEnabled,
      },
    }));
  };

  const handleFocusTimerOnBlock = (blockId: string) => {
    setState((prev) => ({
      ...prev,
      timer: {
        ...prev.timer,
        linkedBlockId: blockId,
      },
    }));
    const block = schedule.blocks.find((b) => b.id === blockId);
    if (block) {
      showToast(`تم ربط مؤقت التركيز مع ${block.title}`);
    }
    const el = document.getElementById('study-tools');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  // Emergency Buffer Handlers
  const handleUseReserveDay = () => {
    const result = shiftScheduleByOneReserveDay(state);
    if (!result.shifted) {
      showToast(result.reason ?? 'تعذر التأجيل.', 'error');
      return;
    }
    setState(result.nextState);
    showToast('تم استخدام يوم احتياط واحد وتأجيل الأيام غير المكتملة +1 يوم.');
  };

  const handleClearBacklog = () => {
    const result = clearBacklogToDate(state, todayIso);
    if (result.shiftedDays === 0) {
      showToast(result.reason ?? 'لا يوجد تراكم لتصفيره.');
      return;
    }
    setState(result.nextState);
    showToast(
      `تم تصفير التراكم وتقديم المواعيد المتبقية بمقدار ${result.shiftedDays} ${
        result.shiftedDays === 1 ? 'يوم' : 'أيام'
      } من رصيد الاحتياط.`
    );
  };

  const handleResetScheduleOffsets = () => {
    setState((prev) => ({
      ...prev,
      dayOffsets: {},
    }));
    showToast('تمت استعادة التواريخ الأصلية للخطة بالكامل.');
  };

  const handleConfirmFullReset = () => {
    const fresh = createDefaultState();
    setState((prev) => ({
      ...fresh,
      theme: prev.theme,
    }));
    setFilter('all');
    setSelectedDayId('d-1');
    setConfirmResetOpen(false);
    showToast('تمت إعادة ضبط الخطة الدراسية بالكامل إلى وضع البداية.');
  };

  // JSON Backup Export & Import
  const handleExportJson = () => {
    const payload = JSON.stringify(
      {
        ...latestStateRef.current,
        exportedAt: new Date().toISOString(),
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `study-blocks-backup-${todayIso}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    showToast('تم تنزيل ملف النسخة الاحتياطية (JSON) بنجاح.');
  };

  const handleImportJson = (rawJson: string) => {
    const parsed = validateAndParseBackup(rawJson, { resumeTimer: false });
    if (!parsed) {
      showToast('ملف النسخة الاحتياطية غير صالح أو تالف.', 'error');
      return;
    }
    setState(parsed);
    if (parsed.lastFilter) setFilter(parsed.lastFilter);
    if (parsed.lastSelectedDayId) setSelectedDayId(parsed.lastSelectedDayId);
    showToast('تم استيراد النسخة الاحتياطية واستعادة تقدمك بنجاح.');
  };

  // Sixth Scientific Hub Handlers
  const handleChangeHubTab = (tab: HubTab) => {
    setState((prev) => ({
      ...prev,
      lastHubTab: tab,
      lastUpdatedAt: new Date().toISOString(),
    }));
  };

  const handleCycleChapterMastery = (chapterId: string) => {
    setState((prev) => {
      const current = prev.chapterMastery?.[chapterId] ?? 'not_started';
      return {
        ...prev,
        lastUpdatedAt: new Date().toISOString(),
        chapterMastery: {
          ...(prev.chapterMastery ?? {}),
          [chapterId]: getNextMasteryLevel(current),
        },
      };
    });
  };

  const handleAddMistake = (
    entry: Omit<MistakeEntry, 'id' | 'stage' | 'dueDate' | 'createdAt'>
  ) => {
    const newItem: MistakeEntry = {
      ...entry,
      id: `mistake-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      stage: 0,
      dueDate: todayIso,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      lastUpdatedAt: new Date().toISOString(),
      mistakes: [newItem, ...(prev.mistakes ?? [])],
    }));
    showToast('تم حفظ الخطأ في دفتر المراجعة المتباعدة.');
  };

  const handleReviewMistake = (id: string, remembered: boolean) => {
    setState((prev) => ({
      ...prev,
      lastUpdatedAt: new Date().toISOString(),
      mistakes: (prev.mistakes ?? []).map((m) =>
        m.id === id ? computeNextMistakeReview(m, remembered, todayIso) : m
      ),
    }));
    showToast(
      remembered
        ? 'أحسنت! تم جدولة المراجعة القادمة تلقائياً.'
        : 'تمت إعادة الخطأ لمراجعة اليوم للتثبيت.'
    );
  };

  const handleDeleteMistake = (id: string) => {
    setState((prev) => ({
      ...prev,
      lastUpdatedAt: new Date().toISOString(),
      mistakes: (prev.mistakes ?? []).filter((m) => m.id !== id),
    }));
  };

  const handleUpdateGradeSimulator = (next: GradeSimulatorState) => {
    setState((prev) => ({
      ...prev,
      lastUpdatedAt: new Date().toISOString(),
      gradeSimulator: next,
    }));
  };

  // Active Phase Switcher
  const activePhase: AppPhase = state.activePhase ?? 'midyear';
  const handleChangePhase = (phase: AppPhase) => {
    setState((prev) => ({
      ...prev,
      activePhase: phase,
      lastUpdatedAt: new Date().toISOString(),
    }));
  };

  // Post-Mid-Year Repeating Calendar Handlers (2/8 – 4/1)
  const postMidYearWeeks = useMemo(() => buildPostMidYearWeeks(), []);

  const handleSelectPostMidYearWeek = (weekNumber: number) => {
    setState((prev) => {
      const current = prev.postMidYear ?? createDefaultPostMidYearState();
      return {
        ...prev,
        lastUpdatedAt: new Date().toISOString(),
        postMidYear: {
          ...current,
          selectedWeekNumber: weekNumber,
        },
      };
    });
  };

  const handleTogglePostMidYearDateItem = (isoDate: string, itemId: string) => {
    setState((prev) => {
      const current = prev.postMidYear ?? createDefaultPostMidYearState();
      const key = getPostMidYearDateItemKey(isoDate, itemId);
      const nextChecked = !current.checkedByDate[key];
      const nextPmy = {
        ...current,
        checkedByDate: {
          ...current.checkedByDate,
          [key]: nextChecked,
        },
      };
      if (nextChecked) {
        const week = postMidYearWeeks.find(
          (w) => w.weekNumber === current.selectedWeekNumber
        );
        if (week) {
          const prevP = getPostMidYearWeekProgress(current, week);
          const nextP = getPostMidYearWeekProgress(nextPmy, week);
          if (prevP.percent < 100 && nextP.percent === 100) {
            window.setTimeout(() => {
              setCelebratingBlockTitle(
                `الأسبوع ${week.weekNumber} من جدول ما بعد نصف السنة`
              );
            }, 80);
          }
        }
      }
      return {
        ...prev,
        lastUpdatedAt: new Date().toISOString(),
        postMidYear: nextPmy,
      };
    });
  };

  const handleToggleAllForPostMidYearDate = (
    isoDate: string,
    dayId: PostMidYearDayId
  ) => {
    setState((prev) => {
      const current = prev.postMidYear ?? createDefaultPostMidYearState();
      const nextPmy = toggleAllDateItems(current, isoDate, dayId);
      const week = postMidYearWeeks.find(
        (w) => w.weekNumber === current.selectedWeekNumber
      );
      if (week) {
        const prevP = getPostMidYearWeekProgress(current, week);
        const nextP = getPostMidYearWeekProgress(nextPmy, week);
        if (prevP.percent < 100 && nextP.percent === 100) {
          window.setTimeout(() => {
            setCelebratingBlockTitle(
              `الأسبوع ${week.weekNumber} من جدول ما بعد نصف السنة`
            );
          }, 80);
        }
      }
      return {
        ...prev,
        lastUpdatedAt: new Date().toISOString(),
        postMidYear: nextPmy,
      };
    });
  };

  const handleUpdatePostMidYearDateNote = (isoDate: string, note: string) => {
    setState((prev) => {
      const current = prev.postMidYear ?? createDefaultPostMidYearState();
      return {
        ...prev,
        lastUpdatedAt: new Date().toISOString(),
        postMidYear: {
          ...current,
          notesByDate: {
            ...current.notesByDate,
            [isoDate]: note,
          },
        },
      };
    });
  };

  const handleUpdatePostMidYearMathTimes = (times: {
    wedThuTime: string;
    friSatTime: string;
  }) => {
    setState((prev) => {
      const current = prev.postMidYear ?? createDefaultPostMidYearState();
      return {
        ...prev,
        lastUpdatedAt: new Date().toISOString(),
        postMidYear: {
          ...current,
          ...times,
        },
      };
    });
    showToast('تم حفظ أوقات دروس الرياضيات لجميع أسابيع ما بعد نصف السنة.');
  };

  // Intensive Review Handlers (1/4 – 12/6)
  const handleToggleIntensiveDay = (dayId: string) => {
    setState((prev) => {
      const current = prev.intensiveReview ?? createDefaultIntensiveReviewState();
      const nextCompleted = !current.completedDays[dayId];
      return {
        ...prev,
        lastUpdatedAt: new Date().toISOString(),
        intensiveReview: {
          ...current,
          completedDays: {
            ...current.completedDays,
            [dayId]: nextCompleted,
          },
        },
      };
    });
  };

  const handleToggleIntensiveSlot = (dayId: string, slotId: string) => {
    setState((prev) => {
      const current = prev.intensiveReview ?? createDefaultIntensiveReviewState();
      const key = getSlotKey(dayId, slotId);
      const nextSlots = {
        ...(current.completedSlots ?? {}),
        [key]: !(current.completedSlots ?? {})[key],
      };
      const template = INTENSIVE_REVIEW_DAYS.find((d) => d.id === dayId);
      const allSlotsDone = template
        ? template.slots.every((s) => Boolean(nextSlots[getSlotKey(dayId, s.id)]))
        : false;
      const nextCompletedDays = allSlotsDone
        ? { ...current.completedDays, [dayId]: true }
        : current.completedDays;

      return {
        ...prev,
        lastUpdatedAt: new Date().toISOString(),
        intensiveReview: {
          ...current,
          completedSlots: nextSlots,
          completedDays: nextCompletedDays,
        },
      };
    });
  };

  const handleChangeIntensivePapers = (dayId: string, delta: number) => {
    const day = INTENSIVE_REVIEW_DAYS.find((d) => d.id === dayId);
    const maxVal = day?.targetPapers ?? 0;
    if (maxVal <= 0) return;

    setState((prev) => {
      const current = prev.intensiveReview ?? createDefaultIntensiveReviewState();
      const currVal = current.solvedPapers[dayId] ?? 0;
      const nextVal = Math.min(maxVal, Math.max(0, currVal + delta));
      return {
        ...prev,
        lastUpdatedAt: new Date().toISOString(),
        intensiveReview: {
          ...current,
          solvedPapers: {
            ...current.solvedPapers,
            [dayId]: nextVal,
          },
        },
      };
    });
  };

  const handleUpdateIntensiveNote = (dayId: string, note: string) => {
    setState((prev) => {
      const current = prev.intensiveReview ?? createDefaultIntensiveReviewState();
      return {
        ...prev,
        lastUpdatedAt: new Date().toISOString(),
        intensiveReview: {
          ...current,
          notes: {
            ...current.notes,
            [dayId]: note,
          },
        },
      };
    });
  };

  const handleChangeIntensiveFilters = (
    roundFilter: 'all' | IntensiveRoundId,
    subjectFilter: 'all' | SixthSubjectId | 'buffer',
    modeFilter: 'all' | 'mock_exams' | 'remaining'
  ) => {
    setState((prev) => {
      const current = prev.intensiveReview ?? createDefaultIntensiveReviewState();
      return {
        ...prev,
        lastUpdatedAt: new Date().toISOString(),
        intensiveReview: {
          ...current,
          lastRoundFilter: roundFilter,
          lastSubjectFilter: subjectFilter,
          lastFilterMode: modeFilter,
        },
      };
    });
  };

  // Strict Study Lock Handlers
  const handleStartLock = (params: {
    subjectLabel: string;
    taskLabel: string;
    durationMinutes: number;
    dayId?: string;
    slotId?: string;
  }) => {
    setState((prev) => {
      const lock = prev.studyLock ?? createDefaultStudyLockState();
      return {
        ...prev,
        lastUpdatedAt: new Date().toISOString(),
        studyLock: startStudyLockSession(lock, params, Date.now()),
      };
    });
  };

  const handleQuickLock = () => {
    const ir = state.intensiveReview ?? createDefaultIntensiveReviewState();
    const nextDay =
      INTENSIVE_REVIEW_DAYS.find((d) => !ir.completedDays[d.id]) ??
      INTENSIVE_REVIEW_DAYS[0];
    const nextSlot = nextDay.slots.find(
      (s) => !(ir.completedSlots ?? {})[getSlotKey(nextDay.id, s.id)]
    );
    handleStartLock({
      subjectLabel: nextDay.subjectLabel,
      taskLabel: nextSlot ? nextSlot.label : nextDay.title,
      durationMinutes: 50,
      dayId: nextDay.id,
      slotId: nextSlot?.id,
    });
  };

  const handleUpdateLockSettings = (patch: {
    requireLockForCheck?: boolean;
    dailyTargetMinutes?: number;
    maxViolations?: number;
    soundAlarmEnabled?: boolean;
  }) => {
    setState((prev) => {
      const lock = prev.studyLock ?? createDefaultStudyLockState();
      return {
        ...prev,
        lastUpdatedAt: new Date().toISOString(),
        studyLock: {
          ...lock,
          ...patch,
        },
      };
    });
  };

  const handleToggleLockEmergencyPause = () => {
    setState((prev) => {
      const lock = prev.studyLock ?? createDefaultStudyLockState();
      const result = toggleEmergencyPause(lock, Date.now());
      if (!result.allowed) {
        showToast(result.reason ?? 'غير مسموح حالياً.', 'error');
        return prev;
      }
      return {
        ...prev,
        lastUpdatedAt: new Date().toISOString(),
        studyLock: result.nextState,
      };
    });
  };

  const handleConfirmLockComplete = () => {
    setState((prev) => {
      const lock = prev.studyLock ?? createDefaultStudyLockState();
      const { nextState, completedDayId, completedSlotId } = finalizeCompletedSession(
        lock,
        todayIso
      );
      let nextIr = prev.intensiveReview ?? createDefaultIntensiveReviewState();

      if (completedDayId && completedSlotId) {
        const key = getSlotKey(completedDayId, completedSlotId);
        const nextSlots = { ...(nextIr.completedSlots ?? {}), [key]: true };
        const tpl = INTENSIVE_REVIEW_DAYS.find((d) => d.id === completedDayId);
        const allDone = tpl
          ? tpl.slots.every((s) => Boolean(nextSlots[getSlotKey(completedDayId, s.id)]))
          : false;
        nextIr = {
          ...nextIr,
          completedSlots: nextSlots,
          completedDays: allDone
            ? { ...nextIr.completedDays, [completedDayId]: true }
            : nextIr.completedDays,
        };
      } else if (completedDayId) {
        nextIr = {
          ...nextIr,
          completedDays: { ...nextIr.completedDays, [completedDayId]: true },
        };
      }

      return {
        ...prev,
        lastUpdatedAt: new Date().toISOString(),
        studyLock: nextState,
        intensiveReview: nextIr,
      };
    });
    showToast('ممتاز! تم تسجيل جلسة الإلزام المكتملة وتحديث تقدمك.');
  };

  const handleAbortLockWithPenalty = () => {
    setState((prev) => {
      const lock = prev.studyLock ?? createDefaultStudyLockState();
      return {
        ...prev,
        lastUpdatedAt: new Date().toISOString(),
        studyLock: abortSessionWithPenalty(lock, todayIso),
      };
    });
    showToast('تم فك القفل مبكراً وتسجيل الجلسة كمنقطعة وتصفير السلسلة.', 'error');
  };

  const handleDismissBrokenLock = () => {
    setState((prev) => {
      const lock = prev.studyLock ?? createDefaultStudyLockState();
      return {
        ...prev,
        lastUpdatedAt: new Date().toISOString(),
        studyLock: { ...lock, activeSession: null },
      };
    });
  };

  const filteredCoreBlocks = useMemo(
    () => filterBlocks(schedule.blocks, filter),
    [schedule.blocks, filter]
  );

  const showReserveBlock =
    schedule.reserveBlock.days.length > 0 &&
    (filter === 'all' ||
      (filter === 'in_progress' && !schedule.reserveBlock.isCompleted) ||
      (filter === 'completed' && schedule.reserveBlock.isCompleted));

  const filterOptions: { id: BlockFilter; label: string; count: number }[] = [
    { id: 'all', label: 'الكل', count: schedule.blocks.length },
    {
      id: 'in_progress',
      label: 'قيد التنفيذ',
      count: schedule.blocks.filter((b) => !b.isCompleted).length,
    },
    {
      id: 'completed',
      label: 'المكتمل',
      count: schedule.blocks.filter((b) => b.isCompleted).length,
    },
    {
      id: 'exams',
      label: 'أيام الامتحانات',
      count: schedule.blocks.filter((b) => b.hasExam).length,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0B0F17] dark:text-slate-100">
      <TopBar
        theme={state.theme}
        activePhase={activePhase}
        onChangePhase={handleChangePhase}
        onToggleTheme={handleToggleTheme}
        onQuickLock={handleQuickLock}
      />

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Mobile Phase Switcher */}
        <div
          role="tablist"
          aria-label="مراحل الخطة الدراسية"
          className="grid grid-cols-4 gap-1 rounded-xl border border-slate-200 bg-white p-1 md:hidden dark:border-slate-800 dark:bg-[#121824]"
        >
          {(
            [
              { id: 'midyear', label: 'نصف السنة' },
              { id: 'post_midyear', label: 'بعد نصفها' },
              { id: 'intensive', label: 'المركزة' },
              { id: 'vault', label: 'السبورات' },
            ] as const
          ).map((item) => {
            const isActive = activePhase === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleChangePhase(item.id)}
                className={`min-h-[38px] rounded-lg px-1.5 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap ${
                  isActive
                    ? item.id === 'post_midyear'
                      ? 'bg-violet-600 text-white'
                      : item.id === 'intensive'
                        ? 'bg-amber-500 text-slate-950'
                        : item.id === 'vault'
                          ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950'
                          : 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Toast feedback */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium ${
              toast.kind === 'error'
                ? 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200'
                : 'border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-500/40 dark:bg-sky-500/10 dark:text-sky-200'
            }`}
          >
            {toast.kind === 'error' ? (
              <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{toast.message}</span>
          </div>
        )}

        {activePhase === 'midyear' && (
          <>
            {/* 1. Dashboard Header & KPI Strip */}
            <DashboardHeader
              todayIso={todayIso}
              overallProgress={overallProgress}
              remainingReserveDays={schedule.remainingReserveDays}
              bufferDaysUsed={schedule.bufferDaysUsed}
              lastUpdatedAt={state.lastUpdatedAt}
            />

            {/* 2. Today's Focus Card */}
            <TodaysFocusCard
              todayIso={todayIso}
              selectedDayId={selectedDayId}
              onSelectDayId={handleSelectDayId}
              allDays={schedule.allDays}
              blocks={schedule.blocks}
              reserveBlock={schedule.reserveBlock}
              onToggleDay={handleToggleDay}
              onChangeCounter={handleChangeCounter}
              onUpdateNote={handleUpdateNote}
            />

            {/* 3. Blocks Map Section */}
            <section
              id="blocks-map"
              aria-labelledby="blocks-map-heading"
              className="scroll-mt-24 space-y-5"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2
                    id="blocks-map-heading"
                    className="font-display text-xl font-bold text-slate-900 dark:text-slate-50"
                  >
                    خريطة البلوكات المتصلة
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    تتبع إنجاز كل مادة يومياً مع عداد المحاضرات والملاحظات الشخصية
                  </p>
                </div>

                {/* Interactive Filter Segmented Tabs */}
                <div
                  role="tablist"
                  aria-label="تصفية البلوكات"
                  className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-[#121824]"
                >
                  {filterOptions.map((opt) => {
                    const isActive = filter === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => handleSetFilter(opt.id)}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                        }`}
                      >
                        <span>{opt.label}</span>
                        <span
                          className={`font-mono-num text-[11px] ${
                            isActive ? 'opacity-80' : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          ({opt.count})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {filteredCoreBlocks.length === 0 && !showReserveBlock ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-[#121824]">
                  <Filter className="h-8 w-8 text-slate-400" aria-hidden="true" />
                  <h3 className="mt-3 font-display text-base font-bold text-slate-900 dark:text-slate-100">
                    لا توجد بلوكات مطابقة لهذا الفلتر حالياً
                  </h3>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    أكمل جميع أيام أي بلوك ليظهر في قسم المكتمل، أو عد لعرض جميع البلوكات.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSetFilter('all')}
                    className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>عرض جميع البلوكات</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                  {filteredCoreBlocks.map((block) => (
                    <StudyBlockCard
                      key={block.id}
                      block={block}
                      todayIso={todayIso}
                      activeTimerBlockId={state.timer.linkedBlockId}
                      onToggleDay={handleToggleDay}
                      onChangeCounter={handleChangeCounter}
                      onUpdateNote={handleUpdateNote}
                      onFocusTimerOnBlock={handleFocusTimerOnBlock}
                    />
                  ))}

                  {showReserveBlock && (
                    <div className="lg:col-span-2">
                      <StudyBlockCard
                        block={schedule.reserveBlock}
                        todayIso={todayIso}
                        activeTimerBlockId={state.timer.linkedBlockId}
                        onToggleDay={handleToggleDay}
                        onChangeCounter={handleChangeCounter}
                        onUpdateNote={handleUpdateNote}
                        onFocusTimerOnBlock={handleFocusTimerOnBlock}
                      />
                    </div>
                  )}
                </div>
              )}
            </section>
          </>
        )}

        {activePhase === 'post_midyear' && (
          <PostMidYearBlock
            todayIso={todayIso}
            state={state.postMidYear ?? createDefaultPostMidYearState()}
            onSelectWeek={handleSelectPostMidYearWeek}
            onToggleDateItem={handleTogglePostMidYearDateItem}
            onToggleAllForDate={handleToggleAllForPostMidYearDate}
            onUpdateDateNote={handleUpdatePostMidYearDateNote}
            onUpdateMathTimes={handleUpdatePostMidYearMathTimes}
          />
        )}

        {activePhase === 'intensive' && (
          <IntensiveReviewView
            todayIso={todayIso}
            state={state.intensiveReview ?? createDefaultIntensiveReviewState()}
            lockState={state.studyLock ?? createDefaultStudyLockState()}
            onToggleDay={handleToggleIntensiveDay}
            onToggleSlot={handleToggleIntensiveSlot}
            onChangePapers={handleChangeIntensivePapers}
            onUpdateNote={handleUpdateIntensiveNote}
            onChangeFilters={handleChangeIntensiveFilters}
            onStartLock={handleStartLock}
            onUpdateLockSettings={handleUpdateLockSettings}
          />
        )}

        {activePhase === 'vault' && (
          <LectureVaultView onNotify={showToast} />
        )}

        {activePhase !== 'vault' && (
          <>
            {/* 5. Study Tools (Pomodoro + Safety Buffer + JSON Backup) */}
            <StudyToolsPanel
              timer={state.timer}
              blocks={schedule.blocks}
              remainingReserveDays={schedule.remainingReserveDays}
              bufferDaysUsed={schedule.bufferDaysUsed}
              onToggleTimerRun={handleToggleTimerRun}
              onResetTimer={handleResetTimer}
              onSkipTimerPhase={handleSkipTimerPhase}
              onSelectPreset={handleSelectPreset}
              onToggleSound={handleToggleSound}
              onChangeLinkedBlock={(blockId) =>
                setState((prev) => ({
                  ...prev,
                  timer: { ...prev.timer, linkedBlockId: blockId },
                }))
              }
              onUseReserveDay={handleUseReserveDay}
              onClearBacklog={handleClearBacklog}
              onResetScheduleOffsets={handleResetScheduleOffsets}
              onRequestFullReset={() => setConfirmResetOpen(true)}
              onExportJson={handleExportJson}
              onImportJson={handleImportJson}
            />

            {/* 5. Sixth Scientific Hub */}
            <SixthScientificHub
              todayIso={todayIso}
              activeTab={state.lastHubTab ?? 'curriculum'}
              onChangeTab={handleChangeHubTab}
              chapterMastery={state.chapterMastery ?? {}}
              onCycleChapterMastery={handleCycleChapterMastery}
              mistakes={state.mistakes ?? []}
              onAddMistake={handleAddMistake}
              onReviewMistake={handleReviewMistake}
              onDeleteMistake={handleDeleteMistake}
              gradeSimulator={state.gradeSimulator ?? createDefaultGradeSimulator()}
              onUpdateGradeSimulator={handleUpdateGradeSimulator}
            />
          </>
        )}
      </main>

      <footer className="mt-12 flex flex-col items-center gap-2 border-t border-slate-200 px-4 py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <div>
          خطة السادس العلمي الكاملة · نصف السنة (16/12 – 27/1) · ما بعد نصف السنة (8/2 – 1/4) · المراجعة المركزة للوزاري (1/4 – 13/6)
        </div>
        <PWAInstallButton variant="footer" />
      </footer>

      <OfflineIndicator />

      <CelebrationOverlay
        completedBlockTitle={celebratingBlockTitle}
        onClose={() => setCelebratingBlockTitle(null)}
      />

      <ConfirmModal
        open={confirmResetOpen}
        title="تأكيد إعادة ضبط الخطة بالكامل"
        description="سيؤدي هذا الإجراء إلى مسح جميع المربعات المحددة، عدادات المحاضرات، الملاحظات، وإحصائيات المؤقت، وإرجاع الخطة إلى نقطة البداية."
        confirmLabel="نعم، إعادة ضبط الكل"
        onConfirm={handleConfirmFullReset}
        onCancel={() => setConfirmResetOpen(false)}
      />

      {state.studyLock?.activeSession && (
        <StudyLockOverlay
          session={state.studyLock.activeSession}
          onToggleEmergencyPause={handleToggleLockEmergencyPause}
          onConfirmComplete={handleConfirmLockComplete}
          onAbortWithPenalty={handleAbortLockWithPenalty}
          onDismissBroken={handleDismissBrokenLock}
        />
      )}
    </div>
  );
}
