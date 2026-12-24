import {
  AlertTriangle,
  CheckCircle2,
  Lock,
  Maximize2,
  Pause,
  Play,
  ShieldAlert,
  Unlock,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { STUDENT_COLLEGE_GOAL } from '../data/sixthScientific';
import type { ActiveStudyLockSession } from '../types/study';
import {
  EARLY_EXIT_PLEDGE,
  EXIT_COOLDOWN_SECONDS,
  formatLockCountdown,
  isExitPledgeValid,
} from '../utils/studyLock';

interface StudyLockOverlayProps {
  session: ActiveStudyLockSession;
  onToggleEmergencyPause: () => void;
  onConfirmComplete: () => void;
  onAbortWithPenalty: () => void;
  onDismissBroken: () => void;
}

export function StudyLockOverlay({
  session,
  onToggleEmergencyPause,
  onConfirmComplete,
  onAbortWithPenalty,
  onDismissBroken,
}: StudyLockOverlayProps) {
  const [exitOpen, setExitOpen] = useState(false);
  const [cooldownLeft, setCooldownLeft] = useState(EXIT_COOLDOWN_SECONDS);
  const [pledgeInput, setPledgeInput] = useState('');
  const [violationFlash, setViolationFlash] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Flash warning briefly whenever violations increment
  useEffect(() => {
    if (session.violations > 0 && session.status === 'active') {
      setViolationFlash(true);
      const id = window.setTimeout(() => setViolationFlash(false), 3500);
      return () => window.clearTimeout(id);
    }
  }, [session.violations, session.status]);

  // Cooldown timer inside early-exit friction modal
  useEffect(() => {
    if (!exitOpen) return;
    setCooldownLeft(EXIT_COOLDOWN_SECONDS);
    setPledgeInput('');
    const id = window.setInterval(() => {
      setCooldownLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [exitOpen]);

  // Track fullscreen status
  useEffect(() => {
    const syncFs = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    syncFs();
    document.addEventListener('fullscreenchange', syncFs);
    return () => document.removeEventListener('fullscreenchange', syncFs);
  }, []);

  // Lock body scroll while active
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  const requestFullscreen = async () => {
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Blocked gracefully in iframes or restrictive browsers
    }
  };

  const totalSeconds = session.durationMinutes * 60;
  const elapsedSeconds = Math.max(0, totalSeconds - session.secondsLeft);
  const progressPercent =
    totalSeconds > 0 ? Math.min(100, Math.round((elapsedSeconds / totalSeconds) * 100)) : 0;

  const canConfirmAbort = cooldownLeft === 0 && isExitPledgeValid(pledgeInput);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="study-lock-title"
      data-testid="study-lock-overlay"
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[#070A10] px-4 py-6 text-slate-100 sm:px-8 sm:py-8"
    >
      {/* Top Status Strip */}
      <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-2 text-sm font-bold text-amber-400">
          <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span id="study-lock-title">وضع الإلزام الدراسي مُفعّل</span>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <span
            data-testid="lock-violations-counter"
            className={`tabular-nums font-bold ${
              session.violations > 0 ? 'text-rose-400' : 'text-slate-400'
            }`}
          >
            المخالفات: {session.violations} / {session.maxViolations}
          </span>

          {!isFullscreen && session.status === 'active' && (
            <button
              type="button"
              onClick={requestFullscreen}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>ملء الشاشة</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Centered Focus Stage */}
      <div className="mx-auto my-8 flex w-full max-w-2xl flex-col items-center text-center">
        {violationFlash && session.status === 'active' && (
          <div
            role="alert"
            className="mb-6 flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/60 bg-rose-500/15 px-4 py-3 text-sm font-bold text-rose-200"
          >
            <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>
              تحذير! تم تسجيل مخالفة مغادرة صفحة الدراسة ({session.violations} من{' '}
              {session.maxViolations}). ابقَ هنا حتى ينتهي الوقت!
            </span>
          </div>
        )}

        <div className="tabular-nums text-xs font-medium text-emerald-400/90">
          هدفك: {STUDENT_COLLEGE_GOAL.shortLabel} ({STUDENT_COLLEGE_GOAL.targetAverage}%)
        </div>
        <div className="mt-2 text-xs font-bold text-amber-400">{session.subjectLabel}</div>
        <h2 className="mt-2 font-display text-2xl font-extrabold leading-snug text-white sm:text-3xl">
          {session.taskLabel}
        </h2>

        {session.status === 'active' && (
          <>
            <div
              dir="ltr"
              data-testid="lock-countdown"
              className={`font-mono-num mt-8 text-6xl font-extrabold tracking-tight sm:text-8xl ${
                session.isPaused ? 'text-amber-400' : 'text-white'
              }`}
            >
              {formatLockCountdown(session.secondsLeft)}
            </div>

            <div className="mt-4 h-2 w-full max-w-md overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-amber-400 transition-[width] duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="mt-3 tabular-nums text-xs text-slate-400">
              {progressPercent}% مكتمل · المدة الكلية {session.durationMinutes} دقيقة
            </div>

            {session.isPaused && (
              <div className="mt-5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-sm font-semibold text-amber-300">
                إيقاف طوارئ مؤقت · المتبقي{' '}
                <span className="font-mono-num">{formatLockCountdown(session.pausedSecondsLeft)}</span>
              </div>
            )}

            <p className="mt-6 max-w-md text-xs leading-relaxed text-slate-400">
              اترك الهاتف بعيداً وامسك الورقة والقلم. مغادرة هذه النافذة أو تبديل التبويب يُسجَّل كمخالفة،
              وعند الوصول إلى {session.maxViolations} مخالفات تُلغى الجلسة وتُصفَّر سلسلة الالتزام.
            </p>

            {/* Active Session Controls */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onToggleEmergencyPause}
                disabled={!session.isPaused && session.emergencyPauseUsed}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-bold text-slate-100 transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                {session.isPaused ? (
                  <>
                    <Play className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    <span>استئناف الجلسة الآن</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-4 w-4 text-amber-400" aria-hidden="true" />
                    <span>
                      {session.emergencyPauseUsed
                        ? 'استُنفد إيقاف الطوارئ'
                        : 'إيقاف طوارئ (دقيقتان · مرة واحدة)'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </>
        )}

        {session.status === 'completed' && (
          <div className="mt-8 w-full max-w-md rounded-2xl border border-emerald-500/50 bg-emerald-500/10 p-6">
            <CheckCircle2
              className="mx-auto h-12 w-12 text-emerald-400"
              aria-hidden="true"
            />
            <h3 className="mt-3 font-display text-xl font-extrabold text-emerald-300">
              أحسنت! أتممت الجلسة بانضباط كامل
            </h3>
            <p className="mt-2 text-sm text-emerald-100/80">
              تم إنجاز {session.durationMinutes} دقيقة صافية في {session.subjectLabel}.
            </p>
            <button
              type="button"
              onClick={onConfirmComplete}
              className="mt-5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-extrabold text-slate-950 transition-colors hover:bg-emerald-400"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>تأكيد الإنجاز وحفظ الوقت</span>
            </button>
          </div>
        )}

        {session.status === 'broken' && (
          <div className="mt-8 w-full max-w-md rounded-2xl border border-rose-500/60 bg-rose-500/10 p-6">
            <ShieldAlert
              className="mx-auto h-12 w-12 text-rose-400"
              aria-hidden="true"
            />
            <h3 className="mt-3 font-display text-xl font-extrabold text-rose-300">
              تم كسر الجلسة بسبب مغادرة الصفحة
            </h3>
            <p className="mt-2 text-sm text-rose-100/80">
              تجاوزت الحد المسموح للمخالفات ({session.violations} / {session.maxViolations}).
              سُجّلت الجلسة كمنقطعة وتم تصفير سلسلة الالتزام المتتالية.
            </p>
            <button
              type="button"
              onClick={onDismissBroken}
              className="mt-5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-rose-500 px-5 py-2.5 text-sm font-extrabold text-white transition-colors hover:bg-rose-400"
            >
              <span>العودة والبدء من جديد بتركيز</span>
            </button>
          </div>
        )}
      </div>

      {/* Bottom Early-Exit Gate (No easy escape!) */}
      <div className="mx-auto w-full max-w-2xl border-t border-slate-800/80 pt-4 text-center">
        {session.status === 'active' && !exitOpen && (
          <button
            type="button"
            onClick={() => setExitOpen(true)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-rose-400"
          >
            <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>طلب فك القفل مبكراً (يكسر السلسلة)</span>
          </button>
        )}

        {session.status === 'active' && exitOpen && (
          <div
            data-testid="early-exit-gate"
            className="rounded-xl border border-rose-500/40 bg-slate-900 p-5 text-right"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-sm font-extrabold text-rose-300">
                  تأكيد الانسحاب المبكر من الجلسة
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  لفك القفل قبل انتهاء الوقت: انتظر {EXIT_COOLDOWN_SECONDS} ثانية ثم اكتب التعهد
                  حرفياً. سيتم تصفير سلسلة الالتزام وتسجيل الجلسة كمنقطعة.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExitOpen(false)}
                className="shrink-0 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
              >
                تراجع واستمر
              </button>
            </div>

            <div className="mt-4 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-center text-xs font-bold text-amber-300">
              {EARLY_EXIT_PLEDGE}
            </div>

            <label className="mt-3 block">
              <span className="sr-only">اكتب التعهد حرفياً لفك القفل</span>
              <input
                type="text"
                value={pledgeInput}
                onChange={(e) => setPledgeInput(e.target.value)}
                placeholder="اكتب العبارة أعلاه حرفياً..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white placeholder:text-slate-600 focus:border-rose-500 focus:outline-none"
              />
            </label>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <span className="tabular-nums text-xs text-slate-400">
                {cooldownLeft > 0
                  ? `الانتظار الإلزامي: ${cooldownLeft} ثانية`
                  : isExitPledgeValid(pledgeInput)
                    ? 'العبارة مطابقة — يمكنك الإنهاء الآن'
                    : 'اكتب التعهد حرفياً للمتابعة'}
              </span>

              <button
                type="button"
                disabled={!canConfirmAbort}
                onClick={() => {
                  setExitOpen(false);
                  onAbortWithPenalty();
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>فك القفل وكسر الالتزام</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
