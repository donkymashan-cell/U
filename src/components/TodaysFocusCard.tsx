import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import type { EffectiveStudyBlock, EffectiveStudyDay } from '../types/study';
import { SUBJECT_COLORS } from '../utils/themeTokens';

interface TodaysFocusCardProps {
  todayIso: string;
  selectedDayId: string;
  onSelectDayId: (dayId: string) => void;
  allDays: EffectiveStudyDay[];
  blocks: EffectiveStudyBlock[];
  reserveBlock: EffectiveStudyBlock;
  onToggleDay: (dayId: string) => void;
  onChangeCounter: (dayId: string, delta: number) => void;
  onUpdateNote: (dayId: string, note: string) => void;
}

export function TodaysFocusCard({
  todayIso,
  selectedDayId,
  onSelectDayId,
  allDays,
  blocks,
  reserveBlock,
  onToggleDay,
  onChangeCounter,
  onUpdateNote,
}: TodaysFocusCardProps) {
  const allBlocks = [...blocks, reserveBlock];
  const selectedDay =
    allDays.find((d) => d.id === selectedDayId) ?? allDays[0];

  if (!selectedDay) return null;

  const parentBlock = allBlocks.find((b) => b.id === selectedDay.blockId);
  const colorStyle = SUBJECT_COLORS[parentBlock?.color ?? 'sky'];
  const currentIndex = allDays.findIndex((d) => d.id === selectedDay.id);
  const autoTodayDay = allDays.find((d) => d.effectiveDate === todayIso);
  const isViewingActualToday = selectedDay.effectiveDate === todayIso;
  const isBeforePlanStart = todayIso < (allDays[0]?.effectiveDate ?? '2026-12-16');

  const handleResetToToday = () => {
    if (autoTodayDay) {
      onSelectDayId(autoTodayDay.id);
    } else if (allDays[0]) {
      onSelectDayId(allDays[0].id);
    }
  };

  return (
    <section
      id="today-focus"
      aria-labelledby="today-focus-heading"
      className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#121824]"
    >
      <div className={`h-1 w-full ${colorStyle.topBar}`} />
      <div className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className={`font-semibold ${colorStyle.accentText}`}>
                {parentBlock?.title}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {selectedDay.weekdayAr} {selectedDay.shortDateAr}
              </span>
              {isViewingActualToday && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    مهمة اليوم الفعلي
                  </span>
                </>
              )}
              {!isViewingActualToday && isBeforePlanStart && currentIndex === 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-sky-600 dark:text-sky-400">
                    معاينة اليوم الأول (تبدأ الخطة قريباً)
                  </span>
                </>
              )}
              {selectedDay.shiftedByDays > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-cyan-600 dark:text-cyan-400">
                    مؤجل +{selectedDay.shiftedByDays} يوم
                  </span>
                </>
              )}
            </div>

            <h2
              id="today-focus-heading"
              className="mt-1.5 font-display text-xl font-bold text-slate-900 dark:text-slate-50 sm:text-2xl text-balance"
            >
              مهمة اليوم: {selectedDay.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {selectedDay.details}
            </p>
          </div>

          {/* Day Selector Controls */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (currentIndex > 0) onSelectDayId(allDays[currentIndex - 1].id);
              }}
              disabled={currentIndex <= 0}
              aria-label="اليوم السابق"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <label htmlFor="focus-day-select" className="sr-only">
              اختر اليوم للتركيز
            </label>
            <select
              id="focus-day-select"
              value={selectedDay.id}
              onChange={(e) => onSelectDayId(e.target.value)}
              className="min-h-[40px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100"
            >
              {allDays.map((day) => {
                const blk = allBlocks.find((b) => b.id === day.blockId);
                return (
                  <option key={day.id} value={day.id}>
                    {day.shortDateAr} ({day.weekdayAr}) — {blk?.title}: {day.title}
                  </option>
                );
              })}
            </select>

            <button
              type="button"
              onClick={() => {
                if (currentIndex < allDays.length - 1) {
                  onSelectDayId(allDays[currentIndex + 1].id);
                }
              }}
              disabled={currentIndex >= allDays.length - 1}
              aria-label="اليوم التالي"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            {autoTodayDay && !isViewingActualToday && (
              <button
                type="button"
                onClick={handleResetToToday}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>العودة لليوم</span>
              </button>
            )}
          </div>
        </div>

        {/* School Exam Notice if applicable */}
        {selectedDay.schoolExam && (
          <div className="mt-4 flex items-center gap-2.5 rounded-lg border border-amber-300/70 bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <span>{selectedDay.schoolExam.title}</span>
          </div>
        )}

        {/* Action Strip: Complete Toggle, Optional Counter, Quick Note */}
        <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 md:flex-row md:items-center">
          <button
            type="button"
            onClick={() => onToggleDay(selectedDay.id)}
            className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 whitespace-nowrap shrink-0 ${
              selectedDay.completed
                ? 'bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400'
                : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400'
            }`}
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>
              {selectedDay.completed ? 'مهمة اليوم مكتملة' : 'تحديد مهمة اليوم كمكتملة'}
            </span>
          </button>

          {selectedDay.counterMax && selectedDay.counterMax > 0 && (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-800/50 shrink-0">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                عداد ({selectedDay.counterLabel}):
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onChangeCounter(selectedDay.id, -1)}
                  disabled={selectedDay.counterValue <= 0}
                  aria-label={`إنقاص ${selectedDay.counterLabel} في مهمة اليوم`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="font-mono-num min-w-[44px] text-center text-sm font-bold text-slate-900 dark:text-slate-100">
                  {selectedDay.counterValue}/{selectedDay.counterMax}
                </span>
                <button
                  type="button"
                  onClick={() => onChangeCounter(selectedDay.id, 1)}
                  disabled={selectedDay.counterValue >= selectedDay.counterMax}
                  aria-label={`زيادة ${selectedDay.counterLabel} في مهمة اليوم`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          <div className="flex-1">
            <label htmlFor="focus-quick-note" className="sr-only">
              ملاحظة سريعة ليوم {selectedDay.shortDateAr}
            </label>
            <input
              id="focus-quick-note"
              type="text"
              value={selectedDay.note}
              onChange={(e) => onUpdateNote(selectedDay.id, e.target.value)}
              placeholder="ملاحظة سريعة (مثال: أين توقفت أو نقطة تحتاج مراجعة)..."
              className="min-h-[42px] w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
