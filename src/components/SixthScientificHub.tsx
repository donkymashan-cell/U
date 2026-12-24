import {
  AlertTriangle,
  BookOpenCheck,
  Calculator,
  Check,
  FlaskConical,
  Lightbulb,
  NotebookPen,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  FORMULA_REFERENCE,
  GPA_PRESETS,
  MASTERY_META,
  MISTAKE_CATEGORY_LABELS,
  SIXTH_EXAM_TIPS,
  STUDENT_COLLEGE_GOAL,
  SUBJECT_CURRICULUM,
  SUBJECT_LABELS,
} from '../data/sixthScientific';
import type {
  ChapterMasteryLevel,
  GradeSimulatorState,
  HubTab,
  MistakeCategory,
  MistakeEntry,
  SixthSubjectId,
} from '../types/study';
import {
  SIXTH_SUBJECT_IDS,
  calculateCurriculumReadiness,
  calculateGpaSummary,
  getDueMistakesCount,
} from '../utils/sixthScientific';
import { formatShortDateAr } from '../utils/studyPlan';
import { SUBJECT_COLORS } from '../utils/themeTokens';

interface SixthScientificHubProps {
  todayIso: string;
  activeTab: HubTab;
  onChangeTab: (tab: HubTab) => void;
  chapterMastery: Record<string, ChapterMasteryLevel>;
  onCycleChapterMastery: (chapterId: string) => void;
  mistakes: MistakeEntry[];
  onAddMistake: (entry: Omit<MistakeEntry, 'id' | 'stage' | 'dueDate' | 'createdAt'>) => void;
  onReviewMistake: (id: string, remembered: boolean) => void;
  onDeleteMistake: (id: string) => void;
  gradeSimulator: GradeSimulatorState;
  onUpdateGradeSimulator: (next: GradeSimulatorState) => void;
}

const STAGE_LABELS: Record<0 | 1 | 2 | 3, string> = {
  0: 'جديد / أعد المراجعة',
  1: 'مراجعة ثانية (+3 أيام)',
  2: 'مراجعة ثالثة (+7 أيام)',
  3: 'متقن تماماً',
};

export function SixthScientificHub({
  todayIso,
  activeTab,
  onChangeTab,
  chapterMastery,
  onCycleChapterMastery,
  mistakes,
  onAddMistake,
  onReviewMistake,
  onDeleteMistake,
  gradeSimulator,
  onUpdateGradeSimulator,
}: SixthScientificHubProps) {
  // Curriculum sub-state
  const [midYearOnly, setMidYearOnly] = useState(true);

  // Mistake Log sub-state
  const [mistakeFilter, setMistakeFilter] = useState<'due' | 'all' | 'mastered'>('due');
  const [mistakeSubjectFilter, setMistakeSubjectFilter] = useState<'all' | SixthSubjectId>('all');
  const [mistakeSearch, setMistakeSearch] = useState('');
  const [newSubject, setNewSubject] = useState<SixthSubjectId>('physics');
  const [newCategory, setNewCategory] = useState<MistakeCategory>('problem');
  const [newQuestion, setNewQuestion] = useState('');
  const [newSolution, setNewSolution] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Formulas sub-state
  const [formulaSubject, setFormulaSubject] = useState<'all' | 'physics' | 'chemistry' | 'math'>(
    'all'
  );
  const [formulaSearch, setFormulaSearch] = useState('');

  const readiness = useMemo(
    () => calculateCurriculumReadiness(SUBJECT_CURRICULUM, chapterMastery, midYearOnly),
    [chapterMastery, midYearOnly]
  );

  const dueMistakesCount = useMemo(
    () => getDueMistakesCount(mistakes, todayIso),
    [mistakes, todayIso]
  );

  const filteredMistakes = useMemo(() => {
    const q = mistakeSearch.trim().toLowerCase();
    return mistakes
      .filter((m) => {
        if (mistakeFilter === 'due' && !(m.stage < 3 && m.dueDate <= todayIso)) return false;
        if (mistakeFilter === 'mastered' && m.stage < 3) return false;
        if (mistakeSubjectFilter !== 'all' && m.subjectId !== mistakeSubjectFilter) return false;
        if (q) {
          return (
            m.question.toLowerCase().includes(q) ||
            m.solution.toLowerCase().includes(q) ||
            SUBJECT_LABELS[m.subjectId].toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [mistakes, mistakeFilter, mistakeSubjectFilter, mistakeSearch, todayIso]);

  const filteredFormulas = useMemo(() => {
    const q = formulaSearch.trim().toLowerCase();
    return FORMULA_REFERENCE.filter((f) => {
      if (formulaSubject !== 'all' && f.subjectId !== formulaSubject) return false;
      if (q) {
        return (
          f.title.toLowerCase().includes(q) ||
          f.chapter.toLowerCase().includes(q) ||
          f.expression.toLowerCase().includes(q) ||
          f.notes.toLowerCase().includes(q) ||
          (f.trap?.toLowerCase().includes(q) ?? false)
        );
      }
      return true;
    });
  }, [formulaSubject, formulaSearch]);

  const gpaSummary = useMemo(
    () => calculateGpaSummary(gradeSimulator.scores, gradeSimulator.targetAverage),
    [gradeSimulator]
  );

  const handleSubmitMistake = (e: React.FormEvent) => {
    e.preventDefault();
    const q = newQuestion.trim();
    const s = newSolution.trim();
    if (!q || !s) {
      setFormError('يرجى كتابة نص الخطأ/السؤال والحل الصحيح معاً.');
      return;
    }
    setFormError(null);
    onAddMistake({
      subjectId: newSubject,
      category: newCategory,
      question: q,
      solution: s,
    });
    setNewQuestion('');
    setNewSolution('');
  };

  const tabs: { id: HubTab; label: string; icon: typeof BookOpenCheck; count?: number }[] = [
    { id: 'curriculum', label: 'الفصول ووزن الدرجات', icon: BookOpenCheck },
    { id: 'mistakes', label: 'دفتر الأخطاء', icon: NotebookPen, count: dueMistakesCount },
    { id: 'formulas', label: 'القوانين والفخاخ', icon: FlaskConical },
    { id: 'gpa', label: 'حاسبة المعدل', icon: Calculator },
  ];

  return (
    <section id="sixth-hub" aria-labelledby="sixth-hub-heading" className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2
            id="sixth-hub-heading"
            className="font-display text-xl font-bold text-slate-900 dark:text-slate-50"
          >
            مركز أدوات السادس العلمي
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            متابعة الفصول حسب الوزن الوزاري، دفتر أخطاء بالمراجعة المتباعدة، ملخص القوانين، وحاسبة المعدل
          </p>
        </div>

        <div
          role="tablist"
          aria-label="أقسام أدوات السادس العلمي"
          className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-[#121824]"
        >
          {tabs.map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onChangeTab(t.id)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t.label}</span>
                {typeof t.count === 'number' && t.count > 0 && (
                  <span
                    className={`font-mono-num text-[11px] font-bold ${
                      isActive ? 'opacity-90' : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    ({t.count})
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1: Weighted Curriculum Mastery */}
      {activeTab === 'curriculum' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121824] sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                الجاهزية الموزونة بالدرجات ({midYearOnly ? 'مادة نصف السنة' : 'المنهج الوزاري الكامل'})
              </div>
              <div className="flex items-baseline gap-3">
                <span className="font-mono-num text-3xl font-bold text-slate-900 dark:text-slate-50">
                  {readiness.overallPercent}%
                </span>
                <span className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                  {readiness.masteredChapters} / {readiness.totalChapters} فصل متقن تماماً
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                اضغط على حالة أي فصل للتبديل: لم يبدأ ← قراءة أولى ← حل وزاريات ← متقن
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-900/60 shrink-0">
              <button
                type="button"
                onClick={() => setMidYearOnly(true)}
                className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  midYearOnly
                    ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                نصف السنة فقط
              </button>
              <button
                type="button"
                onClick={() => setMidYearOnly(false)}
                className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  !midYearOnly
                    ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                المنهج الكامل
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {SUBJECT_CURRICULUM.map((subject) => {
              const colorStyle = SUBJECT_COLORS[subject.color];
              const stats = readiness.bySubject.find((s) => s.subjectId === subject.id)!;
              const visibleChapters = midYearOnly
                ? subject.chapters.filter((ch) => ch.inMidYear)
                : subject.chapters;

              return (
                <div
                  key={subject.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#121824]"
                >
                  <div className={`h-1 w-full ${colorStyle.topBar}`} />
                  <div className="p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                        {subject.label}
                      </h3>
                      <span className="font-mono-num text-sm font-bold text-slate-800 dark:text-slate-100">
                        {stats.percent}%
                      </span>
                    </div>

                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-[width] duration-300 ${colorStyle.progressFill}`}
                        style={{ width: `${stats.percent}%` }}
                      />
                    </div>

                    <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800/80">
                      {visibleChapters.map((ch) => {
                        const level = chapterMastery[ch.id] ?? 'not_started';
                        const meta = MASTERY_META[level];
                        return (
                          <li
                            key={ch.id}
                            className="flex items-center justify-between gap-3 py-2.5"
                          >
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-slate-800 dark:text-slate-100">
                                {ch.title}
                              </div>
                              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-slate-500 dark:text-slate-400">
                                <span className="tabular-nums">~{ch.approxWeight} درجة</span>
                                {ch.note && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className={colorStyle.accentText}>{ch.note}</span>
                                  </>
                                )}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => onCycleChapterMastery(ch.id)}
                              aria-label={`تغيير حالة إتقان ${ch.title} (الحالية: ${meta.label})`}
                              className={`min-h-[34px] shrink-0 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${meta.badgeClass}`}
                            >
                              {meta.label}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Concise Iraqi Top-Student Tips Strip */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121824]">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
              <Lightbulb className="h-4 w-4 text-amber-500 shrink-0" aria-hidden="true" />
              <span>خلاصة طرق أوائل السادس العلمي للمراجعة</span>
            </div>
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {SIXTH_EXAM_TIPS.map((tip, i) => (
                <li
                  key={i}
                  className="rounded-lg border border-slate-100 bg-slate-50/80 p-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300"
                >
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Tab 2: Smart Mistake Log & Spaced Repetition */}
      {activeTab === 'mistakes' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Add Mistake Form */}
          <form
            onSubmit={handleSubmitMistake}
            className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121824] lg:col-span-4"
          >
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
              إضافة خطأ جديد لدفتر المراجعة
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              يُجدول كل خطأ تلقائياً بنظام التكرار المتباعد (+1 يوم، +3 أيام، +7 أيام، ثم متقن).
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="mistake-subject"
                  className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300"
                >
                  المادة
                </label>
                <select
                  id="mistake-subject"
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value as SixthSubjectId)}
                  className="min-h-[38px] w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100"
                >
                  {SIXTH_SUBJECT_IDS.map((id) => (
                    <option key={id} value={id}>
                      {SUBJECT_LABELS[id]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="mistake-category"
                  className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300"
                >
                  نوع الخطأ
                </label>
                <select
                  id="mistake-category"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as MistakeCategory)}
                  className="min-h-[38px] w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100"
                >
                  {(Object.keys(MISTAKE_CATEGORY_LABELS) as MistakeCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {MISTAKE_CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="mistake-question"
                className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300"
              >
                السؤال أو موضع الخطأ
              </label>
              <textarea
                id="mistake-question"
                rows={2}
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                placeholder="مثال: خلطت بين قانون فرق الجهد لمتسعة متصلة أم مفصولة..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>

            <div>
              <label
                htmlFor="mistake-solution"
                className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300"
              >
                الحل أو القاعدة الصحيحة
              </label>
              <textarea
                id="mistake-solution"
                rows={2}
                value={newSolution}
                onChange={(e) => setNewSolution(e.target.value)}
                placeholder="مثال: المفصولة Q ثابتة و ΔV يقل؛ المتصلة ΔV ثابت و Q تزداد..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>حفظ في دفتر الأخطاء</span>
            </button>
          </form>

          {/* Mistakes List */}
          <div className="space-y-4 lg:col-span-8">
            <div className="flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#121824] sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'due' as const, label: `مستحق اليوم (${dueMistakesCount})` },
                  { id: 'all' as const, label: `الكل (${mistakes.length})` },
                  {
                    id: 'mastered' as const,
                    label: `المتقنة (${mistakes.filter((m) => m.stage === 3).length})`,
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMistakeFilter(opt.id)}
                    className={`min-h-[34px] rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                      mistakeFilter === opt.id
                        ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="تصفية الأخطاء حسب المادة"
                  value={mistakeSubjectFilter}
                  onChange={(e) =>
                    setMistakeSubjectFilter(e.target.value as 'all' | SixthSubjectId)
                  }
                  className="min-h-[34px] rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="all">كل المواد</option>
                  {SIXTH_SUBJECT_IDS.map((id) => (
                    <option key={id} value={id}>
                      {SUBJECT_LABELS[id]}
                    </option>
                  ))}
                </select>
                <div className="relative flex-1 sm:w-44">
                  <Search
                    className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    aria-label="بحث في دفتر الأخطاء"
                    value={mistakeSearch}
                    onChange={(e) => setMistakeSearch(e.target.value)}
                    placeholder="ابحث..."
                    className="min-h-[34px] w-full rounded-lg border border-slate-200 bg-slate-50 pr-8 pl-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>
            </div>

            {filteredMistakes.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center dark:border-slate-700 dark:bg-[#121824]">
                <NotebookPen className="h-7 w-7 text-slate-400" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {mistakeFilter === 'due'
                    ? 'لا توجد أخطاء مستحقة للمراجعة اليوم'
                    : 'دفتر الأخطاء فارغ حالياً'}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  سجل كل فكرة خادعة أو خطأ تقع فيه أثناء الحل لتراجعها قبل الامتحان.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredMistakes.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121824]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-800 dark:text-slate-100">
                          {SUBJECT_LABELS[item.subjectId]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{MISTAKE_CATEGORY_LABELS[item.category]}</span>
                        <span aria-hidden="true">·</span>
                        <span>{STAGE_LABELS[item.stage]}</span>
                        {item.stage < 3 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              المراجعة: {formatShortDateAr(item.dueDate)}
                            </span>
                          </>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteMistake(item.id)}
                        aria-label={`حذف الخطأ: ${item.question}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.question}
                    </p>
                    <div className="mt-2 rounded-lg border border-emerald-200/70 bg-emerald-50/70 px-3 py-2 text-xs leading-relaxed text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                      {item.solution}
                    </div>

                    {item.stage < 3 && (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onReviewMistake(item.id, true)}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>تذكرته (جدولة متباعدة)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onReviewMistake(item.id, false)}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>أخطأت مجدداً</span>
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Quick Formulas & Ministerial Traps */}
      {activeTab === 'formulas' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121824] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all' as const, label: 'الكل' },
                { id: 'physics' as const, label: 'الفيزياء' },
                { id: 'chemistry' as const, label: 'الكيمياء' },
                { id: 'math' as const, label: 'الرياضيات' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFormulaSubject(opt.id)}
                  className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    formulaSubject === opt.id
                      ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="relative sm:w-64">
              <Search
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="ابحث في القوانين والملاحظات"
                value={formulaSearch}
                onChange={(e) => setFormulaSearch(e.target.value)}
                placeholder="ابحث (مثلاً: هيس، كبس، فاراداي)..."
                className="min-h-[38px] w-full rounded-lg border border-slate-200 bg-slate-50 pr-9 pl-3 text-xs text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredFormulas.map((f) => {
              const barColor =
                f.subjectId === 'physics'
                  ? 'bg-indigo-500'
                  : f.subjectId === 'chemistry'
                    ? 'bg-emerald-500'
                    : 'bg-amber-500';
              return (
                <article
                  key={f.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#121824]"
                >
                  <div className={`h-1 w-full ${barColor}`} />
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {SUBJECT_LABELS[f.subjectId]} · {f.chapter}
                      </div>
                      <h3 className="mt-1 font-display text-base font-bold text-slate-900 dark:text-slate-50">
                        {f.title}
                      </h3>
                      <div
                        dir="ltr"
                        className="font-mono-num mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-center text-sm font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900/70 dark:text-sky-300"
                      >
                        {f.expression}
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {f.notes}
                      </p>
                    </div>

                    {f.trap && (
                      <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-300/70 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                        <AlertTriangle
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400"
                          aria-hidden="true"
                        />
                        <span>
                          <strong className="font-semibold">فخ وزاري: </strong>
                          {f.trap}
                        </span>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 4: Iraqi 7-Subject Average & Target Simulator */}
      {activeTab === 'gpa' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121824] lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                  حاسبة المعدل التراكمي والهدف (7 مواد)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  جرّب درجاتك المتوقعة لكل مادة لمعرفة المجموع المطلوب للوصول لكلية هدفك
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {GPA_PRESETS.map((p) => (
                  <button
                    key={p.target}
                    type="button"
                    onClick={() =>
                      onUpdateGradeSimulator({
                        ...gradeSimulator,
                        targetAverage: p.target,
                      })
                    }
                    className={`min-h-[32px] rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      gradeSimulator.targetAverage === p.target
                        ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {SIXTH_SUBJECT_IDS.map((subId, idx) => {
                const value = gradeSimulator.scores[subId] ?? 95;
                const isLastOdd = idx === SIXTH_SUBJECT_IDS.length - 1;
                return (
                  <div
                    key={subId}
                    className={`rounded-lg border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50 ${
                      isLastOdd ? 'sm:col-span-2' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor={`gpa-${subId}`}
                        className="text-xs font-semibold text-slate-800 dark:text-slate-100"
                      >
                        {SUBJECT_LABELS[subId]}
                      </label>
                      <span className="font-mono-num text-sm font-bold text-sky-700 dark:text-sky-400">
                        {value}
                      </span>
                    </div>
                    <input
                      id={`gpa-${subId}`}
                      type="range"
                      min={50}
                      max={100}
                      step={1}
                      value={value}
                      onChange={(e) =>
                        onUpdateGradeSimulator({
                          ...gradeSimulator,
                          scores: {
                            ...gradeSimulator.scores,
                            [subId]: Number(e.target.value),
                          },
                        })
                      }
                      className="mt-2 h-2 w-full cursor-pointer accent-sky-600 dark:accent-sky-400"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121824] lg:col-span-4">
            <div className="space-y-4">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">المعدل المتوقع</div>
                <div
                  data-testid="gpa-average"
                  className="font-mono-num mt-1 text-4xl font-extrabold text-slate-900 dark:text-slate-50"
                >
                  {gpaSummary.average.toFixed(2)}%
                </div>
                <div className="mt-1 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                  المجموع: {gpaSummary.total} / {gpaSummary.maxTotal}
                </div>
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full transition-[width] duration-300 ${
                    gpaSummary.gapToTarget <= 0
                      ? 'bg-emerald-500 dark:bg-emerald-400'
                      : 'bg-sky-500 dark:bg-sky-400'
                  }`}
                  style={{ width: `${Math.min(100, gpaSummary.average)}%` }}
                />
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200">
                {gpaSummary.gapToTarget <= 0 ? (
                  <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                    ممتاز! أنت تحقق هدف {gradeSimulator.targetAverage}% بفائض{' '}
                    {Math.abs(gpaSummary.gapToTarget)} درجة.
                  </p>
                ) : (
                  <p>
                    للوصول إلى معدل{' '}
                    <strong className="font-mono-num">{gradeSimulator.targetAverage}%</strong>{' '}
                    (مجموع {gpaSummary.targetTotal}) تحتاج{' '}
                    <strong className="font-mono-num text-amber-600 dark:text-amber-400">
                      {gpaSummary.gapToTarget}
                    </strong>{' '}
                    درجة إضافية موزعة على المواد المتبقية.
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2 text-[11px] text-slate-500 dark:text-slate-400">
              {gradeSimulator.targetAverage === STUDENT_COLLEGE_GOAL.targetAverage && (
                <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-2 font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">
                  هدفك المسجل: {STUDENT_COLLEGE_GOAL.college} ({STUDENT_COLLEGE_GOAL.studyType}) —
                  الحد الأدنى {STUDENT_COLLEGE_GOAL.academicYear}:{' '}
                  {STUDENT_COLLEGE_GOAL.targetAverage}% ({STUDENT_COLLEGE_GOAL.minTotal}/700)
                </p>
              )}
              <p>
                المعدل يُحسب من 700 درجة بدون احتساب إضافات الدور الأول أو اللغة الفرنسية (إن وجدت).
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
