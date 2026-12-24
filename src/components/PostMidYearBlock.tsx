import {
  CalendarClock,
  CalendarRange,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Image as ImageIcon,
  PencilLine,
  StickyNote,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { POST_MIDYEAR_IMAGE_PATH, POST_MIDYEAR_SCHEDULE } from '../data/postMidYear';
import type { PostMidYearDayId, PostMidYearState } from '../types/study';
import {
  buildPostMidYearWeeks,
  getMathTimeForDay,
  getPostMidYearDateItemKey,
  getPostMidYearDayProgress,
  getPostMidYearOverallProgress,
  getPostMidYearScheduleMap,
  getPostMidYearWeekProgress,
} from '../utils/postMidYear';
import { formatShortDateAr } from '../utils/studyPlan';

interface PostMidYearBlockProps {
  todayIso: string;
  state: PostMidYearState;
  onSelectWeek: (weekNumber: number) => void;
  onToggleDateItem: (isoDate: string, itemId: string) => void;
  onToggleAllForDate: (isoDate: string, dayId: PostMidYearDayId) => void;
  onUpdateDateNote: (isoDate: string, note: string) => void;
  onUpdateMathTimes: (times: { wedThuTime: string; friSatTime: string }) => void;
}

export function PostMidYearBlock({
  todayIso,
  state,
  onSelectWeek,
  onToggleDateItem,
  onToggleAllForDate,
  onUpdateDateNote,
  onUpdateMathTimes,
}: PostMidYearBlockProps) {
  const [showReferenceImage, setShowReferenceImage] = useState(false);
  const [editingTimes, setEditingTimes] = useState(false);
  const [draftWedThu, setDraftWedThu] = useState(state.wedThuTime);
  const [draftFriSat, setDraftFriSat] = useState(state.friSatTime);

  const weeks = useMemo(() => buildPostMidYearWeeks(), []);
  const scheduleMap = useMemo(() => getPostMidYearScheduleMap(POST_MIDYEAR_SCHEDULE), []);

  const activeWeek =
    weeks.find((w) => w.weekNumber === state.selectedWeekNumber) ?? weeks[0];
  const weekProgress = getPostMidYearWeekProgress(state, activeWeek, POST_MIDYEAR_SCHEDULE);
  const overallProgress = getPostMidYearOverallProgress(
    state,
    weeks,
    POST_MIDYEAR_SCHEDULE
  );

  const handleOpenEditTimes = () => {
    setDraftWedThu(state.wedThuTime);
    setDraftFriSat(state.friSatTime);
    setEditingTimes((prev) => !prev);
  };

  const handleSaveTimes = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateMathTimes({
      wedThuTime: draftWedThu.trim() || state.wedThuTime,
      friSatTime: draftFriSat.trim() || state.friSatTime,
    });
    setEditingTimes(false);
  };

  return (
    <section
      id="post-midyear"
      aria-labelledby="post-midyear-heading"
      className="scroll-mt-24 space-y-6"
    >
      {/* Top Section Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1
            id="post-midyear-heading"
            className="font-display text-2xl font-extrabold text-slate-900 dark:text-slate-50"
          >
            جدول ما بعد نصف السنة المتكرر
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            نظام مستقل يغطي الفترة من الاثنين 8/2 إلى الخميس 1/4/2027 (53 يوماً · 8 أسابيع متكررة)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowReferenceImage((prev) => !prev)}
            aria-expanded={showReferenceImage}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-slate-700 dark:bg-[#121824] dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <ImageIcon className="h-3.5 w-3.5 text-violet-500" aria-hidden="true" />
            <span>{showReferenceImage ? 'إخفاء صورة الجدول' : 'صورة الجدول الأصلية'}</span>
          </button>

          <button
            type="button"
            onClick={handleOpenEditTimes}
            aria-expanded={editingTimes}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-slate-700 dark:bg-[#121824] dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <PencilLine className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            <span>تعديل أوقات الرياضيات</span>
          </button>
        </div>
      </div>

      {/* Collapsible Handwritten Reference Image */}
      {showReferenceImage && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121824]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              المرجع الأصلي للجدول الأسبوعي (مع تطبيق تعديلك: بدون رياضيات يوم الأحد)
            </span>
            <button
              type="button"
              onClick={() => setShowReferenceImage(false)}
              aria-label="إغلاق صورة الجدول الأصلية"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900">
            <img
              src={POST_MIDYEAR_IMAGE_PATH}
              alt="صورة الجدول الأسبوعي لما بعد نصف السنة المكتوبة بخط اليد"
              className="mx-auto max-h-[520px] w-full object-contain"
              loading="lazy"
            />
          </div>
        </div>
      )}

      {/* Overall Period KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121824]">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            التقدم الكلي للفترة (8/2 – 1/4)
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span
              data-testid="pmy-overall-percent"
              className="font-mono-num text-2xl font-extrabold text-slate-900 dark:text-slate-50"
            >
              {overallProgress.percent}%
            </span>
            <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
              {overallProgress.checkedCount} / {overallProgress.totalCount} محاضرة
            </span>
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-violet-500 transition-[width] duration-300 dark:bg-violet-400"
              style={{ width: `${overallProgress.percent}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121824]">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            الأيام والأسابيع المكتملة
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono-num text-2xl font-extrabold text-slate-900 dark:text-slate-50">
              {overallProgress.completedDays} / {overallProgress.totalDays}
            </span>
            <span className="text-xs font-semibold text-violet-600 dark:text-violet-400">
              {overallProgress.completedWeeks} / {overallProgress.totalWeeks} أسابيع
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            كل أسبوع يُحفظ مستقلاً بتواريخه الفعلية حتى 1 نيسان
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121824]">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <CalendarRange className="h-3.5 w-3.5 text-violet-500" aria-hidden="true" />
            <span>دروس الرياضيات (4 أيام أسبوعياً)</span>
          </div>
          <div className="mt-2 space-y-1 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                أربعاء وخميس:
              </span>
              <span className="text-violet-700 dark:text-violet-300">{state.wedThuTime}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                جمعة وسبت:
              </span>
              <span className="text-violet-700 dark:text-violet-300">{state.friSatTime}</span>
            </div>
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            الأحد بدون درس رياضيات
          </p>
        </div>
      </div>

      {/* Inline Math Times Editor */}
      {editingTimes && (
        <form
          onSubmit={handleSaveTimes}
          className="rounded-xl border border-violet-300/70 bg-white p-4 dark:border-violet-500/40 dark:bg-[#121824]"
        >
          <div className="mb-3 flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
            <CalendarClock className="h-4 w-4 text-violet-500" aria-hidden="true" />
            <span>تعديل أوقات دروس الرياضيات لجميع الأسابيع</span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-slate-600 dark:text-slate-300">
                أربعاء وخميس
              </span>
              <input
                type="text"
                value={draftWedThu}
                onChange={(e) => setDraftWedThu(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-violet-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-slate-600 dark:text-slate-300">
                جمعة وسبت
              </span>
              <input
                type="text"
                value={draftFriSat}
                onChange={(e) => setDraftFriSat(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-violet-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="submit"
              className="inline-flex min-h-[36px] items-center rounded-lg bg-violet-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-violet-500"
            >
              حفظ الأوقات
            </button>
            <button
              type="button"
              onClick={() => setEditingTimes(false)}
              className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              إلغاء
            </button>
          </div>
        </form>
      )}

      {/* 8-Week Repeating Selector Strip */}
      <div
        role="tablist"
        aria-label="اختيار الأسبوع من 8/2 إلى 1/4"
        className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8"
      >
        {weeks.map((week) => {
          const wp = getPostMidYearWeekProgress(state, week, POST_MIDYEAR_SCHEDULE);
          const isActive = week.weekNumber === activeWeek.weekNumber;
          const isDone = wp.totalCount > 0 && wp.checkedCount === wp.totalCount;
          const hasToday = week.dates.some((d) => d.isoDate === todayIso);

          return (
            <button
              key={week.weekNumber}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectWeek(week.weekNumber)}
              className={`flex flex-col items-start gap-1 rounded-xl border p-2.5 text-right transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                isActive
                  ? 'border-violet-500 bg-violet-50/70 dark:border-violet-400 dark:bg-violet-500/15'
                  : isDone
                    ? 'border-emerald-300 bg-emerald-50/40 dark:border-emerald-500/35 dark:bg-emerald-500/10'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#121824] dark:hover:border-slate-700'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-1">
                <span className="font-display text-xs font-bold text-slate-900 dark:text-slate-100">
                  أسبوع {week.weekNumber}
                </span>
                <span
                  className={`font-mono-num text-[11px] font-bold ${
                    isDone
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : isActive
                        ? 'text-violet-600 dark:text-violet-400'
                        : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {wp.percent}%
                </span>
              </div>
              <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
                {formatShortDateAr(week.startDate)} – {formatShortDateAr(week.endDate)}
              </span>
              {hasToday && (
                <span className="text-[10px] font-semibold text-violet-600 dark:text-violet-400">
                  الأسبوع الحالي
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Week Card */}
      <article
        data-testid="post-midyear-card"
        className={`overflow-hidden rounded-xl border bg-white transition-colors dark:bg-[#121824] ${
          weekProgress.percent === 100
            ? 'border-emerald-300 dark:border-emerald-500/40'
            : 'border-slate-200 dark:border-slate-800'
        }`}
      >
        <div className="h-1 w-full bg-violet-500" />

        {/* Week Header */}
        <div className="border-b border-slate-100 p-5 dark:border-slate-800">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                  الأسبوع {activeWeek.weekNumber}{' '}
                  <span aria-hidden="true" className="text-slate-400">
                    ·
                  </span>{' '}
                  <span dir="ltr" className="font-mono-num inline-block">
                    {formatShortDateAr(activeWeek.startDate)} –{' '}
                    {formatShortDateAr(activeWeek.endDate)}
                  </span>
                </h2>
                {weekProgress.percent === 100 && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>مكتمل</span>
                  </span>
                )}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>{activeWeek.dates.length} أيام</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num tabular-nums">
                  {weekProgress.completedDays} / {weekProgress.totalDays} أيام مكتملة
                </span>
                {activeWeek.weekNumber === weeks.length && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-amber-600 dark:text-amber-400">
                      أسبوع ختامي قبل انطلاق المراجعة المركزة (1/4)
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onSelectWeek(Math.max(1, activeWeek.weekNumber - 1))}
                  disabled={activeWeek.weekNumber <= 1}
                  aria-label="الأسبوع السابق"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onSelectWeek(Math.min(weeks.length, activeWeek.weekNumber + 1))
                  }
                  disabled={activeWeek.weekNumber >= weeks.length}
                  aria-label="الأسبوع التالي"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="text-left">
                <div
                  data-testid="post-midyear-percent"
                  className="font-mono-num text-xl font-bold text-slate-900 dark:text-slate-50"
                >
                  {weekProgress.percent}%
                </div>
                <div
                  data-testid="post-midyear-count"
                  className="font-mono-num text-xs text-slate-500 dark:text-slate-400"
                >
                  {weekProgress.checkedCount} / {weekProgress.totalCount} محاضرة
                </div>
              </div>
            </div>
          </div>

          <div
            className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
            role="progressbar"
            aria-valuenow={weekProgress.percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`تقدم الأسبوع ${activeWeek.weekNumber}`}
          >
            <div
              className={`h-full rounded-full transition-[width] duration-300 ${
                weekProgress.percent === 100
                  ? 'bg-emerald-500 dark:bg-emerald-400'
                  : 'bg-violet-500 dark:bg-violet-400'
              }`}
              style={{ width: `${weekProgress.percent}%` }}
            />
          </div>
        </div>

        {/* Table Header (Desktop) */}
        <div
          aria-hidden="true"
          className="hidden border-b border-slate-100 bg-slate-50/40 px-5 py-2 text-[11px] font-bold text-slate-500 lg:grid lg:grid-cols-[150px_1fr_130px] lg:gap-4 dark:border-slate-800 dark:bg-slate-900/20 dark:text-slate-400"
        >
          <span>اليوم والتاريخ</span>
          <span>المحاضرات والدروس</span>
          <span className="text-left">التقدم اليومي</span>
        </div>

        {/* Active Week Days */}
        <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {activeWeek.dates.map((entry) => {
            const day = scheduleMap[entry.dayId];
            const summary = getPostMidYearDayProgress(state, entry.isoDate, day);
            const isToday = entry.isoDate === todayIso;
            const mathTime = getMathTimeForDay(state, day);
            const noteId = `pmy-note-${entry.isoDate}`;

            return (
              <li
                key={entry.isoDate}
                data-testid={`pmy-day-${entry.isoDate}`}
                className={`p-4 transition-colors sm:px-5 ${
                  summary.isCompleted
                    ? 'bg-emerald-50/35 dark:bg-emerald-950/15'
                    : day.isReviewDay
                      ? 'bg-rose-50/25 dark:bg-rose-950/10'
                      : isToday
                        ? 'bg-violet-50/40 dark:bg-violet-950/15'
                        : 'hover:bg-slate-50/60 dark:hover:bg-slate-800/20'
                }`}
              >
                <div className="flex flex-col gap-3 lg:grid lg:grid-cols-[150px_1fr_130px] lg:items-start lg:gap-4">
                  {/* Weekday & Date */}
                  <div className="flex items-center justify-between gap-2 lg:flex-col lg:items-start lg:gap-1">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                          {entry.weekdayAr}
                        </span>
                        <span className="font-mono-num text-xs font-semibold text-slate-500 dark:text-slate-400">
                          {entry.shortDateAr}
                        </span>
                      </div>
                      {isToday && (
                        <span className="text-[11px] font-semibold text-violet-600 dark:text-violet-400">
                          اليوم الفعلي
                        </span>
                      )}
                      {day.isReviewDay && (
                        <span className="block text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          يوم المراجعة الشاملة
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleAllForDate(entry.isoDate, entry.dayId)}
                      aria-label={
                        summary.isCompleted
                          ? `إلغاء تحديد جميع محاضرات ${entry.weekdayAr} ${entry.shortDateAr}`
                          : `تحديد جميع محاضرات ${entry.weekdayAr} ${entry.shortDateAr}`
                      }
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:bg-slate-700"
                    >
                      <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{summary.isCompleted ? 'إلغاء الكل' : 'تحديد الكل'}</span>
                    </button>
                  </div>

                  {/* Checkboxes + Note */}
                  <div className="min-w-0 space-y-2.5">
                    <div className="flex flex-wrap gap-2">
                      {day.items.map((item) => {
                        const key = getPostMidYearDateItemKey(entry.isoDate, item.id);
                        const checked = Boolean(state.checkedByDate[key]);
                        const inputId = `pmy-check-${entry.isoDate}-${item.id}`;

                        let surfaceClass =
                          'border-slate-200 bg-white text-slate-800 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:border-slate-600';
                        if (checked) {
                          surfaceClass =
                            'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200';
                        } else if (item.isRedHighlight) {
                          surfaceClass =
                            'border-rose-300 bg-rose-50/80 text-rose-800 hover:border-rose-400 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200';
                        } else if (item.isMathExtra) {
                          surfaceClass =
                            'border-violet-300/80 bg-violet-50/70 text-violet-900 hover:border-violet-400 dark:border-violet-500/40 dark:bg-violet-500/10 dark:text-violet-200';
                        }

                        let boxClass =
                          'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800/80';
                        if (checked) {
                          boxClass =
                            'border-emerald-500 bg-emerald-500 text-white dark:border-emerald-400 dark:bg-emerald-500';
                        } else if (item.isRedHighlight) {
                          boxClass =
                            'border-rose-400 bg-white dark:border-rose-500/70 dark:bg-rose-950/50';
                        } else if (item.isMathExtra) {
                          boxClass =
                            'border-violet-400 bg-white dark:border-violet-500/70 dark:bg-violet-950/50';
                        }

                        return (
                          <label
                            key={item.id}
                            htmlFor={inputId}
                            className={`inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-violet-500 ${surfaceClass}`}
                          >
                            <input
                              id={inputId}
                              type="checkbox"
                              checked={checked}
                              onChange={() => onToggleDateItem(entry.isoDate, item.id)}
                              className="sr-only"
                            />
                            <span
                              aria-hidden="true"
                              className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${boxClass}`}
                            >
                              {checked && <Check className="h-3 w-3 stroke-[3]" />}
                            </span>
                            <span className={checked ? 'line-through opacity-80' : ''}>
                              {item.isRedHighlight ? `+ ${item.label}` : item.label}
                            </span>
                            {item.isMathExtra && mathTime && (
                              <span
                                className={`inline-flex items-center gap-0.5 text-[10px] font-normal ${
                                  checked
                                    ? 'opacity-75'
                                    : 'text-violet-700/80 dark:text-violet-300/80'
                                }`}
                              >
                                <Clock className="h-2.5 w-2.5" aria-hidden="true" />
                                <span>{mathTime}</span>
                              </span>
                            )}
                          </label>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-2">
                      <StickyNote
                        className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500"
                        aria-hidden="true"
                      />
                      <label htmlFor={noteId} className="sr-only">
                        ملاحظة ليوم {entry.weekdayAr} {entry.shortDateAr}
                      </label>
                      <input
                        id={noteId}
                        type="text"
                        value={state.notesByDate[entry.isoDate] ?? ''}
                        onChange={(e) => onUpdateDateNote(entry.isoDate, e.target.value)}
                        placeholder={`ملاحظة ليوم ${entry.weekdayAr} ${entry.shortDateAr} (أين توقفت أو واجب)...`}
                        className="w-full rounded-md border border-transparent bg-slate-100/80 px-2.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-300 focus:bg-white focus:outline-none dark:bg-slate-800/45 dark:text-slate-200 dark:placeholder:text-slate-500 dark:focus:border-slate-600 dark:focus:bg-slate-900"
                      />
                    </div>
                  </div>

                  {/* Day Progress */}
                  <div className="flex items-center justify-between gap-2 lg:flex-col lg:items-end lg:gap-1.5">
                    <span
                      dir="ltr"
                      className="font-mono-num text-xs font-bold text-slate-900 dark:text-slate-100 tabular-nums"
                    >
                      {summary.checkedCount} / {summary.totalCount}
                    </span>
                    <div className="h-1.5 w-full max-w-[130px] overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-[width] duration-300 ${
                          summary.isCompleted
                            ? 'bg-emerald-500 dark:bg-emerald-400'
                            : 'bg-violet-500 dark:bg-violet-400'
                        }`}
                        style={{ width: `${summary.percent}%` }}
                      />
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </article>
    </section>
  );
}
