import { SUBJECT_CURRICULUM } from '../data/sixthScientific';
import type { SixthSubjectId, SubjectColorKey } from '../types/study';
import type {
  VaultBackupPayload,
  VaultFilterOptions,
  VaultItemKind,
  VaultItemMeta,
  VaultQualityMode,
  VaultSection,
  VaultSubjectMeta,
  VaultSubjectStats,
} from '../types/vault';

export const VAULT_DB_NAME = 'study_lecture_vault_v1';
export const VAULT_DB_VERSION = 1;

export const VAULT_KIND_META: Record<
  VaultItemKind,
  { label: string; pluralLabel: string }
> = {
  board: { label: 'سبورة', pluralLabel: 'سبورات' },
  summary: { label: 'ملخص', pluralLabel: 'ملخصات' },
  problem: { label: 'مسألة', pluralLabel: 'مسائل' },
  formula: { label: 'قانون', pluralLabel: 'قوانين' },
};

export const VAULT_KIND_ORDER: VaultItemKind[] = [
  'board',
  'summary',
  'problem',
  'formula',
];

export const VAULT_SUBJECTS: VaultSubjectMeta[] = SUBJECT_CURRICULUM.map((sub) => ({
  id: sub.id,
  label: sub.label,
  shortLabel: sub.label,
  color: sub.color,
}));

export const SUBJECT_ACCENT_STYLES: Record<
  SubjectColorKey,
  {
    activeBtn: string;
    subtleText: string;
    activeRing: string;
    bar: string;
  }
> = {
  indigo: {
    activeBtn:
      'bg-indigo-600 text-white dark:bg-indigo-500 dark:text-slate-950',
    subtleText: 'text-indigo-600 dark:text-indigo-400',
    activeRing: 'border-indigo-400/70 dark:border-indigo-500/60',
    bar: 'bg-indigo-500',
  },
  emerald: {
    activeBtn:
      'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950',
    subtleText: 'text-emerald-600 dark:text-emerald-400',
    activeRing: 'border-emerald-400/70 dark:border-emerald-500/60',
    bar: 'bg-emerald-500',
  },
  amber: {
    activeBtn:
      'bg-amber-500 text-slate-950 dark:bg-amber-400 dark:text-slate-950',
    subtleText: 'text-amber-700 dark:text-amber-400',
    activeRing: 'border-amber-400/70 dark:border-amber-500/60',
    bar: 'bg-amber-500',
  },
  lime: {
    activeBtn: 'bg-lime-600 text-white dark:bg-lime-400 dark:text-slate-950',
    subtleText: 'text-lime-700 dark:text-lime-400',
    activeRing: 'border-lime-400/70 dark:border-lime-500/60',
    bar: 'bg-lime-500',
  },
  orange: {
    activeBtn:
      'bg-orange-600 text-white dark:bg-orange-400 dark:text-slate-950',
    subtleText: 'text-orange-700 dark:text-orange-400',
    activeRing: 'border-orange-400/70 dark:border-orange-500/60',
    bar: 'bg-orange-500',
  },
  sky: {
    activeBtn: 'bg-sky-600 text-white dark:bg-sky-400 dark:text-slate-950',
    subtleText: 'text-sky-700 dark:text-sky-400',
    activeRing: 'border-sky-400/70 dark:border-sky-500/60',
    bar: 'bg-sky-500',
  },
  teal: {
    activeBtn: 'bg-teal-600 text-white dark:bg-teal-400 dark:text-slate-950',
    subtleText: 'text-teal-700 dark:text-teal-400',
    activeRing: 'border-teal-400/70 dark:border-teal-500/60',
    bar: 'bg-teal-500',
  },
  rose: {
    activeBtn: 'bg-rose-600 text-white dark:bg-rose-400 dark:text-slate-950',
    subtleText: 'text-rose-700 dark:text-rose-400',
    activeRing: 'border-rose-400/70 dark:border-rose-500/60',
    bar: 'bg-rose-500',
  },
  cyan: {
    activeBtn: 'bg-cyan-600 text-white dark:bg-cyan-400 dark:text-slate-950',
    subtleText: 'text-cyan-700 dark:text-cyan-400',
    activeRing: 'border-cyan-400/70 dark:border-cyan-500/60',
    bar: 'bg-cyan-500',
  },
};

export function getDefaultSectionsForSubject(
  subjectId: SixthSubjectId
): VaultSection[] {
  const subject = SUBJECT_CURRICULUM.find((s) => s.id === subjectId);
  if (!subject) return [];
  const chapters: VaultSection[] = subject.chapters.map((ch) => ({
    id: ch.id,
    subjectId: ch.subjectId,
    title: ch.title,
    isCustom: false,
  }));
  chapters.push({
    id: `${subjectId}-general`,
    subjectId,
    title: 'ملخصات ومراجعات عامة',
    isCustom: false,
  });
  return chapters;
}

export function getSectionsForSubject(
  subjectId: SixthSubjectId,
  customSections: VaultSection[]
): VaultSection[] {
  const defaults = getDefaultSectionsForSubject(subjectId);
  const custom = customSections.filter((s) => s.subjectId === subjectId);
  return [...defaults, ...custom];
}

export function getAllSectionsMap(
  customSections: VaultSection[]
): Record<string, VaultSection> {
  const map: Record<string, VaultSection> = {};
  for (const sub of VAULT_SUBJECTS) {
    for (const sec of getSectionsForSubject(sub.id, customSections)) {
      map[sec.id] = sec;
    }
  }
  return map;
}

export function normalizeArabicSearch(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[\u064B-\u065F\u0670]/g, '') // remove tashkeel
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ');
}

function parseLectureOrder(value?: string): number {
  if (!value) return Number.POSITIVE_INFINITY;
  const match = value.match(/\d+/);
  return match ? Number.parseInt(match[0], 10) : Number.POSITIVE_INFINITY;
}

export function filterVaultItems<T extends VaultItemMeta>(
  items: T[],
  options: VaultFilterOptions,
  sectionsById: Record<string, VaultSection> = {}
): T[] {
  const normalizedQuery = normalizeArabicSearch(options.query);

  const filtered = items.filter((item) => {
    if (options.subjectId !== 'all' && item.subjectId !== options.subjectId) {
      return false;
    }
    if (options.sectionId !== 'all' && item.sectionId !== options.sectionId) {
      return false;
    }
    if (options.kind !== 'all' && item.kind !== options.kind) {
      return false;
    }
    if (options.importantOnly && !item.important) {
      return false;
    }
    if (normalizedQuery.length > 0) {
      const sectionTitle = sectionsById[item.sectionId]?.title ?? '';
      const haystack = normalizeArabicSearch(
        [
          item.title,
          item.teacher ?? '',
          item.note,
          item.lectureNumber ?? '',
          sectionTitle,
          VAULT_KIND_META[item.kind].label,
        ].join(' ')
      );
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (options.sort) {
      case 'oldest':
        return a.createdAt.localeCompare(b.createdAt);
      case 'lecture_asc': {
        const numA = parseLectureOrder(a.lectureNumber);
        const numB = parseLectureOrder(b.lectureNumber);
        if (numA !== numB) return numA - numB;
        return a.createdAt.localeCompare(b.createdAt);
      }
      case 'important_first': {
        if (a.important !== b.important) return a.important ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
      }
      case 'newest':
      default:
        return b.createdAt.localeCompare(a.createdAt);
    }
  });

  return sorted;
}

export function computeSubjectStats(
  items: VaultItemMeta[],
  customSections: VaultSection[]
): Record<SixthSubjectId, VaultSubjectStats> {
  const stats = {} as Record<SixthSubjectId, VaultSubjectStats>;
  for (const sub of VAULT_SUBJECTS) {
    stats[sub.id] = {
      totalItems: 0,
      importantItems: 0,
      sectionCount: getSectionsForSubject(sub.id, customSections).length,
      totalBytes: 0,
    };
  }
  for (const item of items) {
    const bucket = stats[item.subjectId];
    if (!bucket) continue;
    bucket.totalItems += 1;
    bucket.totalBytes += item.sizeBytes || 0;
    if (item.important) bucket.importantItems += 1;
  }
  return stats;
}

export function computeSectionCounts(
  items: VaultItemMeta[],
  subjectId: SixthSubjectId
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const item of items) {
    if (item.subjectId !== subjectId) continue;
    counts[item.sectionId] = (counts[item.sectionId] ?? 0) + 1;
  }
  return counts;
}

export function validateCustomSectionTitle(
  rawTitle: string,
  existingSections: VaultSection[]
): { ok: true; title: string } | { ok: false; error: string } {
  const title = rawTitle.trim().replace(/\s+/g, ' ');
  if (!title) {
    return { ok: false, error: 'اكتب اسم القسم أولاً.' };
  }
  if (title.length > 60) {
    return { ok: false, error: 'اسم القسم طويل جداً (الحد الأقصى 60 حرفاً).' };
  }
  const normalized = normalizeArabicSearch(title);
  const exists = existingSections.some(
    (s) => normalizeArabicSearch(s.title) === normalized
  );
  if (exists) {
    return { ok: false, error: 'يوجد قسم بهذا الاسم في هذه المادة بالفعل.' };
  }
  return { ok: true, title };
}

export function formatFileSizeAr(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 ك.ب';
  if (bytes < 1024 * 1024) {
    const kb = Math.max(1, Math.round(bytes / 1024));
    return `${kb} ك.ب`;
  }
  if (bytes < 1024 * 1024 * 1024) {
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(mb >= 10 ? 0 : 1)} م.ب`;
  }
  const gb = bytes / (1024 * 1024 * 1024);
  return `${gb.toFixed(gb >= 10 ? 0 : 1)} ج.ب`;
}

export function formatShortDateAr(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

export function computeZoomScale(current: number, delta: number): number {
  const next = Math.round((current + delta) * 100) / 100;
  return Math.min(4, Math.max(0.5, next));
}

export function estimateImageCompressionTarget(
  width: number,
  height: number,
  mode: VaultQualityMode
): { width: number; height: number; quality: number; maxDim: number } {
  const maxDim = mode === 'crisp' ? 2200 : 1440;
  const quality = mode === 'crisp' ? 0.88 : 0.78;
  const safeW = Math.max(1, Math.round(width));
  const safeH = Math.max(1, Math.round(height));
  const longest = Math.max(safeW, safeH);
  if (longest <= maxDim) {
    return { width: safeW, height: safeH, quality, maxDim };
  }
  const scale = maxDim / longest;
  return {
    width: Math.max(1, Math.round(safeW * scale)),
    height: Math.max(1, Math.round(safeH * scale)),
    quality,
    maxDim,
  };
}

export function deriveTitleFromFilename(filename: string, fallbackIndex: number): string {
  const base = filename
    .replace(/\.[^/.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .trim();
  if (!base || /^(img|image|screenshot|dsc)\s*\d*$/i.test(base)) {
    return `لقطة محاضرة ${fallbackIndex}`;
  }
  return base.slice(0, 80);
}

const VALID_SUBJECT_IDS = new Set<SixthSubjectId>(VAULT_SUBJECTS.map((s) => s.id));
const VALID_KINDS = new Set<VaultItemKind>(VAULT_KIND_ORDER);

export function validateVaultBackupPayload(raw: string): VaultBackupPayload | null {
  try {
    const parsed = JSON.parse(raw) as Partial<VaultBackupPayload>;
    if (!parsed || parsed.format !== 'study-vault-backup' || !Array.isArray(parsed.items)) {
      return null;
    }

    const customSections: VaultSection[] = Array.isArray(parsed.customSections)
      ? parsed.customSections.filter(
          (s): s is VaultSection =>
            Boolean(s) &&
            typeof s.id === 'string' &&
            typeof s.title === 'string' &&
            s.title.trim().length > 0 &&
            VALID_SUBJECT_IDS.has(s.subjectId)
        )
      : [];

    const items = parsed.items.filter((entry) => {
      if (!entry || !entry.meta || typeof entry.dataUrl !== 'string') return false;
      if (!entry.dataUrl.startsWith('data:image/')) return false;
      const m = entry.meta;
      return (
        typeof m.id === 'string' &&
        VALID_SUBJECT_IDS.has(m.subjectId) &&
        typeof m.sectionId === 'string' &&
        typeof m.title === 'string' &&
        VALID_KINDS.has(m.kind) &&
        typeof m.createdAt === 'string'
      );
    });

    return {
      format: 'study-vault-backup',
      version: typeof parsed.version === 'number' ? parsed.version : 1,
      exportedAt:
        typeof parsed.exportedAt === 'string'
          ? parsed.exportedAt
          : new Date().toISOString(),
      customSections: customSections.map((s) => ({
        ...s,
        title: s.title.trim(),
        isCustom: true,
      })),
      items: items.map((entry) => ({
        meta: {
          ...entry.meta,
          title: entry.meta.title.trim() || 'لقطة محاضرة',
          note: typeof entry.meta.note === 'string' ? entry.meta.note : '',
          important: Boolean(entry.meta.important),
          mimeType:
            typeof entry.meta.mimeType === 'string' ? entry.meta.mimeType : 'image/jpeg',
          width: Number.isFinite(entry.meta.width) ? entry.meta.width : 0,
          height: Number.isFinite(entry.meta.height) ? entry.meta.height : 0,
          sizeBytes: Number.isFinite(entry.meta.sizeBytes) ? entry.meta.sizeBytes : 0,
        },
        dataUrl: entry.dataUrl,
      })),
    };
  } catch {
    return null;
  }
}

export function createVaultId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}
