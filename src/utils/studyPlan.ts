import type {
  AppPhase,
  BlockFilter,
  ChapterMasteryLevel,
  EffectiveStudyBlock,
  EffectiveStudyDay,
  GradeSimulatorState,
  HubTab,
  IntensiveReviewState,
  IntensiveRoundId,
  MistakeEntry,
  PersistedStudyState,
  PostMidYearState,
  SchoolExam,
  SixthSubjectId,
  StudyBlockTemplate,
  StudyLockState,
  TimerPreset,
} from '../types/study';

export const PLAN_START_DATE = '2026-12-16';
export const TARGET_EXAM_DATE = '2027-01-27';
export const TARGET_EXAM_ISO_DATETIME = '2027-01-27T08:00:00';
export const ORIGINAL_RESERVE_DAYS = 1;
export const MAX_RESERVE_DAYS = 1;
export const RESERVE_START_BASE_DATE = '2027-01-27';
export const STORAGE_KEY = 'study_blocks_tracker_v1';
export const CURRENT_SCHEDULE_REVISION = 2;

export const TIMER_PRESETS: TimerPreset[] = [
  { id: '50-10', label: '50 / 10 (تركيز عميق)', focusMinutes: 50, breakMinutes: 10 },
  { id: '25-5', label: '25 / 5 (بومودورو قياسي)', focusMinutes: 25, breakMinutes: 5 },
  { id: '45-15', label: '45 / 15 (متوازن)', focusMinutes: 45, breakMinutes: 15 },
];

export const SCHOOL_EXAMS: SchoolExam[] = [
  {
    id: 'exam-en',
    date: '2026-12-19',
    title: 'امتحان مدرسي: قواعد إنكليزي',
    subject: 'الإنكليزي',
  },
  {
    id: 'exam-math',
    date: '2026-12-27',
    title: 'امتحان مدرسي: رياضيات',
    subject: 'الرياضيات',
  },
  {
    id: 'exam-chem',
    date: '2026-12-29',
    title: 'امتحان مدرسي: كيمياء (مؤجل)',
    subject: 'الكيمياء',
  },
  {
    id: 'exam-phys',
    date: '2026-12-31',
    title: 'امتحان مدرسي: فيزياء',
    subject: 'الفيزياء',
  },
];

export const STUDY_BLOCKS: StudyBlockTemplate[] = [
  {
    id: 'block-1',
    order: 1,
    title: 'بلوك 1: الإنكليزي',
    durationLabel: '3 أيام متواصلة',
    color: 'sky',
    days: [
      {
        id: 'd-1',
        blockId: 'block-1',
        baseDate: '2026-12-16',
        dayNumberInBlock: 1,
        title: 'إملاء + أدب (يوم 2 بالخطة)',
        details: 'مراجعة الإملاء والقطع الأدبية المقررة.',
      },
      {
        id: 'd-2',
        blockId: 'block-1',
        baseDate: '2026-12-17',
        dayNumberInBlock: 2,
        title: 'توصيلات + إسقاطات + إنشاء (يوم 3 بالخطة)',
        details: 'تدريب شامل على التوصيلات والإسقاطات وحفظ الإنشاءات.',
      },
      {
        id: 'd-3',
        blockId: 'block-1',
        baseDate: '2026-12-18',
        dayNumberInBlock: 3,
        title: 'قواعد + قطع ونصوص (تحضير مباشر لامتحان باجر)',
        details: 'تركيز مكثف على القواعد والقطع الخارجية استعداداً لامتحان الغد.',
      },
    ],
  },
  {
    id: 'block-2',
    order: 2,
    title: 'بلوك 2: الكيمياء',
    subtitle: '7 أيام سابقة + 3 أيام إنقاذ (28/12 و10/1–11/1 متّصلان)',
    durationLabel: '10 أيام (3 للإنقاذ)',
    color: 'emerald',
    days: [
      {
        id: 'd-4',
        blockId: 'block-2',
        baseDate: '2026-12-19',
        dayNumberInBlock: 1,
        title: 'بعد الامتحان: يوم 1 كيمياء (كلاميات ومسائل ف1 وف2)',
        details: 'الانطلاق بعد امتحان قواعد الإنكليزي بدراسة كلاميات ومسائل الفصل الأول والثاني.',
      },
      {
        id: 'd-5',
        blockId: 'block-2',
        baseDate: '2026-12-20',
        dayNumberInBlock: 2,
        title: 'يوم 2 كيمياء (10 محاضرات)',
        details: 'إنجاز 10 محاضرات متتالية مع تدوين الملاحظات المهمة.',
        counterMax: 10,
        counterLabel: 'محاضرة',
      },
      {
        id: 'd-6',
        blockId: 'block-2',
        baseDate: '2026-12-21',
        dayNumberInBlock: 3,
        title: 'يوم 3 كيمياء (8 محاضرات)',
        details: 'إنجاز 8 محاضرات وحل تمارين التطبيقات.',
        counterMax: 8,
        counterLabel: 'محاضرة',
      },
      {
        id: 'd-7',
        blockId: 'block-2',
        baseDate: '2026-12-22',
        dayNumberInBlock: 4,
        title: 'يوم 4 كيمياء (8 محاضرات)',
        details: 'تأجل امتحان الكيمياء إلى الثلاثاء 29/12 — إكمال 8 محاضرات ضمن الخطة.',
        counterMax: 8,
        counterLabel: 'محاضرة',
      },
      {
        id: 'd-8',
        blockId: 'block-2',
        baseDate: '2026-12-23',
        dayNumberInBlock: 5,
        title: 'يوم 5 كيمياء (8 محاضرات)',
        details: 'إكمال 8 محاضرات وحل مسائل الفصول المتقدمة.',
        counterMax: 8,
        counterLabel: 'محاضرة',
      },
      {
        id: 'd-chem-extra-1',
        blockId: 'block-2',
        baseDate: '2026-12-24',
        dayNumberInBlock: 6,
        title: 'يوم 6 كيمياء (يوم إضافي 1 — بعد التأجيل)',
        details: 'يوم دراسي إضافي لتثبيت المسائل وتقوية الفصول المتبقية بعد تأجيل الامتحانات.',
      },
      {
        id: 'd-chem-extra-2',
        blockId: 'block-2',
        baseDate: '2026-12-25',
        dayNumberInBlock: 7,
        title: 'يوم 7 كيمياء (يوم إضافي 2 — ختام الكيمياء)',
        details: 'ختام مادة الكيمياء بالكامل وتثبيت المسائل الوزارية.',
      },
      {
        id: 'd-chem-rescue-1',
        blockId: 'block-2',
        baseDate: '2026-12-28',
        dayNumberInBlock: 8,
        title: 'يوم إنقاذ 1 كيمياء (تحضير مباشر لامتحان باجر)',
        details: 'التركيز على الأساسيات الثابتة وأهم المسائل الوزارية المكررة للفصول الداخلة في امتحان الثلاثاء 29/12 (مأخوذ من الفيزياء).',
      },
      {
        id: 'd-chem-rescue-2',
        blockId: 'block-2',
        baseDate: '2027-01-10',
        dayNumberInBlock: 9,
        title: 'يوم إنقاذ 2 كيمياء (متّصل — استكمال الفصول)',
        details: 'استكمال مادة الكيمياء مباشرةً بعد الرياضيات وتغطية الفصول والمحاضرات المتبقية بهدوء (مأخوذ من الأحياء).',
      },
      {
        id: 'd-chem-rescue-3',
        blockId: 'block-2',
        baseDate: '2027-01-11',
        dayNumberInBlock: 10,
        title: 'يوم إنقاذ 3 كيمياء (متّصل — ختام الكيمياء)',
        details: 'ختام الكيمياء وتثبيت القوانين والمسائل الوزارية قبل الانطلاق في الإسلامية والأحياء (مأخوذ من العربي).',
      },
    ],
  },
  {
    id: 'block-3',
    order: 3,
    title: 'بلوك 3: الرياضيات',
    subtitle: '3 أيام أصلية + يومان من الاحتياط · يُستكمل بعد الفيزياء',
    durationLabel: '5 أيام',
    color: 'amber',
    days: [
      {
        id: 'd-9',
        blockId: 'block-3',
        baseDate: '2026-12-26',
        dayNumberInBlock: 1,
        title: 'يوم 1 (فصل أول وفصل ثاني — قبل امتحان الغد)',
        details: 'مراجعة وحل تمارين الفصل الأول والفصل الثاني تحضيراً لامتحان الرياضيات غداً.',
      },
      {
        id: 'd-10',
        blockId: 'block-3',
        baseDate: '2027-01-06',
        dayNumberInBlock: 2,
        title: 'يوم 2 (فصل ثالث — استكمال بعد الفيزياء)',
        details: 'استئناف الرياضيات بعد إنهاء بلوك الفيزياء بدراسة قواعد ومبرهنات ومسائل الفصل الثالث.',
      },
      {
        id: 'd-11',
        blockId: 'block-3',
        baseDate: '2027-01-07',
        dayNumberInBlock: 3,
        title: 'يوم 3 (تكملة فصل ثالث + تمارين شاملة)',
        details: 'إنهاء الفصل الثالث وحل التمارين الشاملة.',
      },
      {
        id: 'd-math-extra-1',
        blockId: 'block-3',
        baseDate: '2027-01-08',
        dayNumberInBlock: 4,
        title: 'يوم 4 (يوم إضافي 1 — من الاحتياط)',
        details: 'يوم دراسي إضافي لتعزيز وتثبيت مواضيع الرياضيات.',
      },
      {
        id: 'd-math-extra-2',
        blockId: 'block-3',
        baseDate: '2027-01-09',
        dayNumberInBlock: 5,
        title: 'يوم 5 (يوم إضافي 2 — ختام الرياضيات)',
        details: 'يوم دراسي إضافي لختام الرياضيات وحل المسائل والأسئلة الوزارية.',
      },
    ],
  },
  {
    id: 'block-rest',
    order: 4,
    title: 'يوم استراحة واختبار',
    durationLabel: 'يوم واحد',
    color: 'rose',
    days: [
      {
        id: 'd-12',
        blockId: 'block-rest',
        baseDate: '2026-12-27',
        dayNumberInBlock: 1,
        title: 'امتحان رياضيات + استراحة لبقية اليوم',
        details: 'تأدية الامتحان المدرسي في الرياضيات ثم استراحة ذهنية كاملة والتهيؤ ليوم إنقاذ الكيمياء غداً.',
        isRestOrExamOnly: true,
      },
    ],
  },
  {
    id: 'block-4',
    order: 5,
    title: 'بلوك 4: الفيزياء',
    subtitle: '27 محاضرة · 7 أيام أصلية + يوم إضافي (بعد نقل يوم لإنقاذ الكيمياء)',
    durationLabel: '8 أيام متواصلة',
    color: 'indigo',
    days: [
      {
        id: 'd-13',
        blockId: 'block-4',
        baseDate: '2026-12-29',
        dayNumberInBlock: 1,
        title: 'يوم 1 (بعد امتحان الكيمياء: كلاميات ف1 وف2 + مسائل الأول)',
        details: 'أداء امتحان الكيمياء المدرسي (المؤجل من 22/12) ثم الانطلاق بكلاميات الفصل الأول والثاني مع مسائل الأول.',
      },
      {
        id: 'd-14',
        blockId: 'block-4',
        baseDate: '2026-12-30',
        dayNumberInBlock: 2,
        title: 'يوم 2 (مسائل الثاني - 3 محاضرات + تحضير لامتحان الغد)',
        details: 'التركيز على مسائل الفصل الثاني عبر 3 محاضرات أساسية ومراجعة مركزة استعداداً لامتحان الفيزياء المدرسي غداً.',
        counterMax: 3,
        counterLabel: 'محاضرة',
      },
      {
        id: 'd-15',
        blockId: 'block-4',
        baseDate: '2026-12-31',
        dayNumberInBlock: 3,
        title: 'يوم 3 (المحاضرات اليومية — بعد امتحان الفيزياء)',
        details: 'أداء امتحان الفيزياء المدرسي ثم مواصلة حصة المحاضرات اليومية.',
      },
      {
        id: 'd-16',
        blockId: 'block-4',
        baseDate: '2027-01-01',
        dayNumberInBlock: 4,
        title: 'يوم 4 (المحاضرات اليومية)',
        details: 'مواصلة جدول المحاضرات اليومية وحل الأسئلة الوزارية.',
      },
      {
        id: 'd-17',
        blockId: 'block-4',
        baseDate: '2027-01-02',
        dayNumberInBlock: 5,
        title: 'يوم 5 (المحاضرات اليومية)',
        details: 'إتمام حصة المحاضرات اليومية والمراجعة المرحلية.',
      },
      {
        id: 'd-18',
        blockId: 'block-4',
        baseDate: '2027-01-03',
        dayNumberInBlock: 6,
        title: 'يوم 6 (المحاضرات اليومية)',
        details: 'مواصلة المحاضرات اليومية وحل المسائل الوزارية.',
      },
      {
        id: 'd-19',
        blockId: 'block-4',
        baseDate: '2027-01-04',
        dayNumberInBlock: 7,
        title: 'يوم 7 (المحاضرات اليومية والمراجعة)',
        details: 'إتمام المحاضرات اليومية وتثبيت القوانين والمسائل الأساسية.',
      },
      {
        id: 'd-phys-extra-1',
        blockId: 'block-4',
        baseDate: '2027-01-05',
        dayNumberInBlock: 8,
        title: 'يوم 8 (يوم إضافي — ختام الفيزياء)',
        details: 'ختام مادة الفيزياء ومراجعة القوانين والمسائل الشاملة قبل استكمال الرياضيات.',
      },
    ],
  },
  {
    id: 'block-5',
    order: 6,
    title: 'بلوك 5: الإسلامية',
    durationLabel: 'يومان متواصلان',
    color: 'teal',
    days: [
      {
        id: 'd-20',
        blockId: 'block-5',
        baseDate: '2027-01-12',
        dayNumberInBlock: 1,
        title: 'يوم 1 (وحدة أولى)',
        details: 'دراسة الوحدة الأولى من التربية الإسلامية بالكامل.',
      },
      {
        id: 'd-21',
        blockId: 'block-5',
        baseDate: '2027-01-13',
        dayNumberInBlock: 2,
        title: 'يوم 2 (وحدة ثانية والاقتصاد)',
        details: 'إتمام الوحدة الثانية وموضوع الاقتصاد وتثبيت الحفظ.',
      },
    ],
  },
  {
    id: 'block-6',
    order: 7,
    title: 'بلوك 6: الأحياء',
    subtitle: '25 محاضرة + 4 زيادة · 7 أيام أصلية + يوم إضافي (بعد نقل يوم لإنقاذ الكيمياء)',
    durationLabel: '8 أيام متواصلة',
    color: 'lime',
    days: [
      {
        id: 'd-22',
        blockId: 'block-6',
        baseDate: '2027-01-14',
        dayNumberInBlock: 1,
        title: 'يوم 1 (فصل 1 وفصل 2)',
        details: 'انطلاقة الأحياء بمراجعة الفصل الأول والثاني.',
      },
      {
        id: 'd-23',
        blockId: 'block-6',
        baseDate: '2027-01-15',
        dayNumberInBlock: 2,
        title: 'يوم 2 (تكملة فصل 1 وفصل 2)',
        details: 'إكمال جميع مواضيع ورسومات الفصل الأول والثاني.',
      },
      {
        id: 'd-24',
        blockId: 'block-6',
        baseDate: '2027-01-16',
        dayNumberInBlock: 3,
        title: 'يوم 3 (فصل 3)',
        details: 'البدء بدراسة الفصل الثالث (الجزء الأول).',
      },
      {
        id: 'd-25',
        blockId: 'block-6',
        baseDate: '2027-01-17',
        dayNumberInBlock: 4,
        title: 'يوم 4 (فصل 3)',
        details: 'مواصلة محاضرات الفصل الثالث وتلخيص المقارنات.',
      },
      {
        id: 'd-26',
        blockId: 'block-6',
        baseDate: '2027-01-18',
        dayNumberInBlock: 5,
        title: 'يوم 5 (فصل 3)',
        details: 'تغطية المواضيع المتقدمة في الفصل الثالث.',
      },
      {
        id: 'd-27',
        blockId: 'block-6',
        baseDate: '2027-01-19',
        dayNumberInBlock: 6,
        title: 'يوم 6 (ختام فصل 3)',
        details: 'ختام الفصل الثالث ومراجعة الرسوم والتعاليل.',
      },
      {
        id: 'd-28',
        blockId: 'block-6',
        baseDate: '2027-01-20',
        dayNumberInBlock: 7,
        title: 'يوم 7 (تغطية الـ 4 محاضرات الزيادة + تثبيت المادة)',
        details: 'إنجاز المحاضرات الأربع الإضافية وتثبيت المادة كاملة.',
        counterMax: 4,
        counterLabel: 'محاضرة زيادة',
      },
      {
        id: 'd-bio-extra-1',
        blockId: 'block-6',
        baseDate: '2027-01-21',
        dayNumberInBlock: 8,
        title: 'يوم 8 (يوم إضافي — ختام الأحياء)',
        details: 'ختام مادة الأحياء ومراجعة شاملة لجميع الفصول والأسئلة الوزارية.',
      },
    ],
  },
  {
    id: 'block-7',
    order: 8,
    title: 'بلوك 7: العربي',
    subtitle: '3 أيام أصلية + يومان إضافيان (بعد نقل يوم لإنقاذ الكيمياء)',
    durationLabel: '5 أيام متواصلة',
    color: 'orange',
    days: [
      {
        id: 'd-29',
        blockId: 'block-7',
        baseDate: '2027-01-22',
        dayNumberInBlock: 1,
        title: 'يوم 1 (مراجعة نفي وتقديم وتأخير)',
        details: 'مراجعة أسلوب النفي وأسلوب التقديم والتأخير مع الشواهد.',
      },
      {
        id: 'd-30',
        blockId: 'block-7',
        baseDate: '2027-01-23',
        dayNumberInBlock: 2,
        title: 'يوم 2 (استفهام + 10 أوراق أدب)',
        details: 'مراجعة أسلوب الاستفهام وحفظ 10 أوراق أدب.',
        counterMax: 10,
        counterLabel: 'ورقة أدب',
      },
      {
        id: 'd-31',
        blockId: 'block-7',
        baseDate: '2027-01-24',
        dayNumberInBlock: 3,
        title: 'يوم 3 (الموضوع المتبقي + 10 أوراق أدب)',
        details: 'إنهاء الموضوع المتبقي في القواعد مع 10 أوراق أدب.',
        counterMax: 10,
        counterLabel: 'ورقة أدب',
      },
      {
        id: 'd-ar-extra-1',
        blockId: 'block-7',
        baseDate: '2027-01-25',
        dayNumberInBlock: 4,
        title: 'يوم 4 (يوم إضافي 1 — من الاحتياط)',
        details: 'يوم دراسي إضافي لتثبيت قواعد العربي ومراجعة الأدب.',
      },
      {
        id: 'd-ar-extra-2',
        blockId: 'block-7',
        baseDate: '2027-01-26',
        dayNumberInBlock: 5,
        title: 'يوم 5 (يوم إضافي 2 — ختام العربي)',
        details: 'ختام العربي وحل الأسئلة الوزارية والمراجعة النهائية قبل يوم الختام والامتحانات.',
      },
    ],
  },
];

const WEEKDAYS_AR = [
  'الأحد',
  'الاثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
];

export function parseIsoDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function formatIsoDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getLocalTodayIso(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(dateStr: string, days: number): string {
  const date = parseIsoDate(dateStr);
  date.setUTCDate(date.getUTCDate() + days);
  return formatIsoDate(date);
}

export function diffDaysIso(laterIso: string, earlierIso: string): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  const diff = parseIsoDate(laterIso).getTime() - parseIsoDate(earlierIso).getTime();
  return Math.round(diff / msPerDay);
}

export function getWeekdayAr(dateStr: string): string {
  const date = parseIsoDate(dateStr);
  return WEEKDAYS_AR[date.getUTCDay()];
}

export function formatShortDateAr(dateStr: string): string {
  const [, m, d] = dateStr.split('-');
  return `${Number(d)}/${Number(m)}`;
}

export function createDefaultState(): PersistedStudyState {
  return {
    version: 1,
    scheduleRevision: CURRENT_SCHEDULE_REVISION,
    theme: 'dark',
    completedDays: {},
    counters: {},
    notes: {},
    dayOffsets: {},
    timer: {
      presetId: '50-10',
      mode: 'focus',
      secondsLeft: 50 * 60,
      isRunning: false,
      lastTickAt: null,
      soundEnabled: true,
      linkedBlockId: 'block-1',
      totalFocusMinutes: 0,
      blockFocusMinutes: {},
      sessionsCompleted: 0,
    },
  };
}

export function getBufferDaysUsed(dayOffsets: Record<string, number>): number {
  const values = Object.values(dayOffsets);
  if (values.length === 0) return 0;
  return Math.min(MAX_RESERVE_DAYS, Math.max(0, ...values));
}

export function buildEffectiveSchedule(state: PersistedStudyState): {
  blocks: EffectiveStudyBlock[];
  reserveBlock: EffectiveStudyBlock;
  allDays: EffectiveStudyDay[];
  bufferDaysUsed: number;
  remainingReserveDays: number;
} {
  const examByDate = new Map<string, SchoolExam>();
  for (const exam of SCHOOL_EXAMS) {
    examByDate.set(exam.date, exam);
  }

  const allDays: EffectiveStudyDay[] = [];

  const blocks: EffectiveStudyBlock[] = STUDY_BLOCKS.map((block) => {
    const days: EffectiveStudyDay[] = block.days.map((day) => {
      const shiftedByDays = Math.min(
        MAX_RESERVE_DAYS,
        Math.max(0, state.dayOffsets[day.id] ?? 0)
      );
      const effectiveDate = addDaysIso(day.baseDate, shiftedByDays);
      const completed = Boolean(state.completedDays[day.id]);
      const maxCounter = day.counterMax ?? 0;
      const rawCounter = state.counters[day.id] ?? 0;
      const counterValue = Math.min(maxCounter, Math.max(0, rawCounter));
      const note = state.notes[day.id] ?? '';

      const effectiveDay: EffectiveStudyDay = {
        ...day,
        effectiveDate,
        shiftedByDays,
        weekdayAr: getWeekdayAr(effectiveDate),
        shortDateAr: formatShortDateAr(effectiveDate),
        schoolExam: examByDate.get(effectiveDate) ?? null,
        completed,
        counterValue,
        note,
      };
      allDays.push(effectiveDay);
      return effectiveDay;
    });

    const completedDaysCount = days.filter((d) => d.completed).length;
    const totalDaysCount = days.length;
    const progressPercent =
      totalDaysCount > 0 ? Math.round((completedDaysCount / totalDaysCount) * 100) : 0;
    const isCompleted = totalDaysCount > 0 && completedDaysCount === totalDaysCount;
    const hasExam = days.some((d) => d.schoolExam !== null);
    const dateRangeLabel = formatBlockDateRanges(days);

    return {
      id: block.id,
      order: block.order,
      title: block.title,
      subtitle: block.subtitle,
      durationLabel: block.durationLabel,
      color: block.color,
      days,
      completedDaysCount,
      totalDaysCount,
      progressPercent,
      isCompleted,
      hasExam,
      dateRangeLabel,
    };
  });

  const bufferDaysUsed = getBufferDaysUsed(state.dayOffsets);
  const remainingReserveDays = Math.max(0, MAX_RESERVE_DAYS - bufferDaysUsed);

  const reserveDays: EffectiveStudyDay[] = [];
  for (let i = 0; i < remainingReserveDays; i++) {
    const dayIndex = bufferDaysUsed + i;
    const effectiveDate = addDaysIso(RESERVE_START_BASE_DATE, dayIndex);
    const id = `reserve-${effectiveDate}`;
    const completed = Boolean(state.completedDays[id]);
    const note = state.notes[id] ?? '';
    const isLastTargetDay = effectiveDate === TARGET_EXAM_DATE;
    const reserveDay: EffectiveStudyDay = {
      id,
      blockId: 'block-reserve',
      baseDate: effectiveDate,
      effectiveDate,
      shiftedByDays: 0,
      dayNumberInBlock: i + 1,
      title: isLastTargetDay
        ? 'يوم مراجعة نهائية + انطلاق امتحانات نصف السنة'
        : `يوم احتياط ومراجعة عامة (${i + 1})`,
      details: 'تعويض أي نقص متبقي ومراجعة شاملة لأول مادة في امتحانات نصف السنة.',
      weekdayAr: getWeekdayAr(effectiveDate),
      shortDateAr: formatShortDateAr(effectiveDate),
      schoolExam: null,
      completed,
      counterValue: 0,
      note,
    };
    reserveDays.push(reserveDay);
    allDays.push(reserveDay);
  }

  const reserveCompleted = reserveDays.filter((d) => d.completed).length;
  const reserveTotal = reserveDays.length;
  const reserveProgress =
    reserveTotal > 0 ? Math.round((reserveCompleted / reserveTotal) * 100) : 100;

  const reserveFirstDate = reserveDays[0]?.shortDateAr ?? '27/1';
  const reserveLastDate = reserveDays[reserveDays.length - 1]?.shortDateAr ?? '27/1';
  const reserveDateRange =
    reserveTotal === 0
      ? 'تم استهلاك يوم الاحتياط (27/1)'
      : reserveTotal === 1
        ? reserveFirstDate
        : `${reserveFirstDate} – ${reserveLastDate}`;

  const reserveBlock: EffectiveStudyBlock = {
    id: 'block-reserve',
    order: 9,
    title: 'فترة الأمان والمراجعة النهائية',
    subtitle:
      remainingReserveDays === 0
        ? 'تم استهلاك يوم الاحتياط المتاح (27/1)'
        : `${remainingReserveDays} ${remainingReserveDays === 1 ? 'يوم متاح (فائض تمديد 27/1)' : 'أيام متاحة'}`,
    durationLabel:
      remainingReserveDays === 0
        ? '0 أيام متبقية'
        : remainingReserveDays === 1
          ? 'يوم احتياط ومراجعة'
          : `${remainingReserveDays} أيام احتياط`,
    color: 'cyan',
    isReserveBlock: true,
    days: reserveDays,
    completedDaysCount: reserveCompleted,
    totalDaysCount: reserveTotal,
    progressPercent: reserveProgress,
    isCompleted: reserveTotal > 0 && reserveCompleted === reserveTotal,
    hasExam: false,
    dateRangeLabel: reserveDateRange,
  };

  allDays.sort((a, b) => a.effectiveDate.localeCompare(b.effectiveDate));

  return {
    blocks,
    reserveBlock,
    allDays,
    bufferDaysUsed,
    remainingReserveDays,
  };
}

export function getOverallProgress(blocks: EffectiveStudyBlock[]): {
  completedDays: number;
  totalDays: number;
  remainingDays: number;
  percent: number;
  completedBlocks: number;
  totalBlocks: number;
} {
  let completedDays = 0;
  let totalDays = 0;
  let completedBlocks = 0;

  for (const block of blocks) {
    completedDays += block.completedDaysCount;
    totalDays += block.totalDaysCount;
    if (block.isCompleted) completedBlocks += 1;
  }

  const remainingDays = Math.max(0, totalDays - completedDays);
  const percent = totalDays > 0 ? Math.round((completedDays / totalDays) * 100) : 0;

  return {
    completedDays,
    totalDays,
    remainingDays,
    percent,
    completedBlocks,
    totalBlocks: blocks.length,
  };
}

export function getNearestUpcomingExam(
  todayIso: string
): { exam: SchoolExam; daysRemaining: number } | null {
  const upcoming = SCHOOL_EXAMS.filter((exam) => exam.date >= todayIso).sort((a, b) =>
    a.date.localeCompare(b.date)
  );
  if (upcoming.length === 0) return null;
  const next = upcoming[0];
  return {
    exam: next,
    daysRemaining: diffDaysIso(next.date, todayIso),
  };
}

export function getCountdownToTarget(
  nowMs: number,
  targetIsoDateTime: string = TARGET_EXAM_ISO_DATETIME
): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isReached: boolean;
} {
  const targetMs = new Date(targetIsoDateTime).getTime();
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isReached: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / (24 * 3600));
  const hours = Math.floor((totalSeconds % (24 * 3600)) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, isReached: false };
}

export function shiftScheduleByOneReserveDay(
  state: PersistedStudyState
): { nextState: PersistedStudyState; shifted: boolean; reason?: string } {
  const { allDays, bufferDaysUsed } = buildEffectiveSchedule(state);
  const coreDays = allDays.filter((d) => d.blockId !== 'block-reserve');
  if (bufferDaysUsed >= MAX_RESERVE_DAYS) {
    return {
      nextState: state,
      shifted: false,
      reason: 'تم استهلاك يوم الاحتياط المتاح (27/1) بالفعل.',
    };
  }

  const firstUncompletedIndex = coreDays.findIndex((d) => !d.completed);
  if (firstUncompletedIndex === -1) {
    return {
      nextState: state,
      shifted: false,
      reason: 'جميع أيام الخطة الأساسية مكتملة بالفعل.',
    };
  }

  const nextOffsets = { ...state.dayOffsets };
  for (let i = firstUncompletedIndex; i < coreDays.length; i++) {
    const day = coreDays[i];
    nextOffsets[day.id] = Math.min(MAX_RESERVE_DAYS, (nextOffsets[day.id] ?? 0) + 1);
  }

  return {
    nextState: {
      ...state,
      dayOffsets: nextOffsets,
    },
    shifted: true,
  };
}

export function clearBacklogToDate(
  state: PersistedStudyState,
  todayIso: string
): { nextState: PersistedStudyState; shiftedDays: number; reason?: string } {
  const { allDays, remainingReserveDays } = buildEffectiveSchedule(state);
  const coreDays = allDays.filter((d) => d.blockId !== 'block-reserve');
  const firstUncompletedIndex = coreDays.findIndex((d) => !d.completed);

  if (firstUncompletedIndex === -1) {
    return {
      nextState: state,
      shiftedDays: 0,
      reason: 'لا يوجد تراكم؛ جميع أيام الخطة مكتملة.',
    };
  }

  const firstUncompleted = coreDays[firstUncompletedIndex];
  const behindBy = diffDaysIso(todayIso, firstUncompleted.effectiveDate);

  if (behindBy <= 0) {
    return {
      nextState: state,
      shiftedDays: 0,
      reason: 'أنت ملتزم بالجدول الزمني ولا يوجد تراكم متأخر قبل اليوم.',
    };
  }

  if (remainingReserveDays <= 0) {
    return {
      nextState: state,
      shiftedDays: 0,
      reason: 'لا توجد أيام احتياط متبقية لتأجيل التراكم.',
    };
  }

  const shiftAmount = Math.min(behindBy, remainingReserveDays);
  const nextOffsets = { ...state.dayOffsets };
  for (let i = firstUncompletedIndex; i < coreDays.length; i++) {
    const day = coreDays[i];
    nextOffsets[day.id] = Math.min(
      MAX_RESERVE_DAYS,
      (nextOffsets[day.id] ?? 0) + shiftAmount
    );
  }

  return {
    nextState: {
      ...state,
      dayOffsets: nextOffsets,
    },
    shiftedDays: shiftAmount,
  };
}

export function filterBlocks(
  blocks: EffectiveStudyBlock[],
  filter: BlockFilter
): EffectiveStudyBlock[] {
  if (filter === 'all') return blocks;
  if (filter === 'completed') return blocks.filter((b) => b.isCompleted);
  if (filter === 'in_progress') return blocks.filter((b) => !b.isCompleted);
  if (filter === 'exams') {
    return blocks
      .filter((b) => b.hasExam)
      .map((b) => ({
        ...b,
        days: b.days.filter((d) => d.schoolExam !== null),
      }));
  }
  return blocks;
}

function formatBlockDateRanges(days: EffectiveStudyDay[]): string {
  if (days.length === 0) return '';
  if (days.length === 1) return days[0].shortDateAr;

  const segments: { start: EffectiveStudyDay; end: EffectiveStudyDay }[] = [];
  let start = days[0];
  let end = days[0];

  for (let i = 1; i < days.length; i++) {
    const curr = days[i];
    if (diffDaysIso(curr.effectiveDate, end.effectiveDate) === 1) {
      end = curr;
    } else {
      segments.push({ start, end });
      start = curr;
      end = curr;
    }
  }
  segments.push({ start, end });

  return segments
    .map((seg) =>
      seg.start.effectiveDate === seg.end.effectiveDate
        ? seg.start.shortDateAr
        : `${seg.start.shortDateAr} – ${seg.end.shortDateAr}`
    )
    .join(' · ');
}

export function reconcileTimerState(
  timer: PersistedStudyState['timer'],
  nowMs: number = Date.now()
): PersistedStudyState['timer'] {
  if (!timer.isRunning || !timer.lastTickAt || !Number.isFinite(timer.lastTickAt)) {
    return {
      ...timer,
      isRunning: false,
      lastTickAt: null,
    };
  }

  const elapsedSeconds = Math.floor((nowMs - timer.lastTickAt) / 1000);
  if (elapsedSeconds <= 0) {
    return {
      ...timer,
      lastTickAt: nowMs,
    };
  }

  if (elapsedSeconds < timer.secondsLeft) {
    return {
      ...timer,
      secondsLeft: timer.secondsLeft - elapsedSeconds,
      isRunning: true,
      lastTickAt: nowMs,
    };
  }

  // The active phase finished while the tab was closed
  const preset =
    TIMER_PRESETS.find((p) => p.id === timer.presetId) ?? TIMER_PRESETS[0];

  if (timer.mode === 'focus') {
    const addedMinutes = preset.focusMinutes;
    const blockId = timer.linkedBlockId;
    return {
      ...timer,
      mode: 'break',
      secondsLeft: preset.breakMinutes * 60,
      isRunning: false,
      lastTickAt: null,
      totalFocusMinutes: timer.totalFocusMinutes + addedMinutes,
      sessionsCompleted: timer.sessionsCompleted + 1,
      blockFocusMinutes: {
        ...timer.blockFocusMinutes,
        [blockId]: (timer.blockFocusMinutes[blockId] ?? 0) + addedMinutes,
      },
    };
  }

  return {
    ...timer,
    mode: 'focus',
    secondsLeft: preset.focusMinutes * 60,
    isRunning: false,
    lastTickAt: null,
  };
}

export function validateAndParseBackup(
  rawJson: string,
  options?: { resumeTimer?: boolean; nowMs?: number }
): PersistedStudyState | null {
  try {
    const parsed = JSON.parse(rawJson) as Partial<PersistedStudyState>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (typeof parsed.completedDays !== 'object' || parsed.completedDays === null) {
      return null;
    }

    const defaults = createDefaultState();
    const validFilters: BlockFilter[] = ['all', 'in_progress', 'completed', 'exams'];
    const rawTimer =
      parsed.timer && typeof parsed.timer === 'object'
        ? {
            ...defaults.timer,
            ...parsed.timer,
            blockFocusMinutes:
              parsed.timer.blockFocusMinutes &&
              typeof parsed.timer.blockFocusMinutes === 'object'
                ? { ...parsed.timer.blockFocusMinutes }
                : {},
          }
        : defaults.timer;

    const timer = options?.resumeTimer
      ? reconcileTimerState(rawTimer, options.nowMs ?? Date.now())
      : { ...rawTimer, isRunning: false, lastTickAt: null };

    const validHubTabs: HubTab[] = ['curriculum', 'mistakes', 'formulas', 'gpa'];
    const validMastery: ChapterMasteryLevel[] = [
      'not_started',
      'first_pass',
      'past_papers',
      'mastered',
    ];
    const cleanMastery: Record<string, ChapterMasteryLevel> = {};
    if (parsed.chapterMastery && typeof parsed.chapterMastery === 'object') {
      for (const [k, v] of Object.entries(parsed.chapterMastery)) {
        if (validMastery.includes(v as ChapterMasteryLevel)) {
          cleanMastery[k] = v as ChapterMasteryLevel;
        }
      }
    }

    const cleanMistakes: MistakeEntry[] = Array.isArray(parsed.mistakes)
      ? parsed.mistakes.filter(
          (m): m is MistakeEntry =>
            !!m &&
            typeof m === 'object' &&
            typeof m.id === 'string' &&
            typeof m.question === 'string' &&
            typeof m.solution === 'string'
        )
      : [];

    const subjectKeys: SixthSubjectId[] = [
      'physics',
      'chemistry',
      'math',
      'biology',
      'arabic',
      'english',
      'islamic',
    ];
    let cleanGpa: GradeSimulatorState | undefined;
    if (
      parsed.gradeSimulator &&
      typeof parsed.gradeSimulator === 'object' &&
      parsed.gradeSimulator.scores &&
      typeof parsed.gradeSimulator.scores === 'object'
    ) {
      const scores = {} as Record<SixthSubjectId, number>;
      for (const sid of subjectKeys) {
        const val = Number(parsed.gradeSimulator.scores[sid]);
        scores[sid] = Number.isFinite(val) ? Math.min(100, Math.max(0, Math.round(val))) : 95;
      }
      const target = Number(parsed.gradeSimulator.targetAverage);
      cleanGpa = {
        targetAverage: Number.isFinite(target) ? Math.min(100, Math.max(50, target)) : 98.63,
        scores,
      };
    }

    const validPhases: AppPhase[] = ['midyear', 'post_midyear', 'intensive', 'vault'];
    const activePhase: AppPhase =
      parsed.activePhase && validPhases.includes(parsed.activePhase)
        ? parsed.activePhase
        : 'midyear';

    let cleanPostMidYear: PostMidYearState | undefined;
    if (parsed.postMidYear && typeof parsed.postMidYear === 'object') {
      const pmy = parsed.postMidYear as Partial<PostMidYearState>;
      const checkedByDate: Record<string, boolean> = {};
      if (pmy.checkedByDate && typeof pmy.checkedByDate === 'object') {
        for (const [k, v] of Object.entries(pmy.checkedByDate)) {
          checkedByDate[k] = Boolean(v);
        }
      }
      const notesByDate: Record<string, string> = {};
      if (pmy.notesByDate && typeof pmy.notesByDate === 'object') {
        for (const [k, v] of Object.entries(pmy.notesByDate)) {
          if (typeof v === 'string') notesByDate[k] = v;
        }
      }
      const weekNum = Number(pmy.selectedWeekNumber);
      cleanPostMidYear = {
        selectedWeekNumber:
          Number.isFinite(weekNum) && weekNum >= 1 && weekNum <= 8
            ? Math.floor(weekNum)
            : 1,
        checkedByDate,
        notesByDate,
        wedThuTime:
          typeof pmy.wedThuTime === 'string' && pmy.wedThuTime.trim()
            ? pmy.wedThuTime
            : 'من 9 إلى 11 ص',
        friSatTime:
          typeof pmy.friSatTime === 'string' && pmy.friSatTime.trim()
            ? pmy.friSatTime
            : 'من 4 إلى 7 م',
      };
    }

    const validRounds: ('all' | IntensiveRoundId)[] = ['all', 'round1', 'round2', 'final'];
    const validSubjects: ('all' | SixthSubjectId | 'buffer')[] = [
      'all',
      'buffer',
      ...subjectKeys,
    ];
    let cleanIntensive: IntensiveReviewState | undefined;
    if (parsed.intensiveReview && typeof parsed.intensiveReview === 'object') {
      const ir = parsed.intensiveReview;
      const completedDays: Record<string, boolean> = {};
      if (ir.completedDays && typeof ir.completedDays === 'object') {
        for (const [k, v] of Object.entries(ir.completedDays)) {
          completedDays[k] = Boolean(v);
        }
      }
      const notes: Record<string, string> = {};
      if (ir.notes && typeof ir.notes === 'object') {
        for (const [k, v] of Object.entries(ir.notes)) {
          if (typeof v === 'string') notes[k] = v;
        }
      }
      const solvedPapers: Record<string, number> = {};
      if (ir.solvedPapers && typeof ir.solvedPapers === 'object') {
        for (const [k, v] of Object.entries(ir.solvedPapers)) {
          const n = Number(v);
          if (Number.isFinite(n) && n >= 0) solvedPapers[k] = Math.floor(n);
        }
      }
      const completedSlots: Record<string, boolean> = {};
      if (ir.completedSlots && typeof ir.completedSlots === 'object') {
        for (const [k, v] of Object.entries(ir.completedSlots)) {
          completedSlots[k] = Boolean(v);
        }
      }
      const validFilterModes: ('all' | 'mock_exams' | 'remaining')[] = [
        'all',
        'mock_exams',
        'remaining',
      ];
      cleanIntensive = {
        completedDays,
        completedSlots,
        notes,
        solvedPapers,
        lastRoundFilter:
          ir.lastRoundFilter && validRounds.includes(ir.lastRoundFilter)
            ? ir.lastRoundFilter
            : 'all',
        lastSubjectFilter:
          ir.lastSubjectFilter && validSubjects.includes(ir.lastSubjectFilter)
            ? ir.lastSubjectFilter
            : 'all',
        lastFilterMode:
          ir.lastFilterMode && validFilterModes.includes(ir.lastFilterMode)
            ? ir.lastFilterMode
            : 'all',
      };
    }

    let cleanStudyLock: StudyLockState | undefined;
    if (parsed.studyLock && typeof parsed.studyLock === 'object') {
      const sl = parsed.studyLock as Partial<StudyLockState>;
      const numRecord = (src: unknown): Record<string, number> => {
        const out: Record<string, number> = {};
        if (src && typeof src === 'object') {
          for (const [k, v] of Object.entries(src as Record<string, unknown>)) {
            const n = Number(v);
            if (Number.isFinite(n) && n >= 0) out[k] = Math.floor(n);
          }
        }
        return out;
      };

      const dailyTarget = Number(sl.dailyTargetMinutes);
      const maxViol = Number(sl.maxViolations);
      const streak = Number(sl.streakDays);
      let activeSession: StudyLockState['activeSession'] = null;

      if (options?.resumeTimer && sl.activeSession && typeof sl.activeSession === 'object') {
        const s = sl.activeSession as StudyLockState['activeSession'];
        if (
          s &&
          typeof s.id === 'string' &&
          Number.isFinite(s.secondsLeft) &&
          Number.isFinite(s.lastTickAtMs)
        ) {
          const nowMs = options.nowMs ?? Date.now();
          let secondsLeft = Math.max(0, Math.floor(s.secondsLeft));
          let status: 'active' | 'completed' | 'broken' =
            s.status === 'completed' || s.status === 'broken' ? s.status : 'active';
          if (status === 'active' && !s.isPaused) {
            const elapsed = Math.floor((nowMs - s.lastTickAtMs) / 1000);
            if (elapsed > 0) {
              secondsLeft = Math.max(0, secondsLeft - elapsed);
              if (secondsLeft === 0) status = 'completed';
            }
          }
          activeSession = {
            ...s,
            secondsLeft,
            status,
            lastTickAtMs: nowMs,
          };
        }
      }

      cleanStudyLock = {
        requireLockForCheck:
          typeof sl.requireLockForCheck === 'boolean' ? sl.requireLockForCheck : true,
        dailyTargetMinutes:
          Number.isFinite(dailyTarget) && dailyTarget >= 60 && dailyTarget <= 960
            ? Math.floor(dailyTarget)
            : 480,
        maxViolations:
          Number.isFinite(maxViol) && maxViol >= 1 && maxViol <= 5
            ? Math.floor(maxViol)
            : 3,
        soundAlarmEnabled:
          typeof sl.soundAlarmEnabled === 'boolean' ? sl.soundAlarmEnabled : true,
        activeSession,
        focusedMinutesByDate: numRecord(sl.focusedMinutesByDate),
        completedSessionsByDate: numRecord(sl.completedSessionsByDate),
        brokenSessionsByDate: numRecord(sl.brokenSessionsByDate),
        violationsByDate: numRecord(sl.violationsByDate),
        streakDays: Number.isFinite(streak) && streak >= 0 ? Math.floor(streak) : 0,
        lastStreakDate: typeof sl.lastStreakDate === 'string' ? sl.lastStreakDate : null,
        logs: Array.isArray(sl.logs)
          ? sl.logs
              .filter(
                (entry) =>
                  entry &&
                  typeof entry === 'object' &&
                  typeof entry.id === 'string' &&
                  typeof entry.dateIso === 'string'
              )
              .slice(0, 60)
          : [],
      };
    }

    const savedRevision =
      typeof parsed.scheduleRevision === 'number' && Number.isFinite(parsed.scheduleRevision)
        ? parsed.scheduleRevision
        : 1;
    const rawDayOffsets =
      parsed.dayOffsets && typeof parsed.dayOffsets === 'object'
        ? { ...parsed.dayOffsets }
        : {};
    // Clear stale pre-rescue (+1) offsets once so restructured dates (27/12 exam, 28/12 & 10/1–11/1 Chemistry rescue) never collide
    const migratedDayOffsets =
      savedRevision < CURRENT_SCHEDULE_REVISION ? {} : rawDayOffsets;

    return {
      version: 1,
      scheduleRevision: CURRENT_SCHEDULE_REVISION,
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      activePhase,
      completedDays: { ...parsed.completedDays },
      counters:
        parsed.counters && typeof parsed.counters === 'object' ? { ...parsed.counters } : {},
      notes: parsed.notes && typeof parsed.notes === 'object' ? { ...parsed.notes } : {},
      dayOffsets: migratedDayOffsets,
      timer,
      lastSelectedDayId:
        typeof parsed.lastSelectedDayId === 'string' ? parsed.lastSelectedDayId : undefined,
      lastFilter:
        parsed.lastFilter && validFilters.includes(parsed.lastFilter)
          ? parsed.lastFilter
          : undefined,
      lastScrollY:
        typeof parsed.lastScrollY === 'number' &&
        Number.isFinite(parsed.lastScrollY) &&
        parsed.lastScrollY >= 0
          ? parsed.lastScrollY
          : undefined,
      lastUpdatedAt:
        typeof parsed.lastUpdatedAt === 'string' ? parsed.lastUpdatedAt : undefined,
      chapterMastery: cleanMastery,
      mistakes: cleanMistakes,
      gradeSimulator: cleanGpa,
      lastHubTab:
        parsed.lastHubTab && validHubTabs.includes(parsed.lastHubTab)
          ? parsed.lastHubTab
          : undefined,
      postMidYear: cleanPostMidYear,
      intensiveReview: cleanIntensive,
      studyLock: cleanStudyLock,
    };
  } catch {
    return null;
  }
}
