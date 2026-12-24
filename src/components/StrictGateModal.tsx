import { Lock, X } from 'lucide-react';
import { useEffect, useState } from 'react';

export interface StrictGateTarget {
  subjectLabel: string;
  taskLabel: string;
  durationMinutes: number;
  dayId: string;
  slotId?: string;
}

interface StrictGateModalProps {
  target: StrictGateTarget | null;
  onStartLockForTarget: (target: StrictGateTarget) => void;
  onOverrideCheck: (target: StrictGateTarget) => void;
  onClose: () => void;
}

export function StrictGateModal({
  target,
  onStartLockForTarget,
  onOverrideCheck,
  onClose,
}: StrictGateModalProps) {
  const [honestConfirmed, setHonestConfirmed] = useState(false);

  useEffect(() => {
    setHonestConfirmed(false);
  }, [target]);

  if (!target) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="strict-gate-title"
      data-testid="strict-gate-modal"
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-[#121824]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
            <Lock className="h-5 w-5 shrink-0" aria-hidden="true" />
            <h3 id="strict-gate-title" className="font-display text-base font-extrabold">
              بوابة الإلزام الدراسي
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          لا يمكن تحديد المهمة{' '}
          <strong className="text-slate-900 dark:text-slate-100">{target.taskLabel}</strong>{' '}
          بنقرة سريعة لأن وضع الإلزام مُفعّل. ابدأ جلسة تركيز مقفلة لإتمامها، أو أكّد بصدق
          أنك أنجزتها ورقياً بالفعل.
        </p>

        <button
          type="button"
          onClick={() => onStartLockForTarget(target)}
          className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-extrabold text-slate-950 transition-colors hover:bg-amber-400"
        >
          <Lock className="h-4 w-4" aria-hidden="true" />
          <span>ابدأ جلسة إلزام الآن ({Math.min(180, target.durationMinutes)} دقيقة)</span>
        </button>

        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
          <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={honestConfirmed}
              onChange={(e) => setHonestConfirmed(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded accent-emerald-500"
            />
            <span>أقرّ بصدق أنني درست هذه المهمة فعلياً على الورق وأريد تسجيلها مكتملة الآن.</span>
          </label>
          <button
            type="button"
            disabled={!honestConfirmed}
            onClick={() => onOverrideCheck(target)}
            className="mt-3 inline-flex min-h-[38px] w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            تسجيل كمكتملة (إنجاز ورقي مؤكد)
          </button>
        </div>
      </div>
    </div>
  );
}
