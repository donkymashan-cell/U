import {
  CalendarPlus,
  Download,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  SkipForward,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useRef } from 'react';
import type { EffectiveStudyBlock, TimerPreset, TimerState } from '../types/study';
import { ORIGINAL_RESERVE_DAYS, TIMER_PRESETS } from '../utils/studyPlan';

interface StudyToolsPanelProps {
  timer: TimerState;
  blocks: EffectiveStudyBlock[];
  remainingReserveDays: number;
  bufferDaysUsed: number;
  onToggleTimerRun: () => void;
  onResetTimer: () => void;
  onSkipTimerPhase: () => void;
  onSelectPreset: (presetId: TimerPreset['id']) => void;
  onToggleSound: () => void;
  onChangeLinkedBlock: (blockId: string) => void;
  onUseReserveDay: () => void;
  onClearBacklog: () => void;
  onResetScheduleOffsets: () => void;
  onRequestFullReset: () => void;
  onExportJson: () => void;
  onImportJson: (rawJson: string) => void;
}

export function StudyToolsPanel({
  timer,
  blocks,
  remainingReserveDays,
  bufferDaysUsed,
  onToggleTimerRun,
  onResetTimer,
  onSkipTimerPhase,
  onSelectPreset,
  onToggleSound,
  onChangeLinkedBlock,
  onUseReserveDay,
  onClearBacklog,
  onResetScheduleOffsets,
  onRequestFullReset,
  onExportJson,
  onImportJson,
}: StudyToolsPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const minutes = Math.floor(timer.secondsLeft / 60);
  const seconds = timer.secondsLeft % 60;
  const formattedClock = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const totalHours = (timer.totalFocusMinutes / 60).toFixed(1);
  const linkedBlock = blocks.find((b) => b.id === timer.linkedBlockId) ?? blocks[0];
  const linkedBlockMinutes = timer.blockFocusMinutes[linkedBlock?.id ?? ''] ?? 0;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <section
      id="study-tools"
      aria-labelledby="study-tools-heading"
      className="grid grid-cols-1 gap-6 lg:grid-cols-12"
    >
      {/* Pomodoro Focus Timer (7 columns on desktop) */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121824] lg:col-span-7 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2
              id="study-tools-heading"
              className="font-display text-lg font-bold text-slate-900 dark:text-slate-50"
            >
              مؤقت التركيز الدراسي
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              جلسات تركيز مرتبطة بالبلوك الحالي مع احتساب إجمالي ساعات الدراسة
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={timer.soundEnabled ? 'كتم صوت التنبيه' : 'تفعيل صوت التنبيه'}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            {timer.soundEnabled ? (
              <>
                <Volume2 className="h-4 w-4 text-sky-500" aria-hidden="true" />
                <span>الصوت مفعل</span>
              </>
            ) : (
              <>
                <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
                <span>مكتوم</span>
              </>
            )}
          </button>
        </div>

        {/* Presets & Linked Block */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="أنماط المؤقت">
            {TIMER_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset.id)}
                className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  timer.presetId === preset.id
                    ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="timer-block-select" className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
              البلوك المرتبط:
            </label>
            <select
              id="timer-block-select"
              value={timer.linkedBlockId}
              onChange={(e) => onChangeLinkedBlock(e.target.value)}
              className="min-h-[36px] rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100"
            >
              {blocks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Clock & Controls */}
        <div className="mt-6 flex flex-col items-center justify-between gap-6 rounded-xl border border-slate-200/80 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-900/50 sm:flex-row">
          <div className="text-center sm:text-right">
            <div className="text-xs font-semibold text-sky-600 dark:text-sky-400">
              {timer.mode === 'focus' ? 'وقت التركيز والدراسة' : 'فترة استراحة قصيرة'}
            </div>
            <div
              data-testid="timer-clock"
              dir="ltr"
              className="font-mono-num mt-1 text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-50"
            >
              {formattedClock}
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              المادة النشطة: {linkedBlock?.title} ({linkedBlockMinutes} دقيقة مسجلة)
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={onToggleTimerRun}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 whitespace-nowrap shrink-0"
            >
              {timer.isRunning ? (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  <span>إيقاف مؤقت</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>بدء الجلسة</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onResetTimer}
              aria-label="إعادة ضبط المؤقت"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onSkipTimerPhase}
              aria-label="تبديل بين الدراسة والراحة"
              title="الانتقال إلى المرحلة التالية"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <SkipForward className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Study Stats Summary */}
        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-800/30">
            <div className="font-mono-num text-lg font-bold text-slate-900 dark:text-slate-100">
              {totalHours}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">إجمالي الساعات</div>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-800/30">
            <div className="font-mono-num text-lg font-bold text-slate-900 dark:text-slate-100">
              {timer.totalFocusMinutes}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">دقيقة دراسة</div>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-800/30">
            <div className="font-mono-num text-lg font-bold text-slate-900 dark:text-slate-100">
              {timer.sessionsCompleted}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">جلسات مكتملة</div>
          </div>
        </div>
      </div>

      {/* Safety Buffer & Backup Controls (5 columns on desktop) */}
      <div className="flex flex-col justify-between gap-5 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121824] lg:col-span-5 sm:p-6">
        <div>
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                مرونة الطوارئ والنسخ الاحتياطي
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                متاح يوم احتياط واحد (27/1) بعد تمديد الامتحانات وإضافة يومين للكيمياء والفيزياء والأحياء
              </p>
            </div>
            <ShieldAlert className="h-5 w-5 text-cyan-500 shrink-0" aria-hidden="true" />
          </div>

          {/* Emergency Buffer Buttons */}
          <div className="mt-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
              <span>رصيد أيام الاحتياط المتبقي:</span>
              <span className="font-mono-num font-bold text-cyan-600 dark:text-cyan-400">
                {remainingReserveDays} / {ORIGINAL_RESERVE_DAYS}{' '}
                {ORIGINAL_RESERVE_DAYS === 1 ? 'يوم' : 'أيام'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={onUseReserveDay}
                disabled={remainingReserveDays <= 0}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-800 transition-colors hover:bg-cyan-500/20 disabled:opacity-40 dark:text-cyan-300"
              >
                <CalendarPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>تأجيل يوم (استخدام احتياط)</span>
              </button>

              <button
                type="button"
                onClick={onClearBacklog}
                disabled={remainingReserveDays <= 0}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>تصفير التراكم لليوم</span>
              </button>
            </div>

            {bufferDaysUsed > 0 && (
              <button
                type="button"
                onClick={onResetScheduleOffsets}
                className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>إرجاع التواريخ الأصلية (إلغاء التأجيلات)</span>
              </button>
            )}
          </div>
        </div>

        {/* Backup Export/Import + Full Reset */}
        <div className="space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            النسخ الاحتياطي وإدارة البيانات (JSON)
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>تصدير نسخة احتياطية</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>استيراد نسخة احتياطية</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
              aria-label="اختيار ملف نسخة احتياطية JSON"
            />
          </div>

          <button
            type="button"
            onClick={onRequestFullReset}
            className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50/70 px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>إعادة ضبط الخطة بالكامل (Reset)</span>
          </button>
        </div>
      </div>
    </section>
  );
}
