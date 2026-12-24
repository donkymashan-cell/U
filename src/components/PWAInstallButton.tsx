import { Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'topbar' | 'footer';
}

export function PWAInstallButton({ variant = 'topbar' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Hide completely once installed as a standalone app
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const buttonLabel = isInstallable ? 'تثبيت' : isIOS ? 'تثبيت للآيباد' : 'تثبيت التطبيق';

  const triggerButton =
    variant === 'footer' ? (
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 font-semibold text-sky-600 underline underline-offset-4 transition-colors hover:text-sky-500 dark:text-sky-400 dark:hover:text-sky-300"
      >
        <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
        <span>تثبيت التطبيق على الآيباد (Safari)</span>
      </button>
    ) : isInstallable || isIOS ? (
      <button
        type="button"
        onClick={handleClick}
        aria-label={buttonLabel}
        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-2.5 py-1.5 text-xs font-bold text-sky-700 transition-colors hover:bg-sky-500/20 dark:border-sky-400/40 dark:bg-sky-500/15 dark:text-sky-300 dark:hover:bg-sky-500/25 whitespace-nowrap shrink-0"
      >
        <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">{isInstallable ? 'تثبيت' : 'للآيباد'}</span>
      </button>
    ) : null;

  return (
    <>
      {triggerButton}

      {showGuide &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-guide-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            onClick={() => setShowGuide(false)}
          >
            <div
              className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 text-right shadow-2xl dark:border-slate-700 dark:bg-[#121824]"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <img
                  src="/apple-touch-icon.png"
                  alt="أيقونة تطبيق خطة السادس"
                  className="h-11 w-11 rounded-xl border border-slate-200 dark:border-slate-700"
                />
                <div>
                  <h2
                    id="pwa-guide-title"
                    className="font-display text-base font-extrabold text-slate-900 dark:text-slate-50"
                  >
                    تثبيت «خطة السادس» على الآيباد
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    يعمل بملء الشاشة وبدون إنترنت (PWA)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="إغلاق نافذة شرح التثبيت"
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <ol className="mt-5 space-y-3 text-sm text-slate-700 dark:text-slate-200">
              <li className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                <span className="font-mono-num flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-500/15 text-xs font-bold text-sky-600 dark:text-sky-400">
                  1
                </span>
                <span>
                  افتح رابط التطبيق في متصفح <strong>Safari</strong> على الآيباد (أو الآيفون).
                </span>
              </li>
              <li className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                <span className="font-mono-num flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-500/15 text-xs font-bold text-sky-600 dark:text-sky-400">
                  2
                </span>
                <span className="flex flex-wrap items-center gap-1">
                  اضغط زر <strong>المشاركة</strong>
                  <Share className="inline h-4 w-4 text-sky-500" aria-hidden="true" />
                  أعلى الشاشة (أو أسفلها في الآيفون).
                </span>
              </li>
              <li className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                <span className="font-mono-num flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-500/15 text-xs font-bold text-sky-600 dark:text-sky-400">
                  3
                </span>
                <span className="flex flex-wrap items-center gap-1">
                  اختر <strong>إضافة إلى الشاشة الرئيسية</strong>
                  <PlusSquare className="inline h-4 w-4 text-emerald-500" aria-hidden="true" />
                  ثم اضغط <strong>إضافة</strong>.
                </span>
              </li>
            </ol>

            <p className="mt-4 rounded-lg bg-emerald-500/10 px-3 py-2 text-xs leading-relaxed text-emerald-700 dark:text-emerald-300">
              يُحفظ التقدم تلقائياً على جهازك ويعمل التطبيق حتى عند انقطاع الإنترنت، ولا يحتاج أي
              شهادة توقيع أو إعادة تثبيت.
            </p>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-4 inline-flex min-h-[42px] w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
            >
              فهمت، إغلاق
            </button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
