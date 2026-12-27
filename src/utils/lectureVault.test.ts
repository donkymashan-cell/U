import test from 'node:test';
import assert from 'node:assert/strict';
import type { VaultItemMeta, VaultSection } from '../types/vault';
import {
  computeSectionCounts,
  computeSubjectStats,
  computeZoomScale,
  deriveTitleFromFilename,
  estimateImageCompressionTarget,
  filterVaultItems,
  formatFileSizeAr,
  getAllSectionsMap,
  getSectionsForSubject,
  normalizeArabicSearch,
  validateCustomSectionTitle,
  validateVaultBackupPayload,
} from './lectureVault';

const SAMPLE_ITEMS: VaultItemMeta[] = [
  {
    id: 'i-1',
    subjectId: 'chemistry',
    sectionId: 'chem-3',
    title: 'سبورة محلول بفر المضاف إليه حامض قوي',
    kind: 'board',
    lectureNumber: 'محاضرة 12',
    teacher: 'هاشم الغرباوي',
    note: 'مهم جداً في الوزاري',
    important: true,
    mimeType: 'image/webp',
    width: 1920,
    height: 1080,
    sizeBytes: 250_000,
    createdAt: '2026-12-20T10:00:00.000Z',
  },
  {
    id: 'i-2',
    subjectId: 'chemistry',
    sectionId: 'chem-1',
    title: 'ملخص قانون هيس خطوة بخطوة',
    kind: 'summary',
    lectureNumber: 'محاضرة 4',
    teacher: 'هاشم الغرباوي',
    note: 'اعكس المعادلة إذا تغير الاتجاه',
    important: false,
    mimeType: 'image/png',
    width: 1280,
    height: 720,
    sizeBytes: 150_000,
    createdAt: '2026-12-22T10:00:00.000Z',
  },
  {
    id: 'i-3',
    subjectId: 'physics',
    sectionId: 'phys-1',
    title: 'ربط المتسعات مع العازل المجهول',
    kind: 'problem',
    lectureNumber: 'محاضرة 9',
    teacher: 'حيدر وليد',
    note: 'انتبه متصلة أم مفصولة',
    important: true,
    mimeType: 'image/jpeg',
    width: 1600,
    height: 900,
    sizeBytes: 2_000_000,
    createdAt: '2026-12-25T10:00:00.000Z',
  },
];

const CUSTOM_SECTIONS: VaultSection[] = [
  {
    id: 'custom-chem-review',
    subjectId: 'chemistry',
    title: 'مرشحات الأستاذ',
    isCustom: true,
  },
];

test('getSectionsForSubject merges official chapters, general section, and custom sections', () => {
  const chemSections = getSectionsForSubject('chemistry', CUSTOM_SECTIONS);
  assert.ok(chemSections.some((s) => s.id === 'chem-3'));
  assert.ok(chemSections.some((s) => s.id === 'chemistry-general'));
  assert.ok(chemSections.some((s) => s.id === 'custom-chem-review' && s.isCustom));

  const physSections = getSectionsForSubject('physics', CUSTOM_SECTIONS);
  assert.equal(
    physSections.some((s) => s.id === 'custom-chem-review'),
    false
  );
});

test('normalizeArabicSearch normalizes hamza, taa marbuta, and alif maqsura', () => {
  assert.equal(normalizeArabicSearch('الأحياء والإتزان'), 'الاحياء والاتزان');
  assert.equal(normalizeArabicSearch('سبورة مضافة'), 'سبوره مضافه');
  assert.equal(normalizeArabicSearch('على مستشفى'), 'علي مستشفي');
});

test('filterVaultItems filters by subject, section, kind, important, and Arabic query', () => {
  const sectionsMap = getAllSectionsMap(CUSTOM_SECTIONS);

  const bySubject = filterVaultItems(
    SAMPLE_ITEMS,
    {
      subjectId: 'chemistry',
      sectionId: 'all',
      kind: 'all',
      importantOnly: false,
      query: '',
      sort: 'newest',
    },
    sectionsMap
  );
  assert.deepEqual(
    bySubject.map((i) => i.id),
    ['i-2', 'i-1']
  );

  const bySection = filterVaultItems(
    SAMPLE_ITEMS,
    {
      subjectId: 'chemistry',
      sectionId: 'chem-3',
      kind: 'board',
      importantOnly: true,
      query: 'اتزان',
      sort: 'newest',
    },
    sectionsMap
  );
  assert.deepEqual(
    bySection.map((i) => i.id),
    ['i-1']
  );

  const byLectureAsc = filterVaultItems(
    SAMPLE_ITEMS,
    {
      subjectId: 'chemistry',
      sectionId: 'all',
      kind: 'all',
      importantOnly: false,
      query: '',
      sort: 'lecture_asc',
    },
    sectionsMap
  );
  assert.deepEqual(
    byLectureAsc.map((i) => i.id),
    ['i-2', 'i-1']
  );

  const importantFirst = filterVaultItems(
    SAMPLE_ITEMS,
    {
      subjectId: 'all',
      sectionId: 'all',
      kind: 'all',
      importantOnly: false,
      query: '',
      sort: 'important_first',
    },
    sectionsMap
  );
  assert.equal(importantFirst[0].important, true);
  assert.equal(importantFirst[2].important, false);
});

test('computeSubjectStats and computeSectionCounts calculate accurate counts and bytes', () => {
  const stats = computeSubjectStats(SAMPLE_ITEMS, CUSTOM_SECTIONS);
  assert.equal(stats.chemistry.totalItems, 2);
  assert.equal(stats.chemistry.importantItems, 1);
  assert.equal(stats.chemistry.totalBytes, 400_000);
  assert.equal(stats.physics.totalItems, 1);
  assert.equal(stats.math.totalItems, 0);

  const chemCounts = computeSectionCounts(SAMPLE_ITEMS, 'chemistry');
  assert.equal(chemCounts['chem-3'], 1);
  assert.equal(chemCounts['chem-1'], 1);
  assert.equal(chemCounts['chem-2'], undefined);
});

test('validateCustomSectionTitle rejects empty, oversized, and duplicate names', () => {
  const existing = getSectionsForSubject('chemistry', CUSTOM_SECTIONS);
  assert.equal(validateCustomSectionTitle('   ', existing).ok, false);
  assert.equal(validateCustomSectionTitle('مرشحات الاستاذ', existing).ok, false);
  assert.equal(validateCustomSectionTitle('أ'.repeat(65), existing).ok, false);
  const ok = validateCustomSectionTitle('  أسئلة وزارية 2025  ', existing);
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.equal(ok.title, 'أسئلة وزارية 2025');
  }
});

test('formatFileSizeAr, computeZoomScale, compression target, and filename derivation', () => {
  assert.equal(formatFileSizeAr(0), '0 ك.ب');
  assert.equal(formatFileSizeAr(2048), '2 ك.ب');
  assert.equal(formatFileSizeAr(1.5 * 1024 * 1024), '1.5 م.ب');
  assert.equal(formatFileSizeAr(10 * 1024 * 1024 * 1024), '10 ج.ب');
  assert.equal(computeZoomScale(1, 0.5), 1.5);
  assert.equal(computeZoomScale(3.8, 0.5), 4);
  assert.equal(computeZoomScale(0.6, -0.5), 0.5);

  const crisp = estimateImageCompressionTarget(3840, 2160, 'crisp');
  assert.equal(crisp.width, 2200);
  assert.equal(crisp.height, 1238);

  const compact = estimateImageCompressionTarget(1280, 720, 'compact');
  assert.equal(compact.width, 1280);
  assert.equal(compact.height, 720);

  assert.equal(deriveTitleFromFilename('IMG_3092.png', 3), 'لقطة محاضرة 3');
  assert.equal(deriveTitleFromFilename('قانون_هيس-مهم.webp', 1), 'قانون هيس مهم');
});

test('validateVaultBackupPayload validates schema cleanly', () => {
  assert.equal(validateVaultBackupPayload('invalid'), null);
  assert.equal(validateVaultBackupPayload('{"format":"wrong","items":[]}'), null);

  const validRaw = JSON.stringify({
    format: 'study-vault-backup',
    version: 1,
    exportedAt: '2026-12-27T00:00:00.000Z',
    customSections: CUSTOM_SECTIONS,
    items: [
      {
        meta: SAMPLE_ITEMS[0],
        dataUrl: 'data:image/png;base64,iVBORw0KGgo=',
      },
      {
        meta: { ...SAMPLE_ITEMS[0], id: 'bad' },
        dataUrl: 'https://evil.example/a.png',
      },
    ],
  });
  const parsed = validateVaultBackupPayload(validRaw);
  assert.ok(parsed);
  assert.equal(parsed.items.length, 1);
  assert.equal(parsed.customSections.length, 1);
});
