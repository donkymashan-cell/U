import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  Download,
  FolderPlus,
  ImagePlus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { SixthSubjectId } from '../types/study';
import type {
  VaultItemKind,
  VaultItemMeta,
  VaultSection,
  VaultSortMode,
  VaultStoredItem,
} from '../types/vault';
import {
  SUBJECT_ACCENT_STYLES,
  VAULT_KIND_META,
  VAULT_KIND_ORDER,
  VAULT_SUBJECTS,
  computeSectionCounts,
  computeSubjectStats,
  createVaultId,
  filterVaultItems,
  formatFileSizeAr,
  formatShortDateAr,
  getAllSectionsMap,
  getSectionsForSubject,
  validateCustomSectionTitle,
  validateVaultBackupPayload,
} from '../utils/lectureVault';
import {
  deleteCustomSectionAndReassign,
  deleteVaultItem,
  exportVaultBackup,
  getVaultStorageEstimate,
  importVaultBackup,
  listAllCustomSections,
  listAllVaultItems,
  putCustomSection,
  putVaultItem,
  updateVaultItemMeta,
} from '../utils/lectureVaultDb';
import { VaultLightboxModal } from './VaultLightboxModal';
import { VaultUploadModal } from './VaultUploadModal';

interface LectureVaultViewProps {
  onNotify: (message: string, kind?: 'info' | 'error') => void;
}

function VaultThumbnail({
  item,
  sectionTitle,
  subjectLabel,
  onOpen,
  onToggleImportant,
}: {
  item: VaultStoredItem;
  sectionTitle: string;
  subjectLabel: string;
  onOpen: () => void;
  onToggleImportant: () => void;
}) {
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);

  useEffect(() => {
    const source = item.thumbBlob ?? item.blob;
    const url = URL.createObjectURL(source);
    setThumbUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [item.thumbBlob, item.blob]);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-[#121824] dark:hover:border-slate-700">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`فتح صورة: ${item.title}`}
        className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900 text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500"
      >
        {thumbUrl ? (
          <img
            src={thumbUrl}
            alt={item.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
            جاري العرض...
          </div>
        )}
      </button>

      <div className="flex flex-1 flex-col gap-1.5 p-3.5">
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={onOpen}
            className="min-w-0 flex-1 text-right"
          >
            <h3 className="truncate font-display text-sm font-bold text-slate-900 transition-colors group-hover:text-sky-600 dark:text-slate-100 dark:group-hover:text-sky-400">
              {item.title}
            </h3>
          </button>
          <button
            type="button"
            onClick={onToggleImportant}
            aria-label={item.important ? `إزالة ${item.title} من المهم` : `تمييز ${item.title} كمهم`}
            aria-pressed={item.important}
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
              item.important
                ? 'text-amber-500 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-500/10'
                : 'text-slate-400 hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800'
            }`}
          >
            <Star className={`h-4 w-4 ${item.important ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>
        </div>

        {/* Unboxed quiet metadata */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <span>{VAULT_KIND_META[item.kind].label}</span>
          <span aria-hidden="true">·</span>
          <span>{subjectLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate max-w-[160px]">{sectionTitle}</span>
          {item.lectureNumber && (
            <>
              <span aria-hidden="true">·</span>
              <span>{item.lectureNumber}</span>
            </>
          )}
        </div>

        {(item.teacher || item.note) && (
          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {item.teacher ? `${item.teacher} — ` : ''}
            {item.note}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between pt-2 text-[11px] text-slate-400 font-mono-num">
          <span>{formatShortDateAr(item.createdAt)}</span>
          <span>{formatFileSizeAr(item.sizeBytes)}</span>
        </div>
      </div>
    </article>
  );
}

export function LectureVaultView({ onNotify }: LectureVaultViewProps) {
  const [items, setItems] = useState<VaultStoredItem[]>([]);
  const [customSections, setCustomSections] = useState<VaultSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedSubject, setSelectedSubject] = useState<SixthSubjectId>('physics');
  const [selectedSection, setSelectedSection] = useState<string>('all');
  const [kindFilter, setKindFilter] = useState<'all' | VaultItemKind>('all');
  const [importantOnly, setImportantOnly] = useState(false);
  const [query, setQuery] = useState('');
  const [sortMode, setSortMode] = useState<VaultSortMode>('newest');

  const [uploadOpen, setUploadOpen] = useState(false);
  const [droppedFiles, setDroppedFiles] = useState<File[] | undefined>(undefined);
  const [activeLightboxId, setActiveLightboxId] = useState<string | null>(null);

  // Add custom section inline state
  const [addingSection, setAddingSection] = useState(false);
  const [newSectionTitle, setNewSectionTitle] = useState('');
  const [sectionError, setSectionError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [storageInfo, setStorageInfo] = useState<{ usedBytes: number; quotaBytes: number } | null>(
    null
  );
  const [dragOverlay, setDragOverlay] = useState(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const refreshData = async () => {
    try {
      const [loadedItems, loadedSections, estimate] = await Promise.all([
        listAllVaultItems(),
        listAllCustomSections(),
        getVaultStorageEstimate(),
      ]);
      setItems(loadedItems);
      setCustomSections(loadedSections);
      setStorageInfo(estimate);
      setLoadError(null);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'تعذر قراءة مكتبة الصور من المتصفح.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  // Clipboard paste support (screenshot straight into active subject/section!)
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (uploadOpen || activeLightboxId) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const clipFiles = Array.from(e.clipboardData?.files ?? []).filter((f) =>
        f.type.startsWith('image/')
      );
      if (clipFiles.length > 0) {
        e.preventDefault();
        setDroppedFiles(clipFiles);
        setUploadOpen(true);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [uploadOpen, activeLightboxId]);

  const sectionsMap = useMemo(
    () => getAllSectionsMap(customSections),
    [customSections]
  );

  const subjectStats = useMemo(
    () => computeSubjectStats(items, customSections),
    [items, customSections]
  );

  const subjectSections = useMemo(
    () => getSectionsForSubject(selectedSubject, customSections),
    [selectedSubject, customSections]
  );

  const sectionCounts = useMemo(
    () => computeSectionCounts(items, selectedSubject),
    [items, selectedSubject]
  );

  const filteredItems = useMemo(
    () =>
      filterVaultItems(
        items,
        {
          subjectId: selectedSubject,
          sectionId: selectedSection,
          kind: kindFilter,
          importantOnly,
          query,
          sort: sortMode,
        },
        sectionsMap
      ),
    [items, selectedSubject, selectedSection, kindFilter, importantOnly, query, sortMode, sectionsMap]
  );

  const activeSubjectMeta =
    VAULT_SUBJECTS.find((s) => s.id === selectedSubject) ?? VAULT_SUBJECTS[0];
  const activeAccent = SUBJECT_ACCENT_STYLES[activeSubjectMeta.color];

  const totalVaultBytes = useMemo(
    () => items.reduce((sum, i) => sum + (i.sizeBytes || 0), 0),
    [items]
  );

  const handleSelectSubject = (nextId: SixthSubjectId) => {
    setSelectedSubject(nextId);
    setSelectedSection('all');
    setAddingSection(false);
    setSectionError(null);
  };

  const handleSaveNewItems = async (created: VaultStoredItem[]) => {
    for (const item of created) {
      await putVaultItem(item);
    }
    await refreshData();
    if (created[0]) {
      setSelectedSubject(created[0].subjectId);
      setSelectedSection(created[0].sectionId);
    }
    onNotify(
      created.length === 1
        ? 'تم حفظ اللقطة في المكتبة بنجاح.'
        : `تم حفظ ${created.length} صور في المكتبة بنجاح.`
    );
  };

  const handleUpdateItemMeta = async (
    id: string,
    patch: Partial<Omit<VaultItemMeta, 'id'>>
  ) => {
    const updated = await updateVaultItemMeta(id, patch);
    if (!updated) return;
    setItems((prev) => prev.map((it) => (it.id === id ? updated : it)));
  };

  const handleDeleteItem = async (id: string) => {
    const currentIndex = filteredItems.findIndex((i) => i.id === id);
    await deleteVaultItem(id);
    setItems((prev) => prev.filter((it) => it.id !== id));
    if (activeLightboxId === id) {
      const nextItem = filteredItems[currentIndex + 1] ?? filteredItems[currentIndex - 1] ?? null;
      setActiveLightboxId(nextItem?.id ?? null);
    }
    const estimate = await getVaultStorageEstimate();
    setStorageInfo(estimate);
    onNotify('تم حذف الصورة من المكتبة.');
  };

  const handleAddCustomSection = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateCustomSectionTitle(newSectionTitle, subjectSections);
    if (!validation.ok) {
      setSectionError(validation.error);
      return;
    }
    const newSec: VaultSection = {
      id: createVaultId('sec'),
      subjectId: selectedSubject,
      title: validation.title,
      isCustom: true,
      createdAt: new Date().toISOString(),
    };
    await putCustomSection(newSec);
    setCustomSections((prev) => [...prev, newSec]);
    setSelectedSection(newSec.id);
    setNewSectionTitle('');
    setSectionError(null);
    setAddingSection(false);
    onNotify(`تم إنشاء قسم «${newSec.title}».`);
  };

  const handleDeleteCustomSection = async (section: VaultSection) => {
    const fallbackId = `${section.subjectId}-general`;
    const movedCount = await deleteCustomSectionAndReassign(section.id, fallbackId);
    await refreshData();
    if (selectedSection === section.id) {
      setSelectedSection('all');
    }
    onNotify(
      movedCount > 0
        ? `تم حذف القسم ونقل ${movedCount} صورة إلى «ملخصات ومراجعات عامة».`
        : 'تم حذف القسم المخصّص.'
    );
  };

  const handleExportBackup = async () => {
    if (items.length === 0 && customSections.length === 0) {
      onNotify('المكتبة فارغة حالياً — لا يوجد شيء للتصدير.', 'error');
      return;
    }
    setIsExporting(true);
    try {
      const payload = await exportVaultBackup(items, customSections);
      const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lecture-vault-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      onNotify('تم تصدير نسخة احتياطية لمكتبة السبورات.');
    } catch {
      onNotify('تعذر تصدير النسخة الاحتياطية.', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const handleImportBackupFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = validateVaultBackupPayload(text);
      if (!parsed) {
        onNotify('ملف النسخة الاحتياطية غير صالح.', 'error');
        return;
      }
      const res = await importVaultBackup(parsed);
      await refreshData();
      onNotify(`تم استيراد ${res.importedItems} صورة و${res.importedSections} قسم مخصّص.`);
    } catch {
      onNotify('تعذر استيراد النسخة الاحتياطية.', 'error');
    }
  };

  return (
    <section
      aria-labelledby="vault-heading"
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('Files')) {
          e.preventDefault();
          setDragOverlay(true);
        }
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setDragOverlay(false);
      }}
      onDrop={(e) => {
        if (e.dataTransfer.files?.length) {
          e.preventDefault();
          setDragOverlay(false);
          const imgs = Array.from(e.dataTransfer.files).filter((f) =>
            f.type.startsWith('image/')
          );
          if (imgs.length > 0) {
            setDroppedFiles(imgs);
            setUploadOpen(true);
          }
        }
      }}
      className="relative space-y-6"
    >
      {/* Drag-and-drop visual cue */}
      {dragOverlay && (
        <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm">
          <div className="rounded-2xl border-2 border-dashed border-sky-400 bg-[#121824] px-8 py-6 text-center text-slate-100">
            <ImagePlus className="mx-auto h-8 w-8 text-sky-400" aria-hidden="true" />
            <p className="mt-2 font-display text-base font-bold">
              أفلت الصور هنا لحفظها في {activeSubjectMeta.label}
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between dark:border-slate-800">
        <div>
          <h1
            id="vault-heading"
            className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50"
          >
            مكتبة السبورات والملخصات
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            احفظ لقطات محاضرات اليوتيوب منظّمة حسب كل مادة وكل فصل — متوفرة دائماً بدون إنترنت
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 font-mono-num">
            <span>{items.length} صورة</span>
            <span>{formatFileSizeAr(totalVaultBytes)} مستخدم للصور</span>
            {storageInfo && storageInfo.quotaBytes > 0 && (
              <span>متاح على الجهاز: {formatFileSizeAr(storageInfo.quotaBytes)}</span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                handleImportBackupFile(f);
                e.target.value = '';
              }
            }}
          />
          <button
            type="button"
            onClick={handleExportBackup}
            disabled={isExporting}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-[#121824] dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isExporting ? 'جاري التصدير...' : 'نسخ احتياطي'}</span>
          </button>
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-[#121824] dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>استيراد</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setDroppedFiles(undefined);
              setUploadOpen(true);
            }}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-extrabold text-white transition-colors hover:bg-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 whitespace-nowrap"
          >
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            <span>إضافة سبورات</span>
          </button>
        </div>
      </div>

      {/* Main Split: 7 Subjects Sidebar (Desktop) / Horizontal Tabs (Mobile) + Active Subject Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_1fr]">
        {/* Subjects Navigation */}
        <aside aria-label="المواد الدراسية">
          <h2 className="mb-2.5 hidden text-xs font-bold text-slate-500 lg:block dark:text-slate-400">
            المواد (7)
          </h2>
          <div className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {VAULT_SUBJECTS.map((sub) => {
              const isSelected = sub.id === selectedSubject;
              const stats = subjectStats[sub.id];
              const accent = SUBJECT_ACCENT_STYLES[sub.color];
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => handleSelectSubject(sub.id)}
                  aria-current={isSelected ? 'true' : undefined}
                  className={`flex min-h-[44px] shrink-0 items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-right transition-colors whitespace-nowrap lg:w-full ${
                    isSelected
                      ? `${accent.activeBtn} border-transparent`
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#121824] dark:text-slate-200 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <span className="font-display text-sm font-bold">{sub.label}</span>
                  <span
                    className={`font-mono-num text-xs ${
                      isSelected ? 'opacity-90' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {stats.totalItems}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Subject Workspace */}
        <div className="min-w-0 space-y-5">
          {/* Subject Summary & Sections */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#121824]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-slate-50">
                  {activeSubjectMeta.label}
                </h2>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                  <span>{subjectStats[selectedSubject].totalItems} صورة</span>
                  <span aria-hidden="true">·</span>
                  <span>{subjectSections.length} أقسام</span>
                  <span aria-hidden="true">·</span>
                  <span>{subjectStats[selectedSubject].importantItems} مهمة</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setAddingSection((v) => !v);
                  setSectionError(null);
                }}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 self-start rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 sm:self-auto dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <FolderPlus className="h-4 w-4" aria-hidden="true" />
                <span>قسم جديد</span>
              </button>
            </div>

            {/* Inline Add Custom Section Form */}
            {addingSection && (
              <form
                onSubmit={handleAddCustomSection}
                className="mt-4 flex flex-col gap-2 border-t border-slate-200 pt-4 sm:flex-row dark:border-slate-800"
              >
                <label htmlFor="new-vault-section" className="sr-only">
                  اسم القسم الجديد
                </label>
                <input
                  id="new-vault-section"
                  type="text"
                  value={newSectionTitle}
                  onChange={(e) => setNewSectionTitle(e.target.value)}
                  placeholder={`مثال: مراجعة الأستاذ، أسئلة وزارية 2025...`}
                  className="min-h-[42px] flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-100"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="min-h-[42px] rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 whitespace-nowrap"
                  >
                    إضافة القسم
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAddingSection(false);
                      setSectionError(null);
                      setNewSectionTitle('');
                    }}
                    aria-label="إلغاء إضافة القسم"
                    className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </form>
            )}
            {sectionError && (
              <p role="alert" className="mt-2 text-xs font-semibold text-rose-600 dark:text-rose-400">
                {sectionError}
              </p>
            )}

            {/* Sections interactive filter list */}
            <div
              role="tablist"
              aria-label={`أقسام مادة ${activeSubjectMeta.label}`}
              className="mt-4 flex flex-wrap gap-2"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedSection === 'all'}
                onClick={() => setSelectedSection('all')}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                  selectedSection === 'all'
                    ? `${activeAccent.activeRing} bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950`
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-[#0B0F17] dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <span>كل الأقسام</span>
                <span className="font-mono-num text-[11px] opacity-80">
                  ({subjectStats[selectedSubject].totalItems})
                </span>
              </button>

              {subjectSections.map((sec) => {
                const active = selectedSection === sec.id;
                const count = sectionCounts[sec.id] ?? 0;
                return (
                  <div key={sec.id} className="inline-flex items-center">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedSection(sec.id)}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        sec.isCustom ? 'rounded-r-lg border-l-0' : 'rounded-lg'
                      } ${
                        active
                          ? `${activeAccent.activeBtn} border-transparent`
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-[#0B0F17] dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span>{sec.title}</span>
                      <span className="font-mono-num text-[11px] opacity-80">
                        ({count})
                      </span>
                    </button>
                    {sec.isCustom && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomSection(sec)}
                        aria-label={`حذف القسم المخصّص ${sec.title}`}
                        title="حذف القسم المخصّص (تنقل صوره للقسم العام)"
                        className="inline-flex min-h-[38px] w-8 items-center justify-center rounded-l-lg border border-slate-200 bg-slate-50 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:border-slate-800 dark:bg-[#0B0F17] dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Search, Kind Filter & Sort Toolbar */}
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="relative flex-1 xl:max-w-md">
              <Search
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <label htmlFor="vault-search" className="sr-only">
                ابحث في السبورات والملخصات
              </label>
              <input
                id="vault-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث بالعنوان أو الأستاذ أو رقم المحاضرة..."
                className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-white pr-9 pl-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-800 dark:bg-[#121824] dark:text-slate-100"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-[#121824]">
                <button
                  type="button"
                  onClick={() => setKindFilter('all')}
                  className={`min-h-[34px] rounded-lg px-2.5 py-1 text-xs font-bold transition-colors whitespace-nowrap ${
                    kindFilter === 'all'
                      ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  الكل
                </button>
                {VAULT_KIND_ORDER.map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setKindFilter(k)}
                    className={`min-h-[34px] rounded-lg px-2.5 py-1 text-xs font-bold transition-colors whitespace-nowrap ${
                      kindFilter === k
                        ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {VAULT_KIND_META[k].pluralLabel}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setImportantOnly((v) => !v)}
                aria-pressed={importantOnly}
                className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                  importantOnly
                    ? 'border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-500/50 dark:bg-amber-500/15 dark:text-amber-300'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#121824] dark:text-slate-300'
                }`}
              >
                <Star className={`h-3.5 w-3.5 ${importantOnly ? 'fill-current' : ''}`} aria-hidden="true" />
                <span>المهمة</span>
              </button>

              <div className="relative">
                <label htmlFor="vault-sort" className="sr-only">
                  ترتيب الصور
                </label>
                <select
                  id="vault-sort"
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as VaultSortMode)}
                  className="min-h-[42px] appearance-none rounded-xl border border-slate-200 bg-white pr-3 pl-9 py-2 text-xs font-bold text-slate-700 focus:border-sky-500 focus:outline-none dark:border-slate-800 dark:bg-[#121824] dark:text-slate-200"
                >
                  <option value="newest">الأحدث</option>
                  <option value="oldest">الأقدم</option>
                  <option value="lecture_asc">رقم المحاضرة</option>
                  <option value="important_first">المهمة أولاً</option>
                </select>
                <ChevronDown
                  className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          {/* Content States */}
          {loadError ? (
            <div
              role="alert"
              className="rounded-2xl border border-rose-300 bg-rose-50 px-5 py-6 text-center text-sm font-semibold text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200"
            >
              {loadError}
            </div>
          ) : loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#121824] dark:text-slate-400">
              جاري تحميل مكتبة السبورات...
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-[#121824]">
              <ImagePlus
                className="h-9 w-9 text-slate-400 dark:text-slate-500"
                aria-hidden="true"
              />
              <h3 className="mt-3 font-display text-base font-bold text-slate-900 dark:text-slate-100">
                {query || kindFilter !== 'all' || importantOnly
                  ? 'لا توجد نتائج مطابقة للبحث أو التصفية'
                  : selectedSection === 'all'
                    ? `لا توجد صور في مادة ${activeSubjectMeta.label} بعد`
                    : `لا توجد صور في «${sectionsMap[selectedSection]?.title ?? 'هذا القسم'}» بعد`}
              </h3>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {query || kindFilter !== 'all' || importantOnly
                  ? 'جرّب مسح البحث أو تغيير الفلتر لعرض جميع الصور المحفوظة.'
                  : 'أضف لقطات شاشة السبورات والملخصات من محاضرات اليوتيوب لتكون منظّمة أمامك وقت المراجعة.'}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {(query || kindFilter !== 'all' || importantOnly) && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setKindFilter('all');
                      setImportantOnly(false);
                    }}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    مسح التصفية
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setDroppedFiles(undefined);
                    setUploadOpen(true);
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-extrabold text-white transition-colors hover:bg-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                >
                  <ImagePlus className="h-4 w-4" aria-hidden="true" />
                  <span>رفع أول سبورة أو ملخص</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredItems.map((item) => (
                <VaultThumbnail
                  key={item.id}
                  item={item}
                  subjectLabel={activeSubjectMeta.label}
                  sectionTitle={sectionsMap[item.sectionId]?.title ?? 'عام'}
                  onOpen={() => setActiveLightboxId(item.id)}
                  onToggleImportant={() =>
                    handleUpdateItemMeta(item.id, { important: !item.important })
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Upload modal */}
      <VaultUploadModal
        open={uploadOpen}
        initialSubjectId={selectedSubject}
        initialSectionId={selectedSection}
        initialFiles={droppedFiles}
        customSections={customSections}
        onClose={() => {
          setUploadOpen(false);
          setDroppedFiles(undefined);
        }}
        onSaveItems={handleSaveNewItems}
      />

      {/* Full-screen lightbox viewer */}
      <VaultLightboxModal
        items={filteredItems}
        activeId={activeLightboxId}
        customSections={customSections}
        onClose={() => setActiveLightboxId(null)}
        onSelectId={(id) => setActiveLightboxId(id)}
        onUpdateMeta={handleUpdateItemMeta}
        onDelete={handleDeleteItem}
      />
    </section>
  );
}
