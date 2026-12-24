import {
  BookOpenCheck,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  FileCheck2,
  Lock,
  Minus,
  Plus,
  StickyNote,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  DAILY_TIME_BLOCKS,
  INTENSIVE_DAILY_GUIDELINES,
  INTENSIVE_ROUNDS,
  MINISTERIAL_EXAMS_REF_2026,
  MINISTERIAL_TARGET_ISO_DATETIME,
} from '../data/intensiveReview';
import { STUDENT_COLLEGE_GOAL } from '../data/sixthScientific';
import type {
  IntensiveReviewState,
  IntensiveRoundId,
  SixthSubjectId,
  StudyLockState,
  StudySlotPeriod,
} from '../types/study';
import {
  buildEffectiveIntensiveDays,
  filterIntensiveDays,
  getIntensiveProgress,
} from '../utils/intensiveReview';
import { getCountdownToTarget } from '../utils/studyPlan';
import { SUBJECT_COLORS } from '../utils/themeTokens';
import { EnforcementPanel } from './EnforcementPanel';
import { StrictGateModal, type StrictGateTarget } from './StrictGateModal';

interface IntensiveReviewViewProps {
  todayIso: string;
  state: IntensiveReviewState;
  lockState: StudyLockState;
  onToggleDay: (dayId: string) => void;
  onToggleSlot: (dayId: string, slotId: string) => void;
  onChangePapers: (dayId: string, delta: number) => void;
  onUpdateNote: (dayId: string, note: string) => void;
  onChangeFilters: (
    roundFilter: 'all' | IntensiveRoundId,
    subjectFilter: 'all' | SixthSubjectId | 'buffer',
    modeFilter: 'all' | 'mock_exams' | 'remaining'
  ) => void;
  onStartLock: (params: {
    subjectLabel: string;
    taskLabel: string;
    durationMinutes: number;
    dayId?: string;
    slotId?: string;
  }) => void;
  onUpdateLockSettings: (patch: {
    requireLockForCheck?: boolean;
    dailyTargetMinutes?: number;
    maxViolations?: number;
    soundAlarmEnabled?: boolean;
  }) => void;
}

const SUBJECT_FILTER_OPTIONS: { id: 'all' | SixthSubjectId | 'buffer'; label: string }[] = [
  { id: 'all', label: 'جميع المواد' },
  { id: 'math', label: 'الرياضيات (13 يوم)' },
  { id: 'chemistry', label: 'الكيمياء (12 يوم)' },
  { id: 'physics', label: 'الفيزياء (12 يوم)' },
  { id: 'biology', label: 'الأحياء (10 أيام)' },
  { id: 'arabic', label: 'العربي (10 أيام)' },
  { id: 'english', label: 'الإنكليزي (6 أيام)' },
  { id: 'islamic', label: 'الإسلامية (6 أيام)' },
  { id: 'buffer', label: 'الاستراحة والتصفية (4 أيام)' },
];

const PERIOD_LABELS: Record<StudySlotPeriod, string> = {
  fajr: 'الفجر والصباح',
  morning: 'الضحى والظهر',
  afternoon: 'العصر',
  evening: 'المساء',
};

const SLOT_KIND_LABELS: Record<string, string> = {
  memorize: 'حفظ وتثبيت',
  practice: 'حل بالورقة والقلم',
  ministerial: 'وزاريات',
  exam: 'امتحان تجريبي',
  review: 'مراجعة وتصفية',
};

export function IntensiveReviewView({
  todayIso,
  state,
  lockState,
  onToggleDay,
  onToggleSlot,
  onChangePapers,
  onUpdateNote,
  onChangeFilters,
  onStartLock,
  onUpdateLockSettings,
}: IntensiveReviewViewProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [gateTarget, setGateTarget] = useState<StrictGateTarget | null>(null);
  const roundFilter = state.lastRoundFilter ?? 'all';
  const subjectFilter = state.lastSubjectFilter ?? 'all';
  const modeFilter = state.lastFilterMode ?? 'all';

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const countdown = useMemo(
    () => getCountdownToTarget(nowMs, MINISTERIAL_TARGET_ISO_DATETIME),
    [nowMs]
  );

  const allDays = useMemo(() => buildEffectiveIntensiveDays(state), [state]);
  const progress = useMemo(() => getIntensiveProgress(allDays), [allDays]);
  const visibleDays = useMemo(
    () => filterIntensiveDays(allDays, roundFilter, subjectFilter, modeFilter),
    [allDays, roundFilter, subjectFilter, modeFilter]
  );

  // Pick next uncompleted day/slot to pre-populate the strict lock launcher & expand by default
  const nextActiveDay = useMemo(
    () => allDays.find((d) => !d.completed) ?? allDays[0],
    [allDays]
  );
  const nextActiveSlot = useMemo(
    () => nextActiveDay?.slots.find((s) => !s.completed) ?? nextActiveDay?.slots[0],
    [nextActiveDay]
  );

  const [expandedDayIds, setExpandedDayIds] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    const firstOpen = allDays.find((d) => !d.completed) ?? allDays[0];
    if (firstOpen) initial[firstOpen.id] = true;
    return initial;
  });

  const toggleExpandDay = (dayId: string) => {
    setExpandedDayIds((prev) => ({ ...prev, [dayId]: !prev[dayId] }));
  };

  const requestSlotCheck = (day: (typeof allDays)[number], slot: (typeof allDays)[number]['slots'][number]) => {
    // Always allow unchecking freely or when strict lock gate is off
    if (slot.completed || !lockState.requireLockForCheck) {
      onToggleSlot(day.id, slot.id);
      return;
    }
    setGateTarget({
      subjectLabel: day.subjectLabel,
      taskLabel: `${day.shortDateAr} · ${PERIOD_LABELS[slot.period]}: ${slot.label}`,
      durationMinutes: Math.min(180, slot.durationMinutes),
      dayId: day.id,
      slotId: slot.id,
    });
  };

  const requestDayCheck = (day: (typeof allDays)[number]) => {
    if (day.completed || !lockState.requireLockForCheck) {
      onToggleDay(day.id);
      return;
    }
    setGateTarget({
      subjectLabel: day.subjectLabel,
      taskLabel: `${day.shortDateAr} · ${day.title}`,
      durationMinutes: day.isMockExam ? 180 : 60,
      dayId: day.id,
    });
  };

  return (
    <section
      id="intensive-review"
      aria-labelledby="intensive-heading"
      className="scroll-mt-24 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1
            id="intensive-heading"
            className="font-display text-2xl font-extrabold text-slate-900 dark:text-slate-50"
          >
            المراجعة المركزة الاحترافية للوزاري
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            73 يوماً بنظام أوائل العراق (1/4 – 12/6/2027) · 4 جلسات يومية محددة بالوقت ·{' '}
            {progress.mockExamsTotal} امتحاناً تجريبياً · مرجع بداية دفعة 2026: 13 حزيران
          </p>
        </div>
        <div className="flex flex-col items-start gap-1 sm:items-end">
          <div className="tabular-nums text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            الهدف: {STUDENT_COLLEGE_GOAL.shortLabel} ({STUDENT_COLLEGE_GOAL.targetAverage}%)
          </div>
          <div className="tabular-nums text-xs font-semibold text-slate-500 dark:text-slate-400">
            إجمالي الخطة: {progress.totalStudyHours} ساعة مركزة · {progress.totalSlotsTotal} جلسة
          </div>
        </div>
      </div>

      {/* 1. Strict Study Enforcement Command Panel */}
      <EnforcementPanel
        todayIso={todayIso}
        lockState={lockState}
        suggestedSubject={nextActiveDay?.subjectLabel ?? 'الرياضيات'}
        suggestedTask={
          nextActiveSlot
            ? `${PERIOD_LABELS[nextActiveSlot.period]}: ${nextActiveSlot.label}`
            : nextActiveDay?.title ?? 'مراجعة مركزة'
        }
        onStartLock={onStartLock}
        onUpdateSettings={onUpdateLockSettings}
      />

      {/* 2. Top KPI Strip: Countdown + Overall Progress + Mock Exams & Papers */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121824]">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Clock className="h-4 w-4 text-amber-500" aria-hidden="true" />
            <span>العد التنازلي للموعد المرجعي (13/6)</span>
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2 text-center">
            {[
              { value: String(countdown.days), label: 'يوم' },
              { value: String(countdown.hours).padStart(2, '0'), label: 'ساعة' },
              { value: String(countdown.minutes).padStart(2, '0'), label: 'دقيقة' },
              { value: String(countdown.seconds).padStart(2, '0'), label: 'ثانية' },
            ].map((box) => (
              <div
                key={box.label}
                className="rounded-lg bg-slate-100 py-2 dark:bg-slate-800/80"
              >
                <div className="font-mono-num text-xl font-extrabold text-slate-900 dark:text-slate-50">
                  {box.value}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {box.label}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
            أول امتحان: التربية الإسلامية · 7:00 صباحاً
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121824]">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            التقدم الفعلي (الأيام والجلسات اليومية)
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span
              data-testid="intensive-percent"
              className="font-mono-num text-3xl font-extrabold text-slate-900 dark:text-slate-50"
            >
              {progress.percent}%
            </span>
            <span
              data-testid="intensive-days-count"
              className="tabular-nums text-xs font-semibold text-amber-600 dark:text-amber-400"
            >
              {progress.completedDays} / {progress.totalDays} يوم
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-amber-500 transition-[width] duration-300 dark:bg-amber-400"
              style={{ width: `${progress.percent}%` }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between tabular-nums text-xs text-slate-500 dark:text-slate-400">
            <span>
              الجلسات: {progress.completedSlotsTotal} / {progress.totalSlotsTotal}
            </span>
            <span>المتبقي: {progress.remainingDays} يوماً</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 md:col-span-2 lg:col-span-1 dark:border-slate-800 dark:bg-[#121824]">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <FileCheck2 className="h-4 w-4 text-emerald-500" aria-hidden="true" />
            <span>الامتحانات التجريبية والوزاريات</span>
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono-num text-3xl font-extrabold text-slate-900 dark:text-slate-50">
              {progress.solvedPapersTotal}
            </span>
            <span className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
              من {progress.targetPapersTotal} نسخة وزارية مستهدفة
            </span>
          </div>
          <div className="mt-2.5 tabular-nums text-xs text-slate-500 dark:text-slate-400">
            امتحانات شاملة (3 ساعات): {progress.mockExamsCompleted} / {progress.mockExamsTotal}
          </div>
        </div>
      </div>

      {/* 3. Three Rounds Selector Cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {INTENSIVE_ROUNDS.map((round) => {
          const rStats = progress.byRound[round.id];
          const isSelected = roundFilter === round.id;
          return (
            <button
              key={round.id}
              type="button"
              onClick={() =>
                onChangeFilters(isSelected ? 'all' : round.id, subjectFilter, modeFilter)
              }
              className={`flex flex-col items-start rounded-xl border p-4 text-right transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                isSelected
                  ? 'border-amber-500 bg-amber-50/70 dark:border-amber-400 dark:bg-amber-500/10'
                  : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#121824] dark:hover:border-slate-700'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                  {round.title}
                </span>
                <span className="font-mono-num text-xs font-bold text-amber-600 dark:text-amber-400">
                  {rStats.percent}%
                </span>
              </div>
              <div className="mt-1 tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                <span dir="ltr" className="inline-block">{round.dateRange}</span> · {rStats.completed} / {rStats.total} يوم
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {round.subtitle}
              </p>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-amber-500 transition-[width] duration-300 dark:bg-amber-400"
                  style={{ width: `${rStats.percent}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* 4. Daily Time-Block Architecture + Ministerial Reference */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121824]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
              هيكل اليوم الدراسي القياسي (4 جلسات ثابتة)
            </h3>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              10–11 ساعة صافية يومياً
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {DAILY_TIME_BLOCKS.map((blk) => (
              <div
                key={blk.period}
                className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-900/50"
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {blk.title}
                  </span>
                  <span className="tabular-nums font-semibold text-amber-600 dark:text-amber-400">
                    {blk.timeRange}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                  {blk.focus}
                </p>
              </div>
            ))}
          </div>
          <ul className="mt-3 space-y-1 border-t border-slate-100 pt-2.5 text-[11px] leading-relaxed text-slate-500 dark:border-slate-800 dark:text-slate-400">
            {INTENSIVE_DAILY_GUIDELINES.map((tip) => (
              <li key={tip}>• {tip}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121824]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
              <CalendarDays className="h-4 w-4 text-amber-500" aria-hidden="true" />
              <span>مرجع جدول الوزاري (دفعة 2026 قبل التأجيل)</span>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              الامتحان الساعة 7:00 ص
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {MINISTERIAL_EXAMS_REF_2026.map((exam) => (
              <div
                key={exam.dateLabel}
                className="rounded-lg border border-slate-200/80 bg-slate-50/70 px-3 py-2 dark:border-slate-800 dark:bg-slate-900/50"
              >
                <div className="flex items-center justify-between gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{exam.weekdayAr}</span>
                  <span className="font-mono-num font-bold text-amber-600 dark:text-amber-400">
                    {exam.dateLabel}
                  </span>
                </div>
                <div className="mt-1 text-xs font-bold text-slate-900 dark:text-slate-100">
                  {exam.subject}
                </div>
                {exam.note && (
                  <div className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                    {exam.note}
                  </div>
                )}
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            تم تصميم الجولة الثانية بترتيب عكسي تماماً (الفيزياء ← الكيمياء ← الرياضيات ← الأحياء ← الإنكليزي ← العربي) حتى تختم بالمواد الأقرب ليوم الامتحان الأول وتدخل القاعة بأعلى جاهزية.
          </p>
        </div>
      </div>

      {/* 5. Filters Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between dark:border-slate-800 dark:bg-[#121824]">
        <div
          role="tablist"
          aria-label="تصفية حسب الجولة"
          className="flex flex-wrap items-center gap-1.5"
        >
          {(
            [
              { id: 'all', label: 'الكل (73)' },
              { id: 'round1', label: 'الأولى (49)' },
              { id: 'round2', label: 'الثانية (19)' },
              { id: 'final', label: 'الختام (5)' },
            ] as const
          ).map((opt) => {
            const active = roundFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeFilters(opt.id, subjectFilter, modeFilter)}
                className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {opt.label}
              </button>
            );
          })}

          <span aria-hidden="true" className="mx-1 text-slate-300 dark:text-slate-700">
            |
          </span>

          {(
            [
              { id: 'all', label: 'كل الحالات' },
              { id: 'remaining', label: 'غير المكتمل' },
              { id: 'mock_exams', label: `الامتحانات الشاملة (${progress.mockExamsTotal})` },
            ] as const
          ).map((m) => {
            const active = modeFilter === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onChangeFilters(roundFilter, subjectFilter, m.id)}
                className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-slate-800 text-white dark:bg-slate-700 dark:text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800/50 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <span className="shrink-0">المادة:</span>
          <select
            value={subjectFilter}
            onChange={(e) =>
              onChangeFilters(
                roundFilter,
                e.target.value as 'all' | SixthSubjectId | 'buffer',
                modeFilter
              )
            }
            className="min-h-[36px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {SUBJECT_FILTER_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* 6. Daily Plan List with Expandable Time-Blocked Sessions */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#121824]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span>عرض {visibleDays.length} يوماً دراسياً</span>
          <span>
            {lockState.requireLockForCheck
              ? 'وضع الإلزام مفعل — لا تُسجّل المهمة إلا بعد جلسة تركيز أو إقرار ورقي'
              : 'انقر على أي يوم لعرض الجلسات الأربع المحددة بالوقت'}
          </span>
        </div>

        {visibleDays.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            لا توجد أيام مطابقة للفلتر المحدد.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {visibleDays.map((day) => {
              const colorStyle = SUBJECT_COLORS[day.color];
              const isToday = day.date === todayIso;
              const isExpanded = Boolean(expandedDayIds[day.id]);
              const checkId = `ir-check-${day.id}`;
              const noteId = `ir-note-${day.id}`;

              return (
                <li
                  key={day.id}
                  data-testid={`ir-day-${day.id}`}
                  className={`p-4 transition-colors sm:px-5 ${
                    day.completed
                      ? 'bg-emerald-50/35 dark:bg-emerald-950/15'
                      : day.isMockExam
                        ? 'bg-rose-50/25 dark:bg-rose-950/10'
                        : isToday
                          ? 'bg-amber-50/35 dark:bg-amber-950/15'
                          : ''
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex items-start gap-3">
                        <label
                          htmlFor={checkId}
                          className="mt-0.5 inline-flex cursor-pointer items-center"
                        >
                          <input
                            id={checkId}
                            type="checkbox"
                            checked={day.completed}
                            onChange={() => requestDayCheck(day)}
                            aria-label={`إنجاز ${day.shortDateAr}: ${day.title}`}
                            className="sr-only"
                          />
                          <span
                            aria-hidden="true"
                            className={`inline-flex h-5 w-5 items-center justify-center rounded border transition-colors ${
                              day.completed
                                ? 'border-emerald-500 bg-emerald-500 text-white'
                                : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800/80'
                            }`}
                          >
                            {day.completed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                          </span>
                        </label>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span
                              dir="ltr"
                              className="font-mono-num font-bold text-slate-800 dark:text-slate-200"
                            >
                              {day.shortDateAr}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{day.weekdayAr}</span>
                            <span aria-hidden="true">·</span>
                            <span className={`font-bold ${colorStyle.accentText}`}>
                              {day.subjectLabel}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{day.targetHours} ساعات</span>
                            {day.isMockExam && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-bold text-rose-600 dark:text-rose-400">
                                  امتحان وزاري شامل (3 س)
                                </span>
                              </>
                            )}
                            {isToday && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-bold text-amber-600 dark:text-amber-400">
                                  اليوم
                                </span>
                              </>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleExpandDay(day.id)}
                            aria-expanded={isExpanded}
                            className={`mt-1 block text-right text-sm font-bold transition-colors hover:text-amber-600 dark:hover:text-amber-400 ${
                              day.completed
                                ? 'text-slate-500 line-through dark:text-slate-400'
                                : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {day.title}
                          </button>
                          <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                            {day.details}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2 self-start sm:self-center">
                        {day.targetPapers && day.targetPapers > 0 && (
                          <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 dark:border-slate-700 dark:bg-slate-800/60">
                            <BookOpenCheck
                              className="h-3.5 w-3.5 text-slate-500"
                              aria-hidden="true"
                            />
                            <button
                              type="button"
                              onClick={() => onChangePapers(day.id, -1)}
                              disabled={day.solvedPapers <= 0}
                              aria-label={`إنقاص النسخ الوزارية ليوم ${day.shortDateAr}`}
                              className="inline-flex h-6 w-6 items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                              <Minus className="h-3 w-3" aria-hidden="true" />
                            </button>
                            <span
                              dir="ltr"
                              className="font-mono-num min-w-[30px] text-center text-xs font-bold text-slate-900 dark:text-slate-100"
                            >
                              {day.solvedPapers}/{day.targetPapers}
                            </span>
                            <button
                              type="button"
                              onClick={() => onChangePapers(day.id, 1)}
                              disabled={day.solvedPapers >= day.targetPapers}
                              aria-label={`زيادة النسخ الوزارية ليوم ${day.shortDateAr}`}
                              className="inline-flex h-6 w-6 items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                              <Plus className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => toggleExpandDay(day.id)}
                          aria-expanded={isExpanded}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                        >
                          <span dir="ltr" className="font-mono-num">
                            {day.completedSlotsCount}/{day.totalSlotsCount}
                          </span>
                          <span>جلسات</span>
                          {isExpanded ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Expanded Time-Blocked Daily Sessions */}
                    {isExpanded && (
                      <div className="space-y-2 pr-0 sm:pr-8">
                        <div className="divide-y divide-slate-200/70 overflow-hidden rounded-lg border border-slate-200 bg-slate-50/60 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/45">
                          {day.slots.map((slot) => {
                            const slotCheckId = `ir-slot-${day.id}-${slot.id}`;
                            return (
                              <div
                                key={slot.id}
                                className="flex flex-col gap-2 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                              >
                                <div className="flex items-start gap-2.5">
                                  <label
                                    htmlFor={slotCheckId}
                                    className="mt-0.5 inline-flex cursor-pointer items-center"
                                  >
                                    <input
                                      id={slotCheckId}
                                      type="checkbox"
                                      checked={slot.completed}
                                      onChange={() => requestSlotCheck(day, slot)}
                                      aria-label={`${day.shortDateAr} - ${PERIOD_LABELS[slot.period]}: ${slot.label}`}
                                      className="sr-only"
                                    />
                                    <span
                                      aria-hidden="true"
                                      className={`inline-flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                                        slot.completed
                                          ? 'border-emerald-500 bg-emerald-500 text-white'
                                          : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800'
                                      }`}
                                    >
                                      {slot.completed && <Check className="h-3 w-3 stroke-[3]" />}
                                    </span>
                                  </label>

                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                                      <span className="font-bold text-slate-800 dark:text-slate-200">
                                        {PERIOD_LABELS[slot.period]}
                                      </span>
                                      <span aria-hidden="true">·</span>
                                      <span className="tabular-nums">{slot.timeRange}</span>
                                      <span aria-hidden="true">·</span>
                                      <span>{SLOT_KIND_LABELS[slot.kind] ?? 'مراجعة'}</span>
                                    </div>
                                    <div
                                      className={`mt-0.5 text-xs ${
                                        slot.completed
                                          ? 'text-slate-400 line-through dark:text-slate-500'
                                          : 'text-slate-800 dark:text-slate-100'
                                      }`}
                                    >
                                      {slot.label}
                                    </div>
                                  </div>
                                </div>

                                {!slot.completed && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onStartLock({
                                        subjectLabel: day.subjectLabel,
                                        taskLabel: `${PERIOD_LABELS[slot.period]}: ${slot.label}`,
                                        durationMinutes: Math.min(180, slot.durationMinutes),
                                        dayId: day.id,
                                        slotId: slot.id,
                                      })
                                    }
                                    className="inline-flex min-h-[32px] shrink-0 items-center gap-1 self-end rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white transition-colors hover:bg-slate-800 sm:self-center dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25 whitespace-nowrap"
                                  >
                                    <Lock className="h-3 w-3" aria-hidden="true" />
                                    <span>اقفل وابدأ ({Math.min(180, slot.durationMinutes)} د)</span>
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <StickyNote
                            className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500"
                            aria-hidden="true"
                          />
                          <label htmlFor={noteId} className="sr-only">
                            ملاحظة ليوم {day.shortDateAr}
                          </label>
                          <input
                            id={noteId}
                            type="text"
                            value={day.note}
                            onChange={(e) => onUpdateNote(day.id, e.target.value)}
                            placeholder="أين توقفت أو فكرة وزارية تحتاج مراجعة..."
                            className="w-full rounded-md border border-transparent bg-slate-100/80 px-2.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-300 focus:bg-white focus:outline-none dark:bg-slate-800/45 dark:text-slate-200 dark:placeholder:text-slate-500 dark:focus:border-slate-600 dark:focus:bg-slate-900"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Strict Check Gate Modal */}
      <StrictGateModal
        target={gateTarget}
        onClose={() => setGateTarget(null)}
        onStartLockForTarget={(target) => {
          setGateTarget(null);
          onStartLock(target);
        }}
        onOverrideCheck={(target) => {
          setGateTarget(null);
          if (target.slotId) {
            onToggleSlot(target.dayId, target.slotId);
          } else {
            onToggleDay(target.dayId);
          }
        }}
      />
    </section>
  );
}
