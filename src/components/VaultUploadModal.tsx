import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ImagePlus, Star, Trash2, Upload, X } from 'lucide-react';
import type { SixthSubjectId } from '../types/study';
import type {
  VaultItemKind,
  VaultQualityMode,
  VaultSection,
  VaultStoredItem,
} from '../types/vault';
import {
  VAULT_KIND_META,
  VAULT_KIND_ORDER,
  VAULT_SUBJECTS,
  createVaultId,
  deriveTitleFromFilename,
  formatFileSizeAr,
  getSectionsForSubject,
} from '../utils/lectureVault';
import { processImageFile } from '../utils/lectureVaultDb';

interface VaultUploadModalProps {
  open: boolean;
  initialSubjectId: SixthSubjectId;
  initialSectionId: string;
  initialFiles?: File[];
  customSections: VaultSection[];
  onClose: () => void;
  onSaveItems: (items: VaultStoredItem[]) => Promise<void>;
}

interface PendingFile {
  id: string;
  file: File;
  previewUrl: string;
  title: string;
}

export function VaultUploadModal({
  open,
  initialSubjectId,
  initialSectionId,
  initialFiles,
  customSections,
  onClose,
  onSaveItems,
}: VaultUploadModalProps) {
  const [subjectId, setSubjectId] = useState<SixthSubjectId>(initialSubjectId);
  const [sectionId, setSectionId] = useState<string>(initialSectionId);
  const [kind, setKind] = useState<VaultItemKind>('board');
  const [lectureNumber, setLectureNumber] = useState('');
  const [teacher, setTeacher] = useState('');
  const [note, setNote] = useState('');
  const [important, setImportant] = useState(false);
  const [qualityMode, setQualityMode] = useState<VaultQualityMode>('crisp');
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const availableSections = useMemo(
    () => getSectionsForSubject(subjectId, customSections),
    [subjectId, customSections]
  );

  // Clean up object URLs on unmount or clear
  const pendingRef = useRef<PendingFile[]>([]);
  pendingRef.current = pendingFiles;
  useEffect(() => {
    return () => {
      for (const pf of pendingRef.current) {
        URL.revokeObjectURL(pf.previewUrl);
      }
    };
  }, []);

  // Reset form when modal opens
  useEffect(() => {
    if (!open) return;
    setSubjectId(initialSubjectId);
    const secs = getSectionsForSubject(initialSubjectId, customSections);
    const validInitialSection =
      initialSectionId !== 'all' && secs.some((s) => s.id === initialSectionId)
        ? initialSectionId
        : secs[0]?.id ?? '';
    setSectionId(validInitialSection);
    setKind('board');
    setLectureNumber('');
    setTeacher('');
    setNote('');
    setImportant(false);
    setQualityMode('crisp');
    setErrorMsg(null);
    setIsSaving(false);

    setPendingFiles((prev) => {
      for (const pf of prev) URL.revokeObjectURL(pf.previewUrl);
      if (!initialFiles || initialFiles.length === 0) return [];
      return initialFiles
        .filter((f) => f.type.startsWith('image/'))
        .map((file, idx) => ({
          id: createVaultId('pending'),
          file,
          previewUrl: URL.createObjectURL(file),
          title: deriveTitleFromFilename(file.name, idx + 1),
        }));
    });
  }, [open, initialSubjectId, initialSectionId, initialFiles, customSections]);

  // Keep section valid when subject changes
  useEffect(() => {
    if (!availableSections.some((s) => s.id === sectionId)) {
      setSectionId(availableSections[0]?.id ?? '');
    }
  }, [availableSections, sectionId]);

  if (!open) return null;

  const appendFiles = (files: FileList | File[]) => {
    const imageFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      setErrorMsg('اختر ملفات صور فقط (PNG أو JPG أو WebP).');
      return;
    }
    setErrorMsg(null);
    setPendingFiles((prev) => {
      const startIndex = prev.length + 1;
      const added = imageFiles.map((file, idx) => ({
        id: createVaultId('pending'),
        file,
        previewUrl: URL.createObjectURL(file),
        title: deriveTitleFromFilename(file.name, startIndex + idx),
      }));
      return [...prev, ...added];
    });
  };

  const removePending = (id: string) => {
    setPendingFiles((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const updatePendingTitle = (id: string, title: string) => {
    setPendingFiles((prev) =>
      prev.map((p) => (p.id === id ? { ...p, title } : p))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pendingFiles.length === 0) {
      setErrorMsg('اختر صورة واحدة على الأقل قبل الحفظ.');
      return;
    }
    if (!sectionId) {
      setErrorMsg('اختر القسم أو الفصل أولاً.');
      return;
    }

    setErrorMsg(null);
    setIsSaving(true);
    try {
      const created: VaultStoredItem[] = [];
      const baseTime = Date.now();
      for (let idx = 0; idx < pendingFiles.length; idx += 1) {
        const pf = pendingFiles[idx];
        const processed = await processImageFile(pf.file, qualityMode);
        created.push({
          id: createVaultId('shot'),
          subjectId,
          sectionId,
          title: pf.title.trim() || `لقطة محاضرة ${idx + 1}`,
          kind,
          lectureNumber: lectureNumber.trim() || undefined,
          teacher: teacher.trim() || undefined,
          note: note.trim(),
          important,
          mimeType: processed.mimeType,
          width: processed.width,
          height: processed.height,
          sizeBytes: processed.sizeBytes,
          createdAt: new Date(baseTime + idx).toISOString(),
          blob: processed.blob,
          thumbBlob: processed.thumbBlob,
        });
      }
      await onSaveItems(created);
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'تعذر حفظ الصور. حاول مرة أخرى.'
      );
      setIsSaving(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vault-upload-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSaving) onClose();
      }}
    >
      <div className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-[#121824] dark:text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2
              id="vault-upload-title"
              className="font-display text-lg font-extrabold text-slate-900 dark:text-slate-50"
            >
              إضافة صور سبورات أو ملخصات
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              تُحفظ الصور محلياً على جهازك بدقة واضحة وتعمل بدون إنترنت
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="إغلاق نافذة الرفع"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body + pinned footer */}
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* File Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (e.dataTransfer.files?.length) {
                appendFiles(e.dataTransfer.files);
              }
            }}
            className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors ${
              isDragging
                ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-500/10'
                : 'border-slate-300 bg-slate-50/70 dark:border-slate-700 dark:bg-[#0B0F17]/60'
            }`}
          >
            <ImagePlus
              className="h-7 w-7 text-slate-400 dark:text-slate-500"
              aria-hidden="true"
            />
            <p className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
              اختر صورة أو عدة صور دفعة واحدة من الآيباد
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              PNG · JPG · WebP — يمكنك السحب والإفلات أو الإضافة من ألبوم الصور
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) {
                  appendFiles(e.target.files);
                  e.target.value = '';
                }
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>اختيار الصور</span>
            </button>
          </div>

          {/* Pending file previews with editable titles */}
          {pendingFiles.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>
                  الصور المحددة ({pendingFiles.length})
                </span>
                <span className="font-mono-num">
                  {formatFileSizeAr(pendingFiles.reduce((acc, f) => acc + f.file.size, 0))}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {pendingFiles.map((pf) => (
                  <div
                    key={pf.id}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-[#0B0F17]"
                  >
                    <img
                      src={pf.previewUrl}
                      alt={pf.title}
                      className="h-14 w-20 shrink-0 rounded-lg object-cover bg-slate-900"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <label className="sr-only" htmlFor={`title-${pf.id}`}>
                        عنوان الصورة
                      </label>
                      <input
                        id={`title-${pf.id}`}
                        type="text"
                        value={pf.title}
                        onChange={(e) => updatePendingTitle(pf.id, e.target.value)}
                        placeholder="عنوان مختصر للسبورة..."
                        className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-[#121824] dark:text-slate-100"
                      />
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
                        {formatFileSizeAr(pf.file.size)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removePending(pf.id)}
                      aria-label={`إزالة ${pf.title}`}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Subject & Section selectors */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="vault-upload-subject"
                className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
              >
                المادة الدراسية
              </label>
              <select
                id="vault-upload-subject"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value as SixthSubjectId)}
                className="min-h-[42px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-100"
              >
                {VAULT_SUBJECTS.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="vault-upload-section"
                className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
              >
                القسم / الفصل
              </label>
              <select
                id="vault-upload-section"
                value={sectionId}
                onChange={(e) => setSectionId(e.target.value)}
                className="min-h-[42px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-100"
              >
                {availableSections.map((sec) => (
                  <option key={sec.id} value={sec.id}>
                    {sec.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Kind segmented selector */}
          <div>
            <span className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
              نوع اللقطة
            </span>
            <div className="grid grid-cols-4 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-[#0B0F17]">
              {VAULT_KIND_ORDER.map((k) => {
                const active = kind === k;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setKind(k)}
                    className={`min-h-[40px] rounded-lg px-2 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-sky-500 dark:text-slate-950'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    {VAULT_KIND_META[k].label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Lecture number & Teacher */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="vault-upload-lecture"
                className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
              >
                رقم المحاضرة (اختياري)
              </label>
              <input
                id="vault-upload-lecture"
                type="text"
                value={lectureNumber}
                onChange={(e) => setLectureNumber(e.target.value)}
                placeholder="مثال: محاضرة 7"
                className="min-h-[42px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="vault-upload-teacher"
                className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
              >
                اسم الأستاذ / القناة (اختياري)
              </label>
              <input
                id="vault-upload-teacher"
                type="text"
                value={teacher}
                onChange={(e) => setTeacher(e.target.value)}
                placeholder="مثال: حسين الهاشمي"
                className="min-h-[42px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-100"
              />
            </div>
          </div>

          {/* Note */}
          <div>
            <label
              htmlFor="vault-upload-note"
              className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
            >
              ملاحظة سريعة للمراجعة (اختياري)
            </label>
            <textarea
              id="vault-upload-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="مثال: انتبه لتحويل الوحدة أو خطوة الاشتقاق هنا..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-100"
            />
          </div>

          {/* Quality + Important toggle */}
          <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-[#0B0F17]">
              <button
                type="button"
                onClick={() => setQualityMode('crisp')}
                className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  qualityMode === 'crisp'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                دقة عالية للسبورة
              </button>
              <button
                type="button"
                onClick={() => setQualityMode('compact')}
                className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  qualityMode === 'compact'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                ضغط لتوفير المساحة
              </button>
            </div>

            <button
              type="button"
              onClick={() => setImportant((v) => !v)}
              aria-pressed={important}
              className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                important
                  ? 'border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-500/50 dark:bg-amber-500/15 dark:text-amber-300'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Star
                className={`h-3.5 w-3.5 ${important ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span>مهم للامتحان</span>
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200"
            >
              {errorMsg}
            </div>
          )}
          </div>

          {/* Pinned footer actions */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50/90 px-5 py-3.5 dark:border-slate-800 dark:bg-[#0B0F17]/90">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="min-h-[42px] rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-[#121824] dark:text-slate-300 dark:hover:bg-slate-800"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={isSaving || pendingFiles.length === 0}
              className="min-h-[42px] rounded-lg bg-sky-600 px-5 py-2 text-xs font-extrabold text-white transition-colors hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
            >
              {isSaving
                ? 'جاري الحفظ...'
                : pendingFiles.length > 1
                  ? `حفظ ${pendingFiles.length} صور`
                  : 'حفظ في المكتبة'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
