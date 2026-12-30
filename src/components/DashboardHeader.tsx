import { AlertTriangle, CalendarCheck2, GraduationCap, ShieldCheck, Timer } from 'lucide-react';
import { useEffect, useState } from 'react';
import { STUDENT_COLLEGE_GOAL } from '../data/sixthScientific';
import type { SchoolExam } from '../types/study';
import {
  ORIGINAL_RESERVE_DAYS,
  SCHOOL_EXAMS,
  formatShortDateAr,
  getCountdownToTarget,
  getNearestUpcomingExam,
  getWeekdayAr,
} from '../utils/studyPlan';

interface DashboardHeaderProps {
  todayIso: string;
  overallProgress: {
    completedDays: number;
    totalDays: number;
    remainingDays: number;
    percent: number;
    completedBlocks: number;
    totalBlocks: number;
  };
  remainingReserveDays: number;
  bufferDaysUsed: number;
  lastUpdatedAt?: string;
}

export function DashboardHeader({
  todayIso,
  overallProgress,
  remainingReserveDays,
  bufferDaysUsed,
  lastUpdatedAt,
}: DashboardHeaderProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const countdown = getCountdownToTarget(nowMs);
  const nearestExam = getNearestUpcomingExam(todayIso);

  const formatExamWait = (days: number): string => {
    if (days === 0) return 'اليوم';
    if (days === 1) return 'غداً';
    if (days === 2) return 'بعد يومين';
    return `بعد ${days} أيام`;
  };

  return (
    <section id="top" className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl text-balance">
            متتبع الخطة الدراسية بنظام البلوكات المتصلة
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            من 16 ديسمبر 2026 حتى انطلاق امتحانات نصف السنة في 27 يناير 2027
          </p>
          <p className="mt-1.5 inline-flex flex-wrap items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
            <GraduationCap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              الهدف: {STUDENT_COLLEGE_GOAL.college} ({STUDENT_COLLEGE_GOAL.studyType}) — معدل{' '}
              {STUDENT_COLLEGE_GOAL.targetAverage}% ({STUDENT_COLLEGE_GOAL.minTotal} / 700)
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>تاريخ اليوم:</span>
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            {getWeekdayAr(todayIso)} {formatShortDateAr(todayIso)}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {lastUpdatedAt
              ? `آخر حفظ: ${new Intl.DateTimeFormat('ar', {
                  hour: '2-digit',
                  minute: '2-digit',
                }).format(new Date(lastUpdatedAt))}`
              : 'الحفظ التلقائي مفعل'}
          </span>
        </div>
      </div>

      {/* 4-column KPI overview strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* 1. Live Countdown */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121824]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              العد التنازلي لامتحانات نصف السنة
            </span>
            <Timer className="h-4 w-4 text-sky-500 shrink-0" aria-hidden="true" />
          </div>
          {countdown.isReached ? (
            <p className="mt-3 font-display text-xl font-bold text-emerald-600 dark:text-emerald-400">
              بدأت امتحانات نصف السنة — بالتوفيق!
            </p>
          ) : (
            <div className="mt-3 grid grid-cols-4 gap-2 text-center" dir="ltr">
              <div className="rounded-lg bg-slate-100 py-2 dark:bg-slate-800/70">
                <div className="font-mono-num text-xl font-bold text-slate-900 dark:text-slate-50">
                  {String(countdown.days).padStart(2, '0')}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">يوم</div>
              </div>
              <div className="rounded-lg bg-slate-100 py-2 dark:bg-slate-800/70">
                <div className="font-mono-num text-xl font-bold text-slate-900 dark:text-slate-50">
                  {String(countdown.hours).padStart(2, '0')}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">ساعة</div>
              </div>
              <div className="rounded-lg bg-slate-100 py-2 dark:bg-slate-800/70">
                <div className="font-mono-num text-xl font-bold text-slate-900 dark:text-slate-50">
                  {String(countdown.minutes).padStart(2, '0')}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">دقيقة</div>
              </div>
              <div className="rounded-lg bg-slate-100 py-2 dark:bg-slate-800/70">
                <div className="font-mono-num text-xl font-bold text-sky-600 dark:text-sky-400">
                  {String(countdown.seconds).padStart(2, '0')}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">ثانية</div>
              </div>
            </div>
          )}
          <div className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            الهدف النهائي: الأربعاء 27/1/2027
          </div>
        </div>

        {/* 2. Overall Progress */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121824]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              التقدم العام في الخطة
            </span>
            <CalendarCheck2 className="h-4 w-4 text-emerald-500 shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span
              data-testid="overall-progress-percent"
              className="font-mono-num text-3xl font-bold text-slate-900 dark:text-slate-50"
            >
              {overallProgress.percent}%
            </span>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums">
              {overallProgress.completedBlocks} / {overallProgress.totalBlocks} بلوكات
            </span>
          </div>
          <div
            className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
            role="progressbar"
            aria-valuenow={overallProgress.percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="نسبة إنجاز الخطة الدراسية"
          >
            <div
              className="h-full rounded-full bg-emerald-500 transition-[width] duration-300 dark:bg-emerald-400"
              style={{ width: `${overallProgress.percent}%` }}
            />
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>المُنجز: {overallProgress.completedDays} يوم</span>
            <span aria-hidden="true">·</span>
            <span>المتبقي: {overallProgress.remainingDays} يوم</span>
          </div>
        </div>

        {/* 3. Nearest Upcoming School Exam */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121824]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              أقرب امتحان مدرسي قادم
            </span>
            <AlertTriangle
              className={`h-4 w-4 shrink-0 ${
                nearestExam && nearestExam.daysRemaining <= 2
                  ? 'text-rose-500'
                  : 'text-amber-500'
              }`}
              aria-hidden="true"
            />
          </div>
          {nearestExam ? (
            <>
              <div className="mt-3">
                <div className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                  {nearestExam.exam.subject}
                </div>
                <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                  {nearestExam.exam.title}
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="font-semibold text-amber-600 dark:text-amber-400">
                  {formatExamWait(nearestExam.daysRemaining)}
                </span>
                <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                  {getWeekdayAr(nearestExam.exam.date)} {formatShortDateAr(nearestExam.exam.date)}
                </span>
              </div>
            </>
          ) : (
            <div className="mt-3 text-sm font-medium text-emerald-600 dark:text-emerald-400">
              تم اجتياز جميع الامتحانات المدرسية المرحلية
            </div>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-slate-100 pt-2 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
            {SCHOOL_EXAMS.map((ex: SchoolExam, idx: number) => (
              <span key={ex.id} className="inline-flex items-center gap-1">
                {idx > 0 && <span aria-hidden="true">·</span>}
                <span className={ex.date < todayIso ? 'line-through opacity-60' : ''}>
                  {ex.subject} ({formatShortDateAr(ex.date)})
                </span>
              </span>
            ))}
          </div>
        </div>

        {/* 4. Safety Buffer Status */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121824]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              يوم الاحتياط والمراجعة (27/1)
            </span>
            <ShieldCheck className="h-4 w-4 text-cyan-500 shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="font-mono-num text-3xl font-bold text-slate-900 dark:text-slate-50">
              {remainingReserveDays}
              <span className="mr-1 text-base font-normal text-slate-500 dark:text-slate-400">
                / {ORIGINAL_RESERVE_DAYS}
              </span>
            </span>
            <span className="text-xs font-medium text-cyan-700 dark:text-cyan-400">
              {remainingReserveDays === 0
                ? 'تم استهلاك الاحتياط'
                : remainingReserveDays === 1
                  ? 'يوم احتياط متاح'
                  : 'أيام احتياط متاحة'}
            </span>
          </div>
          <div className="mt-3 flex gap-1.5" aria-hidden="true">
            {Array.from({ length: ORIGINAL_RESERVE_DAYS }).map((_, i) => (
              <div
                key={i}
                className={`h-2 flex-1 rounded-full transition-colors ${
                  i < remainingReserveDays
                    ? 'bg-cyan-500 dark:bg-cyan-400'
                    : 'bg-slate-200 dark:bg-slate-800'
                }`}
              />
            ))}
          </div>
          <div className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            {bufferDaysUsed === 0
              ? 'بعد تخصيص 3 أيام إنقاذ متّصلة للكيمياء (28/12–30/12)'
              : `تم استخدام ${bufferDaysUsed} ${bufferDaysUsed === 1 ? 'يوم' : 'أيام'} من الاحتياط`}
          </div>
        </div>
      </div>
    </section>
  );
}
