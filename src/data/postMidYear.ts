import type { PostMidYearDaySchedule } from '../types/study';

export const POST_MIDYEAR_IMAGE_PATH = '/assets/aistudio/IMG_1953_9c723189.jpeg';
export const POST_MIDYEAR_START_DATE = '2027-02-08';
export const POST_MIDYEAR_END_DATE = '2027-04-01';

export const DEFAULT_MATH_TIMES = {
  wedThuTime: 'من 9 إلى 11 ص',
  friSatTime: 'من 4 إلى 7 م',
} as const;

export const POST_MIDYEAR_SCHEDULE: PostMidYearDaySchedule[] = [
  {
    id: 'sun',
    weekdayAr: 'الأحد',
    items: [
      { id: 'phys', label: 'فيزياء' },
      { id: 'bio', label: 'أحياء' },
      { id: 'en', label: 'إنكليزي (E)' },
      { id: 'islamic', label: 'إسلامية' },
    ],
  },
  {
    id: 'mon',
    weekdayAr: 'الاثنين',
    items: [
      { id: 'phys', label: 'فيزياء' },
      { id: 'bio', label: 'أحياء' },
      { id: 'chem', label: 'كيمياء' },
      { id: 'grammar', label: 'قواعد' },
    ],
  },
  {
    id: 'tue',
    weekdayAr: 'الثلاثاء',
    items: [
      { id: 'phys', label: 'فيزياء' },
      { id: 'bio', label: 'أحياء' },
      { id: 'en', label: 'إنكليزي (E)' },
      { id: 'lit', label: 'أدب' },
    ],
  },
  {
    id: 'wed',
    weekdayAr: 'الأربعاء',
    mathTimeKey: 'wedThuTime',
    items: [
      { id: 'phys', label: 'فيزياء' },
      { id: 'chem', label: 'كيمياء' },
      { id: 'bio', label: 'أحياء' },
      { id: 'math', label: 'درس رياضيات', isMathExtra: true },
    ],
  },
  {
    id: 'thu',
    weekdayAr: 'الخميس',
    mathTimeKey: 'wedThuTime',
    items: [
      { id: 'phys', label: 'فيزياء' },
      { id: 'bio', label: 'أحياء' },
      { id: 'lit', label: 'أدب' },
      { id: 'islamic', label: 'إسلامية' },
      { id: 'math', label: 'درس رياضيات', isMathExtra: true },
    ],
  },
  {
    id: 'fri',
    weekdayAr: 'الجمعة',
    isReviewDay: true,
    mathTimeKey: 'friSatTime',
    items: [
      { id: 'review', label: 'مراجعة شاملة' },
      { id: 'lit', label: 'أدب' },
      { id: 'chem', label: 'كيمياء', isRedHighlight: true },
      { id: 'grammar', label: 'قواعد', isRedHighlight: true },
      { id: 'math', label: 'درس رياضيات', isMathExtra: true },
    ],
  },
  {
    id: 'sat',
    weekdayAr: 'السبت',
    mathTimeKey: 'friSatTime',
    items: [
      { id: 'phys', label: 'فيزياء' },
      { id: 'en', label: 'إنكليزي (E)' },
      { id: 'chem', label: 'كيمياء' },
      { id: 'grammar', label: 'قواعد' },
      { id: 'math', label: 'درس رياضيات', isMathExtra: true },
    ],
  },
];
