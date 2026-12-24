import { Award, X } from 'lucide-react';

interface CelebrationOverlayProps {
  completedBlockTitle: string | null;
  onClose: () => void;
}

const CONFETTI_PIECES = Array.from({ length: 28 }).map((_, idx) => ({
  id: idx,
  left: `${(idx * 3.7 + 4) % 94}%`,
  delay: `${(idx % 7) * 0.08}s`,
  color: [
    'bg-sky-400',
    'bg-emerald-400',
    'bg-amber-400',
    'bg-rose-400',
    'bg-indigo-400',
    'bg-cyan-400',
  ][idx % 6],
}));

export function CelebrationOverlay({
  completedBlockTitle,
  onClose,
}: CelebrationOverlayProps) {
  if (!completedBlockTitle) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="celebration-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
    >
      {/* Confetti Burst */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        {CONFETTI_PIECES.map((piece) => (
          <span
            key={piece.id}
            className={`confetti-piece absolute top-0 h-3 w-2 rounded-xs ${piece.color}`}
            style={{ left: piece.left, animationDelay: piece.delay }}
          />
        ))}
      </div>

      <div className="relative w-full max-w-md rounded-2xl border border-emerald-300 bg-white p-6 text-center shadow-xl dark:border-emerald-500/40 dark:bg-[#121824]">
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق رسالة التهنئة"
          className="absolute left-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
          <Award className="h-8 w-8" aria-hidden="true" />
        </div>

        <h3
          id="celebration-title"
          className="mt-4 font-display text-xl font-extrabold text-slate-900 dark:text-slate-50"
        >
          إنجاز رائع! اكتمل البلوك بنجاح
        </h3>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          لقد أتممت <span className="font-bold text-emerald-600 dark:text-emerald-400">{completedBlockTitle}</span> بالكامل. خطوة قوية وثابتة نحو التفوق في امتحانات نصف السنة.
        </p>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 inline-flex min-h-[42px] w-full items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
        >
          مواصلة الخطة الدراسية
        </button>
      </div>
    </div>
  );
}
