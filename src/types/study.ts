export type SubjectColorKey =
  | 'sky'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'indigo'
  | 'teal'
  | 'lime'
  | 'orange'
  | 'cyan';

export interface SchoolExam {
  id: string;
  date: string; // YYYY-MM-DD (fixed calendar date)
  title: string;
  subject: string;
}

export interface StudyDayTemplate {
  id: string;
  blockId: string;
  baseDate: string; // YYYY-MM-DD
  dayNumberInBlock: number;
  title: string;
  details: string;
  counterMax?: number;
  counterLabel?: string;
  isRestOrExamOnly?: boolean;
}

export interface StudyBlockTemplate {
  id: string;
  order: number;
  title: string;
  subtitle?: string;
  durationLabel: string;
  color: SubjectColorKey;
  isReserveBlock?: boolean;
  days: StudyDayTemplate[];
}

export interface EffectiveStudyDay extends StudyDayTemplate {
  effectiveDate: string;
  shiftedByDays: number;
  weekdayAr: string;
  shortDateAr: string;
  schoolExam: SchoolExam | null;
  completed: boolean;
  counterValue: number;
  note: string;
}

export interface EffectiveStudyBlock extends Omit<StudyBlockTemplate, 'days'> {
  days: EffectiveStudyDay[];
  completedDaysCount: number;
  totalDaysCount: number;
  progressPercent: number;
  isCompleted: boolean;
  hasExam: boolean;
  dateRangeLabel: string;
}

export type BlockFilter = 'all' | 'in_progress' | 'completed' | 'exams';

export interface TimerPreset {
  id: '50-10' | '25-5' | '45-15';
  label: string;
  focusMinutes: number;
  breakMinutes: number;
}

export interface TimerState {
  presetId: TimerPreset['id'];
  mode: 'focus' | 'break';
  secondsLeft: number;
  isRunning: boolean;
  lastTickAt?: number | null;
  soundEnabled: boolean;
  linkedBlockId: string;
  totalFocusMinutes: number;
  blockFocusMinutes: Record<string, number>;
  sessionsCompleted: number;
}

export type HubTab = 'curriculum' | 'mistakes' | 'formulas' | 'gpa';

export type ChapterMasteryLevel =
  | 'not_started'
  | 'first_pass'
  | 'past_papers'
  | 'mastered';

export type SixthSubjectId =
  | 'physics'
  | 'chemistry'
  | 'math'
  | 'biology'
  | 'arabic'
  | 'english'
  | 'islamic';

export interface CurriculumChapter {
  id: string;
  subjectId: SixthSubjectId;
  title: string;
  approxWeight: number;
  inMidYear: boolean;
  note?: string;
}

export interface SubjectCurriculum {
  id: SixthSubjectId;
  label: string;
  color: SubjectColorKey;
  chapters: CurriculumChapter[];
}

export type MistakeCategory =
  | 'problem'
  | 'concept'
  | 'ministerial_trap'
  | 'memorization'
  | 'drawing';

export interface MistakeEntry {
  id: string;
  subjectId: SixthSubjectId;
  category: MistakeCategory;
  question: string;
  solution: string;
  stage: 0 | 1 | 2 | 3; // 3 = mastered
  dueDate: string; // YYYY-MM-DD
  createdAt: string;
}

export interface FormulaEntry {
  id: string;
  subjectId: 'physics' | 'chemistry' | 'math';
  chapter: string;
  title: string;
  expression: string;
  notes: string;
  trap?: string;
}

export interface GradeSimulatorState {
  targetAverage: number;
  scores: Record<SixthSubjectId, number>;
}

export type AppPhase = 'midyear' | 'post_midyear' | 'intensive' | 'vault';

export type PostMidYearDayId = 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';

export interface PostMidYearDayItem {
  id: string;
  label: string;
  isMathExtra?: boolean;
  isRedHighlight?: boolean;
}

export interface PostMidYearDaySchedule {
  id: PostMidYearDayId;
  weekdayAr: string;
  items: PostMidYearDayItem[];
  isReviewDay?: boolean;
  mathTimeKey?: 'wedThuTime' | 'friSatTime';
}

export interface PostMidYearWeek {
  weekNumber: number;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  dates: {
    isoDate: string;
    dayId: PostMidYearDayId;
    weekdayAr: string;
    shortDateAr: string;
  }[];
}

export interface PostMidYearState {
  selectedWeekNumber: number;
  checkedByDate: Record<string, boolean>; // `${YYYY-MM-DD}:${itemId}`
  notesByDate: Record<string, string>; // `${YYYY-MM-DD}`
  wedThuTime: string;
  friSatTime: string;
}

export type IntensiveRoundId = 'round1' | 'round2' | 'final';

export type StudySlotPeriod = 'fajr' | 'morning' | 'afternoon' | 'evening';

export interface IntensiveDaySlot {
  id: string;
  period: StudySlotPeriod;
  timeRange: string;
  label: string;
  durationMinutes: number;
  kind: 'memorize' | 'practice' | 'ministerial' | 'exam' | 'review';
}

export interface IntensiveReviewDayTemplate {
  id: string;
  date: string; // YYYY-MM-DD
  roundId: IntensiveRoundId;
  subjectId: SixthSubjectId | 'buffer';
  subjectLabel: string;
  color: SubjectColorKey;
  title: string;
  details: string;
  targetHours: number;
  isMockExam?: boolean;
  isBufferDay?: boolean;
  targetPapers?: number;
  slots: IntensiveDaySlot[];
}

export interface IntensiveReviewState {
  completedDays: Record<string, boolean>;
  completedSlots: Record<string, boolean>; // `${dayId}:${slotId}`
  notes: Record<string, string>;
  solvedPapers: Record<string, number>;
  lastRoundFilter?: 'all' | IntensiveRoundId;
  lastSubjectFilter?: 'all' | SixthSubjectId | 'buffer';
  lastFilterMode?: 'all' | 'mock_exams' | 'remaining';
}

export interface ActiveStudyLockSession {
  id: string;
  startedAtMs: number;
  durationMinutes: number;
  secondsLeft: number;
  lastTickAtMs: number;
  subjectLabel: string;
  taskLabel: string;
  dayId?: string;
  slotId?: string;
  violations: number;
  maxViolations: number;
  isPaused: boolean;
  pausedSecondsLeft: number;
  emergencyPauseUsed: boolean;
  status: 'active' | 'completed' | 'broken';
  lastViolationAtMs?: number | null;
}

export interface StudyLockLogEntry {
  id: string;
  dateIso: string;
  startedAtIso: string;
  durationMinutes: number;
  subjectLabel: string;
  taskLabel: string;
  status: 'completed' | 'broken';
  violations: number;
  reason?: string;
}

export interface StudyLockState {
  requireLockForCheck: boolean;
  dailyTargetMinutes: number;
  maxViolations: number;
  soundAlarmEnabled: boolean;
  activeSession: ActiveStudyLockSession | null;
  focusedMinutesByDate: Record<string, number>;
  completedSessionsByDate: Record<string, number>;
  brokenSessionsByDate: Record<string, number>;
  violationsByDate: Record<string, number>;
  streakDays: number;
  lastStreakDate: string | null;
  logs: StudyLockLogEntry[];
}

export interface MinisterialExamRef {
  dateLabel: string;
  weekdayAr: string;
  subject: string;
  note?: string;
}

export interface PersistedStudyState {
  version: number;
  scheduleRevision?: number;
  theme: 'dark' | 'light';
  activePhase?: AppPhase;
  completedDays: Record<string, boolean>;
  counters: Record<string, number>;
  notes: Record<string, string>;
  dayOffsets: Record<string, number>;
  timer: TimerState;
  lastSelectedDayId?: string;
  lastFilter?: BlockFilter;
  lastScrollY?: number;
  lastUpdatedAt?: string;
  chapterMastery?: Record<string, ChapterMasteryLevel>;
  mistakes?: MistakeEntry[];
  gradeSimulator?: GradeSimulatorState;
  lastHubTab?: HubTab;
  postMidYear?: PostMidYearState;
  intensiveReview?: IntensiveReviewState;
  studyLock?: StudyLockState;
}
