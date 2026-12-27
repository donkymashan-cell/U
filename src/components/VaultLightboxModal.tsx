import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  PanelLeft,
  RotateCcw,
  RotateCw,
  Star,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { SixthSubjectId } from '../types/study';
import type {
  VaultItemKind,
  VaultItemMeta,
  VaultSection,
  VaultStoredItem,
} from '../types/vault';
import {
  VAULT_KIND_META,
  VAULT_KIND_ORDER,
  VAULT_SUBJECTS,
  computeZoomScale,
  formatFileSizeAr,
  formatShortDateAr,
  getSectionsForSubject,
} from '../utils/lectureVault';

interface VaultLightboxModalProps {
  items: VaultStoredItem[];
  activeId: string | null;
  customSections: VaultSection[];
  onClose: () => void;
  onSelectId: (id: string) => void;
  onUpdateMeta: (
    id: string,
    patch: Partial<Omit<VaultItemMeta, 'id'>>
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function VaultLightboxModal({
  items,
  activeId,
  customSections,
  onClose,
  onSelectId,
  onUpdateMeta,
  onDelete,
}: VaultLightboxModalProps) {
  const activeIndex = items.findIndex((i) => i.id === activeId);
  const item = activeIndex >= 0 ? items[activeIndex] : null;

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [showPanel, setShowPanel] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Editable fields
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState<SixthSubjectId>('physics');
  const [sectionId, setSectionId] = useState('');
  const [kind, setKind] = useState<VaultItemKind>('board');
  const [lectureNumber, setLectureNumber] = useState('');
  const [teacher, setTeacher] = useState('');
  const [note, setNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number; px: number; py: number } | null>(
    null
  );

  const availableSections = useMemo(
    () => getSectionsForSubject(subjectId, customSections),
    [subjectId, customSections]
  );

  // Generate full-resolution object URL
  useEffect(() => {
    if (!item) {
      setImageUrl(null);
      return;
    }
    const url = URL.createObjectURL(item.blob);
    setImageUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [item?.id, item?.blob]);

  // Reset zoom/pan and sync form when active item changes
  useEffect(() => {
    if (!item) return;
    setZoom(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });
    setConfirmDelete(false);
    setSavedFlag(false);
    setTitle(item.title);
    setSubjectId(item.subjectId);
    setSectionId(item.sectionId);
    setKind(item.kind);
    setLectureNumber(item.lectureNumber ?? '');
    setTeacher(item.teacher ?? '');
    setNote(item.note);
  }, [item?.id]);

  // Keep section valid when changing subject inside edit panel
  useEffect(() => {
    if (!availableSections.some((s) => s.id === sectionId)) {
      setSectionId(availableSections[0]?.id ?? '');
    }
  }, [availableSections, sectionId]);

  // Hide side panel automatically on narrow phones when opening
  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setShowPanel(false);
    }
  }, [activeId]);

  // Keyboard shortcuts
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (inInput) return;
      if (e.key === 'ArrowLeft' && activeIndex < items.length - 1) {
        onSelectId(items[activeIndex + 1].id);
      } else if (e.key === 'ArrowRight' && activeIndex > 0) {
        onSelectId(items[activeIndex - 1].id);
      } else if (e.key === '+' || e.key === '=') {
        setZoom((z) => computeZoomScale(z, 0.5));
      } else if (e.key === '-') {
        setZoom((z) => computeZoomScale(z, -0.5));
      } else if (e.key === '0') {
        setZoom(1);
        setPan({ x: 0, y: 0 });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, activeIndex, items, onClose, onSelectId]);

  if (!item || !imageUrl) return null;

  const canPrev = activeIndex > 0;
  const canNext = activeIndex < items.length - 1;
  const subjectMeta = VAULT_SUBJECTS.find((s) => s.id === item.subjectId);

  const handleSaveMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onUpdateMeta(item.id, {
        title: title.trim() || 'لقطة محاضرة',
        subjectId,
        sectionId,
        kind,
        lectureNumber: lectureNumber.trim() || undefined,
        teacher: teacher.trim() || undefined,
        note: note.trim(),
      });
      setSavedFlag(true);
      window.setTimeout(() => setSavedFlag(false), 1800);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownload = () => {
    const ext =
      item.mimeType === 'image/png'
        ? 'png'
        : item.mimeType === 'image/webp'
          ? 'webp'
          : 'jpg';
    const a = document.createElement('a');
    a.href = imageUrl;
    a.download = `${item.title.replace(/[\\/:*?"<>|]/g, '-')}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current || zoom <= 1) return;
    setPan({
      x: dragStartRef.current.px + (e.clientX - dragStartRef.current.x),
      y: dragStartRef.current.py + (e.clientY - dragStartRef.current.y),
    });
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex flex-col bg-slate-950/95 text-slate-100"
      role="dialog"
      aria-modal="true"
      aria-label={`عارض الصورة: ${item.title}`}
    >
      {/* Top viewer bar */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/90 px-3 py-2.5 sm:px-5">
        <div className="min-w-0 flex-1">
          <div className="truncate font-display text-sm font-bold text-slate-50 sm:text-base">
            {item.title}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
            <span>{subjectMeta?.label}</span>
            <span aria-hidden="true">·</span>
            <span>{VAULT_KIND_META[item.kind].label}</span>
            {item.lectureNumber && (
              <>
                <span aria-hidden="true">·</span>
                <span>{item.lectureNumber}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">
              {activeIndex + 1} / {items.length}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onUpdateMeta(item.id, { important: !item.important })}
            aria-label={item.important ? 'إزالة من المهم' : 'تمييز كمهم للامتحان'}
            aria-pressed={item.important}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
              item.important
                ? 'border-amber-500/60 bg-amber-500/20 text-amber-300'
                : 'border-slate-700 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Star className={`h-4 w-4 ${item.important ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleDownload}
            aria-label="تحميل الصورة"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 text-slate-300 transition-colors hover:bg-slate-800"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setShowPanel((v) => !v)}
            aria-label={showPanel ? 'إخفاء تفاصيل وتعديل الصورة' : 'إظهار تفاصيل وتعديل الصورة'}
            className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-bold transition-colors ${
              showPanel
                ? 'border-sky-500/60 bg-sky-500/20 text-sky-300'
                : 'border-slate-700 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <PanelLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">التفاصيل</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق عارض الصورة"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 text-slate-200 transition-colors hover:bg-slate-800"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Main content area */}
      <div className="relative flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Image Stage */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onDoubleClick={() => {
            if (zoom > 1) {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            } else {
              setZoom(2);
            }
          }}
          className={`relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-4 select-none ${
            zoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'
          }`}
          style={{ touchAction: zoom > 1 ? 'none' : 'auto' }}
        >
          <img
            src={imageUrl}
            alt={item.title}
            draggable={false}
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom}) rotate(${rotation}deg)`,
              transition: dragStartRef.current ? 'none' : 'transform 160ms cubic-bezier(0.16,1,0.3,1)',
            }}
            className="max-h-full max-w-full rounded-md object-contain shadow-2xl"
          />

          {/* Prev / Next navigation */}
          {canPrev && (
            <button
              type="button"
              onClick={() => onSelectId(items[activeIndex - 1].id)}
              aria-label="الصورة السابقة"
              className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-700 bg-slate-900/80 text-slate-100 backdrop-blur transition-colors hover:bg-slate-800"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
          {canNext && (
            <button
              type="button"
              onClick={() => onSelectId(items[activeIndex + 1].id)}
              aria-label="الصورة التالية"
              className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-700 bg-slate-900/80 text-slate-100 backdrop-blur transition-colors hover:bg-slate-800"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
          )}

          {/* Floating zoom & rotate bar */}
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-xl border border-slate-700 bg-slate-900/90 px-2 py-1.5 backdrop-blur-md">
            <button
              type="button"
              onClick={() =>
                setZoom((z) => {
                  const next = computeZoomScale(z, -0.5);
                  if (next <= 1) setPan({ x: 0, y: 0 });
                  return next;
                })
              }
              aria-label="تصغير الصورة"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-200 hover:bg-slate-800"
            >
              <ZoomOut className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="min-w-[46px] text-center font-mono-num text-xs font-semibold text-slate-200">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => computeZoomScale(z, 0.5))}
              aria-label="تكبير الصورة"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-200 hover:bg-slate-800"
            >
              <ZoomIn className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setRotation((r) => (r + 90) % 360)}
              aria-label="تدوير الصورة"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-200 hover:bg-slate-800"
            >
              <RotateCw className="h-4 w-4" aria-hidden="true" />
            </button>
            {(zoom !== 1 || rotation !== 0 || pan.x !== 0 || pan.y !== 0) && (
              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  setRotation(0);
                  setPan({ x: 0, y: 0 });
                }}
                aria-label="إعادة ضبط العرض"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-sky-300 hover:bg-slate-800"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Details & Edit Side Panel */}
        {showPanel && (
          <aside className="max-h-[45dvh] w-full overflow-y-auto border-t border-slate-800 bg-[#121824] p-4 lg:max-h-none lg:w-80 lg:border-t-0 lg:border-r">
            <form onSubmit={handleSaveMeta} className="space-y-3.5">
              <div>
                <label
                  htmlFor="lightbox-title"
                  className="mb-1 block text-xs font-bold text-slate-300"
                >
                  عنوان اللقطة
                </label>
                <input
                  id="lightbox-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-1.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="lightbox-subject"
                    className="mb-1 block text-xs font-bold text-slate-300"
                  >
                    المادة
                  </label>
                  <select
                    id="lightbox-subject"
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value as SixthSubjectId)}
                    className="min-h-[40px] w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
                  >
                    {VAULT_SUBJECTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="lightbox-kind"
                    className="mb-1 block text-xs font-bold text-slate-300"
                  >
                    النوع
                  </label>
                  <select
                    id="lightbox-kind"
                    value={kind}
                    onChange={(e) => setKind(e.target.value as VaultItemKind)}
                    className="min-h-[40px] w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
                  >
                    {VAULT_KIND_ORDER.map((k) => (
                      <option key={k} value={k}>
                        {VAULT_KIND_META[k].label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="lightbox-section"
                  className="mb-1 block text-xs font-bold text-slate-300"
                >
                  القسم / الفصل
                </label>
                <select
                  id="lightbox-section"
                  value={sectionId}
                  onChange={(e) => setSectionId(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
                >
                  {availableSections.map((sec) => (
                    <option key={sec.id} value={sec.id}>
                      {sec.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="lightbox-lecture"
                    className="mb-1 block text-xs font-bold text-slate-300"
                  >
                    رقم المحاضرة
                  </label>
                  <input
                    id="lightbox-lecture"
                    type="text"
                    value={lectureNumber}
                    onChange={(e) => setLectureNumber(e.target.value)}
                    placeholder="محاضرة 1"
                    className="min-h-[40px] w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="lightbox-teacher"
                    className="mb-1 block text-xs font-bold text-slate-300"
                  >
                    الأستاذ / القناة
                  </label>
                  <input
                    id="lightbox-teacher"
                    type="text"
                    value={teacher}
                    onChange={(e) => setTeacher(e.target.value)}
                    placeholder="اسم الأستاذ"
                    className="min-h-[40px] w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="lightbox-note"
                  className="mb-1 block text-xs font-bold text-slate-300"
                >
                  ملاحظات المراجعة
                </label>
                <textarea
                  id="lightbox-note"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="أضف ملاحظة أو خطوة مهمة..."
                  className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-2 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="min-h-[40px] w-full rounded-lg bg-sky-500 px-4 py-2 text-xs font-extrabold text-slate-950 transition-colors hover:bg-sky-400 disabled:opacity-50"
              >
                {savedFlag ? 'تم حفظ التعديلات' : isSaving ? 'جاري الحفظ...' : 'حفظ التعديلات'}
              </button>

              {/* Quiet metadata line */}
              <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-800 pt-3 text-[11px] text-slate-400 font-mono-num">
                <span>{formatFileSizeAr(item.sizeBytes)}</span>
                {item.width > 0 && item.height > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span dir="ltr">
                      {item.width}×{item.height}
                    </span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>{formatShortDateAr(item.createdAt)}</span>
              </div>

              {/* Delete with inline confirm */}
              <div className="border-t border-slate-800 pt-3">
                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-bold text-rose-300 transition-colors hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>حذف الصورة</span>
                  </button>
                ) : (
                  <div className="space-y-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-2.5 text-center">
                    <p className="text-xs font-semibold text-rose-200">
                      هل تريد حذف هذه الصورة نهائياً؟
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="min-h-[36px] flex-1 rounded-md border border-slate-700 bg-slate-900 px-2 text-xs font-semibold text-slate-200"
                      >
                        تراجع
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await onDelete(item.id);
                          setConfirmDelete(false);
                        }}
                        className="min-h-[36px] flex-1 rounded-md bg-rose-600 px-2 text-xs font-bold text-white hover:bg-rose-500"
                      >
                        نعم، احذف
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </form>
          </aside>
        )}
      </div>
    </div>,
    document.body
  );
}
