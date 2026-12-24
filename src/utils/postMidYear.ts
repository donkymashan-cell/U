import {
  DEFAULT_MATH_TIMES,
  POST_MIDYEAR_END_DATE,
  POST_MIDYEAR_SCHEDULE,
  POST_MIDYEAR_START_DATE,
} from '../data/postMidYear';
import type {
  PostMidYearDayId,
  PostMidYearDaySchedule,
  PostMidYearState,
  PostMidYearWeek,
} from '../types/study';
import { addDaysIso, formatShortDateAr, parseIsoDate } from './studyPlan';

const DAY_INDEX_TO_ID: PostMidYearDayId[] = [
  'sun',
  'mon',
  'tue',
  'wed',
  'thu',
  'fri',
  'sat',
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

export function createDefaultPostMidYearState(): PostMidYearState {
  return {
    selectedWeekNumber: 1,
    checkedByDate: {},
    notesByDate: {},
    wedThuTime: DEFAULT_MATH_TIMES.wedThuTime,
    friSatTime: DEFAULT_MATH_TIMES.friSatTime,
  };
}

export function getPostMidYearDateItemKey(isoDate: string, itemId: string): string {
  return `${isoDate}:${itemId}`;
}

export function getPostMidYearDayIdForDate(isoDate: string): PostMidYearDayId {
  const date = parseIsoDate(isoDate);
  return DAY_INDEX_TO_ID[date.getUTCDay()] ?? 'sun';
}

export function buildPostMidYearWeeks(
  startIso: string = POST_MIDYEAR_START_DATE,
  endIso: string = POST_MIDYEAR_END_DATE
): PostMidYearWeek[] {
  const weeks: PostMidYearWeek[] = [];
  let cursor = startIso;
  let currentDates: PostMidYearWeek['dates'] = [];
  let weekNumber = 1;

  while (cursor <= endIso) {
    const dayIndex = parseIsoDate(cursor).getUTCDay();
    currentDates.push({
      isoDate: cursor,
      dayId: DAY_INDEX_TO_ID[dayIndex] ?? 'sun',
      weekdayAr: WEEKDAYS_AR[dayIndex] ?? 'الأحد',
      shortDateAr: formatShortDateAr(cursor),
    });

    // End week every 7 days or on the final date
    if (currentDates.length === 7 || cursor === endIso) {
      weeks.push({
        weekNumber,
        startDate: currentDates[0].isoDate,
        endDate: currentDates[currentDates.length - 1].isoDate,
        dates: currentDates,
      });
      currentDates = [];
      weekNumber += 1;
    }

    cursor = addDaysIso(cursor, 1);
  }

  return weeks;
}

export function getPostMidYearScheduleMap(
  schedule: PostMidYearDaySchedule[] = POST_MIDYEAR_SCHEDULE
): Record<PostMidYearDayId, PostMidYearDaySchedule> {
  const map = {} as Record<PostMidYearDayId, PostMidYearDaySchedule>;
  for (const day of schedule) {
    map[day.id] = day;
  }
  return map;
}

export function getPostMidYearDayProgress(
  state: PostMidYearState,
  isoDate: string,
  daySchedule: PostMidYearDaySchedule
): {
  checkedCount: number;
  totalCount: number;
  percent: number;
  isCompleted: boolean;
} {
  let checkedCount = 0;
  for (const item of daySchedule.items) {
    if (state.checkedByDate[getPostMidYearDateItemKey(isoDate, item.id)]) {
      checkedCount += 1;
    }
  }
  const totalCount = daySchedule.items.length;
  return {
    checkedCount,
    totalCount,
    percent: totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0,
    isCompleted: totalCount > 0 && checkedCount === totalCount,
  };
}

export function getPostMidYearWeekProgress(
  state: PostMidYearState,
  week: PostMidYearWeek,
  schedule: PostMidYearDaySchedule[] = POST_MIDYEAR_SCHEDULE
): {
  checkedCount: number;
  totalCount: number;
  percent: number;
  completedDays: number;
  totalDays: number;
} {
  const map = getPostMidYearScheduleMap(schedule);
  let checkedCount = 0;
  let totalCount = 0;
  let completedDays = 0;

  for (const entry of week.dates) {
    const day = map[entry.dayId];
    const p = getPostMidYearDayProgress(state, entry.isoDate, day);
    checkedCount += p.checkedCount;
    totalCount += p.totalCount;
    if (p.isCompleted) completedDays += 1;
  }

  return {
    checkedCount,
    totalCount,
    percent: totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0,
    completedDays,
    totalDays: week.dates.length,
  };
}

export function getPostMidYearOverallProgress(
  state: PostMidYearState,
  weeks: PostMidYearWeek[] = buildPostMidYearWeeks(),
  schedule: PostMidYearDaySchedule[] = POST_MIDYEAR_SCHEDULE
): {
  checkedCount: number;
  totalCount: number;
  percent: number;
  completedDays: number;
  totalDays: number;
  completedWeeks: number;
  totalWeeks: number;
} {
  let checkedCount = 0;
  let totalCount = 0;
  let completedDays = 0;
  let totalDays = 0;
  let completedWeeks = 0;

  for (const week of weeks) {
    const wp = getPostMidYearWeekProgress(state, week, schedule);
    checkedCount += wp.checkedCount;
    totalCount += wp.totalCount;
    completedDays += wp.completedDays;
    totalDays += wp.totalDays;
    if (wp.totalCount > 0 && wp.checkedCount === wp.totalCount) {
      completedWeeks += 1;
    }
  }

  return {
    checkedCount,
    totalCount,
    percent: totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0,
    completedDays,
    totalDays,
    completedWeeks,
    totalWeeks: weeks.length,
  };
}

export function toggleAllDateItems(
  state: PostMidYearState,
  isoDate: string,
  dayId: PostMidYearDayId,
  schedule: PostMidYearDaySchedule[] = POST_MIDYEAR_SCHEDULE
): PostMidYearState {
  const day = schedule.find((d) => d.id === dayId);
  if (!day) return state;

  const allChecked = day.items.every((item) =>
    Boolean(state.checkedByDate[getPostMidYearDateItemKey(isoDate, item.id)])
  );
  const nextChecked = { ...state.checkedByDate };
  for (const item of day.items) {
    nextChecked[getPostMidYearDateItemKey(isoDate, item.id)] = !allChecked;
  }

  return {
    ...state,
    checkedByDate: nextChecked,
  };
}

export function getMathTimeForDay(
  state: PostMidYearState,
  day: PostMidYearDaySchedule
): string | null {
  if (!day.mathTimeKey) return null;
  return state[day.mathTimeKey];
}

export function findDefaultPostMidYearWeekNumber(
  todayIso: string,
  weeks: PostMidYearWeek[]
): number {
  const match = weeks.find(
    (w) => todayIso >= w.startDate && todayIso <= w.endDate
  );
  return match?.weekNumber ?? 1;
}
