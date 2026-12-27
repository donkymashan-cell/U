import { Lock, Moon, Sun } from 'lucide-react';
import type { AppPhase } from '../types/study';
import { PWAInstallButton } from './PWAInstallButton';

interface TopBarProps {
  theme: 'dark' | 'light';
  activePhase: AppPhase;
  onChangePhase: (phase: AppPhase) => void;
  onToggleTheme: () => void;
  onQuickLock: () => void;
}

const PHASE_ITEMS: { id: AppPhase; label: string }[] = [
  { id: 'midyear', label: 'نصف السنة' },
  { id: 'post_midyear', label: 'ما بعد نصف السنة' },
  { id: 'intensive', label: 'المراجعة المركزة' },
  { id: 'vault', label: 'السبورات' },
];

export function TopBar({
  theme,
  activePhase,
  onChangePhase,
  onToggleTheme,
  onQuickLock,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-[#0B0F17]/90">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:gap-6 lg:px-8">
        {/* Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            onChangePhase('midyear');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
        >
          خطة السادس
        </button>

        {/* Primary Phase Switcher + Shared Tool Links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-5 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          <div
            role="tablist"
            aria-label="مراحل الخطة الدراسية"
            className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-[#121824]"
          >
            {PHASE_ITEMS.map((item) => {
              const isActive = activePhase === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    onChangePhase(item.id);
                    window.scrollTo({ top: 0, behavior: 'instant' });
                  }}
                  className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? item.id === 'post_midyear'
                        ? 'bg-violet-600 text-white'
                        : item.id === 'intensive'
                          ? 'bg-amber-500 text-slate-950'
                          : item.id === 'vault'
                            ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950'
                            : 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {activePhase !== 'vault' && (
            <>
              <a
                href="#study-tools"
                className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 hover:underline underline-offset-8 dark:hover:text-white"
              >
                المؤقت والأمان
              </a>
              <a
                href="#sixth-hub"
                className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 hover:underline underline-offset-8 dark:hover:text-white"
              >
                أدوات السادس
              </a>
            </>
          )}
        </nav>

        {/* Actions: Install PWA + Quick Study Lock + Theme Switch */}
        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton variant="topbar" />

          <button
            type="button"
            onClick={onQuickLock}
            aria-label="بدء جلسة إلزام دراسي سريعة"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-extrabold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap shrink-0"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>اقفل للدراسة</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark' ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي'
            }
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
                <span className="hidden sm:inline">نهاري</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-sky-600" aria-hidden="true" />
                <span className="hidden sm:inline">ليلي</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
