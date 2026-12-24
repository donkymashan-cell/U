import {
  ChevronDown,
  ChevronUp,
  Flame,
  Lock,
  ShieldCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useState } from 'react';
import type { StudyLockState } from '../types/study';
import {
  LOCK_DURATION_PRESETS,
  getDailyEnforcementStats,
} from '../utils/studyLock';

interface EnforcementPanelProps {
  todayIso: string;
  lockState: StudyLockState;
  suggestedSubject: string;
  suggestedTask: string;
  onStartLock: (params: {
    subjectLabel: string;
    taskLabel: string;
    durationMinutes: number;
  }) => void;
  onUpdateSettings: (patch: {
    requireLockForCheck?: boolean;
    dailyTargetMinutes?: number;
    maxViolations?: number;
    soundAlarmEnabled?: boolean;
  }) => void;
}

export function EnforcementPanel({
  todayIso,
  lockState,
  suggestedSubject,
  suggestedTask,
  onStartLock,
  onUpdateSettings,
}: EnforcementPanelProps) {
  const stats = getDailyEnforcementStats(lockState, todayIso);
  const [selectedMinutes, setSelectedMinutes] = useState<number>(60);
  const [customSubject, setCustomSubject] = useState('');
  const [customTask, setCustomTask] = useState('');
  const [showLog, setShowLog] = useState(false);

  const focusedHours = (stats.focusedMinutes / 60).toFixed(1);
  const targetHours = Math.round(stats.targetMinutes / 60);

  const handleLaunch = () => {
    onStartLock({
      subjectLabel: customSubject.trim() || suggestedSubject || 'مراجعة مركزة',
      taskLabel: customTask.trim() || suggestedTask || 'جلسة تركيز إلزامية',
      durationMinutes: selectedMinutes,
    });
  };

  return (
    <section
      aria-labelledby="enforcement-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121824]"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-amber-500" aria-hidden="true" />
            <h2
              id="enforcement-heading"
              className="font-display text-lg font-extrabold text-slate-900 dark:text-slate-50"
            >
              نظام الإلزام الدراسي (قفل التركيز)
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            يغلق الواجهة بشاشة دراسة كاملة، يرصد مغادرة التبويب مع إنذار صوتي، ولا يسمح بإنهاء الجلسة قبل الوقت إلا بعد تعهد كتابي وكسر سلسلة الالتزام.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onUpdateSettings({ soundAlarmEnabled: !lockState.soundAlarmEnabled })
          }
          className="inline-flex min-h-[36px] items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          {lockState.soundAlarmEnabled ? (
            <>
              <Volume2 className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
              <span>إنذار المخالفات مفعل</span>
            </>
          ) : (
            <>
              <VolumeX className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>الإنذار مكتوم</span>
            </>
          )}
        </button>
      </div>

      {/* Discipline Metrics Row */}
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            تركيز اليوم / الهدف
          </div>
          <div className="mt-1 flex items-baseline gap-1.5 text-lg font-extrabold text-slate-900 dark:text-slate-50">
            <span dir="ltr" className="font-mono-num">
              {focusedHours} / {targetHours}
            </span>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              ساعة
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className={`h-full rounded-full transition-[width] duration-300 ${
                stats.goalReached ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
              style={{ width: `${stats.percent}%` }}
            />
          </div>
        </div>

        <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <Flame className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
            <span>سلسلة الالتزام</span>
          </div>
          <div
            data-testid="enforcement-streak"
            className="tabular-nums mt-1 text-lg font-extrabold text-amber-600 dark:text-amber-400"
          >
            {stats.streakDays} {stats.streakDays === 1 ? 'يوم' : 'أيام'}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            مكتملة اليوم: {stats.completedToday}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            مخالفات مغادرة التبويب
          </div>
          <div
            className={`font-mono-num mt-1 text-lg font-extrabold ${
              stats.violationsToday > 0
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {stats.violationsToday}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            الحد الأقصى للجلسة: {lockState.maxViolations}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            الجلسات المنقطعة اليوم
          </div>
          <div
            className={`font-mono-num mt-1 text-lg font-extrabold ${
              stats.brokenToday > 0
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {stats.brokenToday}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            تُصفّر السلسلة عند الكسر
          </div>
        </div>
      </div>

      {/* Launch Strict Session Controls */}
      <div className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            المادة
            <input
              type="text"
              value={customSubject}
              onChange={(e) => setCustomSubject(e.target.value)}
              placeholder={suggestedSubject}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </label>
        </div>

        <div className="lg:col-span-5">
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            المهمة الحالية (تظهر داخل شاشة القفل)
            <input
              type="text"
              value={customTask}
              onChange={(e) => setCustomTask(e.target.value)}
              placeholder={suggestedTask}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </label>
        </div>

        <div className="flex flex-col justify-end lg:col-span-4">
          <button
            type="button"
            data-testid="launch-lock-btn"
            onClick={handleLaunch}
            className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-extrabold text-white transition-colors hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>ابدأ جلسة إلزام ({selectedMinutes} دقيقة)</span>
          </button>
        </div>
      </div>

      {/* Duration Presets + Enforcement Policy Toggles */}
      <div className="mt-3 flex flex-col gap-3 border-t border-slate-100 pt-3 lg:flex-row lg:items-center lg:justify-between dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            مدة القفل:
          </span>
          {LOCK_DURATION_PRESETS.map((preset) => {
            const active = selectedMinutes === preset.minutes;
            return (
              <button
                key={preset.minutes}
                type="button"
                onClick={() => setSelectedMinutes(preset.minutes)}
                className={`min-h-[32px] rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={lockState.requireLockForCheck}
              onChange={(e) =>
                onUpdateSettings({ requireLockForCheck: e.target.checked })
              }
              className="h-4 w-4 rounded accent-amber-500"
            />
            <span>قفل المربعات بدون جلسة إلزام</span>
          </label>

          <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <span>الهدف اليومي:</span>
            <select
              value={targetHours}
              onChange={(e) =>
                onUpdateSettings({ dailyTargetMinutes: Number(e.target.value) * 60 })
              }
              className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {[4, 6, 8, 9, 10, 11, 12].map((h) => (
                <option key={h} value={h}>
                  {h} ساعات
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <span>حد المخالفات:</span>
            <select
              value={lockState.maxViolations}
              onChange={(e) =>
                onUpdateSettings({ maxViolations: Number(e.target.value) })
              }
              className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value={1}>1 (صارم جداً)</option>
              <option value={2}>2</option>
              <option value={3}>3</option>
              <option value={5}>5</option>
            </select>
          </label>
        </div>
      </div>

      {/* Collapsible Accountability Log */}
      {lockState.logs.length > 0 && (
        <div className="mt-3 border-t border-slate-100 pt-3 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setShowLog((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
          >
            {showLog ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>سجل الالتزام والمخالفات ({lockState.logs.length})</span>
          </button>

          {showLog && (
            <ul className="mt-2.5 divide-y divide-slate-100 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
              {lockState.logs.slice(0, 10).map((log) => (
                <li
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      {log.subjectLabel}
                    </span>
                    <span className="mx-1.5 text-slate-400">·</span>
                    <span className="text-slate-600 dark:text-slate-300">{log.taskLabel}</span>
                    {log.reason && (
                      <span className="mr-2 text-[11px] text-rose-500">({log.reason})</span>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-3 tabular-nums text-[11px]">
                    <span className="text-slate-500 dark:text-slate-400">
                      {log.durationMinutes} د · مخالفات {log.violations}
                    </span>
                    <span
                      className={`font-bold ${
                        log.status === 'completed'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {log.status === 'completed' ? 'مكتملة' : 'منقطعة'}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
