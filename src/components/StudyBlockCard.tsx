import {
  AlertCircle,
  BookOpenCheck,
  CheckCircle2,
  Minus,
  Play,
  Plus,
  StickyNote,
} from 'lucide-react';
import type { EffectiveStudyBlock } from '../types/study';
import { SUBJECT_COLORS } from '../utils/themeTokens';

interface StudyBlockCardProps {
  block: EffectiveStudyBlock;
  todayIso: string;
  activeTimerBlockId: string;
  onToggleDay: (dayId: string) => void;
  onChangeCounter: (dayId: string, delta: number) => void;
  onUpdateNote: (dayId: string, note: string) => void;
  onFocusTimerOnBlock: (blockId: string) => void;
}

export function StudyBlockCard({
  block,
  todayIso,
  activeTimerBlockId,
  onToggleDay,
  onChangeCounter,
  onUpdateNote,
  onFocusTimerOnBlock,
}: StudyBlockCardProps) {
  const colorStyle = SUBJECT_COLORS[block.color];
  const isTimerLinked = activeTimerBlockId === block.id;

  return (
    <article
      data-testid={`block-card-${block.id}`}
      className={`overflow-hidden rounded-xl border bg-white transition-colors dark:bg-[#121824] ${
        block.isCompleted
          ? 'border-emerald-300 dark:border-emerald-500/40'
          : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      {/* Top Subject Color Strip */}
      <div className={`h-1 w-full ${colorStyle.topBar}`} />

      {/* Block Header */}
      <div className="border-b border-slate-100 p-5 dark:border-slate-800">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                {block.title}
              </h3>
              {block.isCompleted && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>مكتمل</span>
                </span>
              )}
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{block.durationLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{block.dateRangeLabel}</span>
              {block.subtitle && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className={`font-semibold ${colorStyle.accentText}`}>
                    {block.subtitle}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 sm:justify-end shrink-0">
            {!block.isReserveBlock && (
              <button
                type="button"
                onClick={() => onFocusTimerOnBlock(block.id)}
                aria-label={`ربط مؤقت التركيز مع ${block.title}`}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 whitespace-nowrap shrink-0 ${
                  isTimerLinked
                    ? 'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isTimerLinked ? 'مرتبط بالمؤقت' : 'ابدأ مؤقت'}</span>
              </button>
            )}

            <div className="text-left">
              <div className="font-mono-num text-sm font-bold text-slate-900 dark:text-slate-100">
                {block.progressPercent}%
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {block.completedDaysCount} / {block.totalDaysCount} يوم
              </div>
            </div>
          </div>
        </div>

        {/* Block Progress Bar */}
        <div
          className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
          role="progressbar"
          aria-valuenow={block.progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`تقدم ${block.title}`}
        >
          <div
            className={`h-full rounded-full transition-[width] duration-300 ${
              block.isCompleted ? 'bg-emerald-500 dark:bg-emerald-400' : colorStyle.progressFill
            }`}
            style={{ width: `${block.progressPercent}%` }}
          />
        </div>
      </div>

      {/* Days List */}
      {block.days.length === 0 ? (
        <div className="p-5 text-sm text-slate-500 dark:text-slate-400">
          تم استهلاك جميع أيام فترة الأمان لتعويض التأجيلات السابقة.
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {block.days.map((day) => {
            const isToday = day.effectiveDate === todayIso;
            const checkboxId = `check-${day.id}`;
            const noteId = `note-${day.id}`;

            return (
              <li
                key={day.id}
                data-testid={`day-row-${day.id}`}
                className={`p-4 transition-colors sm:px-5 ${
                  day.completed
                    ? 'bg-emerald-50/40 dark:bg-emerald-950/15'
                    : isToday
                      ? 'bg-sky-50/50 dark:bg-sky-950/20'
                      : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/25'
                }`}
              >
                <div className="flex flex-col gap-3">
                  {/* Top Row: Checkbox + Date/Title + Exam Badge + Counter */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-3">
                      <input
                        id={checkboxId}
                        type="checkbox"
                        checked={day.completed}
                        onChange={() => onToggleDay(day.id)}
                        aria-label={`إنجاز يوم ${day.shortDateAr}: ${day.title}`}
                        className="mt-1 h-5 w-5 shrink-0 cursor-pointer rounded border-slate-300 text-emerald-600 accent-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-slate-600 dark:bg-slate-800 dark:accent-emerald-500"
                      />

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-mono-num font-semibold text-slate-700 dark:text-slate-200">
                            {day.shortDateAr}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{day.weekdayAr}</span>
                          {isToday && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-sky-600 dark:text-sky-400">
                                اليوم
                              </span>
                            </>
                          )}
                          {day.shiftedByDays > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-cyan-600 dark:text-cyan-400">
                                مؤجل +{day.shiftedByDays}
                              </span>
                            </>
                          )}
                        </div>

                        <label
                          htmlFor={checkboxId}
                          className={`mt-1 block cursor-pointer text-sm font-semibold leading-snug ${
                            day.completed
                              ? 'text-slate-500 line-through dark:text-slate-400'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {day.title}
                        </label>

                        {/* School Exam Alert Badge */}
                        {day.schoolExam && (
                          <div className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-amber-300/80 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900 dark:border-amber-500/35 dark:bg-amber-500/10 dark:text-amber-300">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{day.schoolExam.title}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Interactive Lecture / Pages Counter */}
                    {day.counterMax && day.counterMax > 0 && (
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-800/60 shrink-0 self-start sm:self-center">
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                          <BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{day.counterLabel}:</span>
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onChangeCounter(day.id, -1)}
                            disabled={day.counterValue <= 0}
                            aria-label={`إنقاص ${day.counterLabel} ليوم ${day.shortDateAr}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span
                            data-testid={`counter-value-${day.id}`}
                            className="font-mono-num min-w-[44px] text-center text-xs font-bold text-slate-900 dark:text-slate-100"
                          >
                            {day.counterValue}/{day.counterMax}
                          </span>
                          <button
                            type="button"
                            onClick={() => onChangeCounter(day.id, 1)}
                            disabled={day.counterValue >= day.counterMax}
                            aria-label={`زيادة ${day.counterLabel} ليوم ${day.shortDateAr}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Quick Day Note Input */}
                  <div className="flex items-center gap-2 pr-8">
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
                      placeholder="أضف ملاحظة (أين توقفت أو ما يحتاج مراجعة)..."
                      className="w-full rounded-md border border-transparent bg-slate-100/80 px-2.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-300 focus:bg-white focus:outline-none dark:bg-slate-800/45 dark:text-slate-200 dark:placeholder:text-slate-500 dark:focus:border-slate-600 dark:focus:bg-slate-900"
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </article>
  );
}
