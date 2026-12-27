import type {
  VaultBackupPayload,
  VaultItemMeta,
  VaultQualityMode,
  VaultSection,
  VaultStoredItem,
} from '../types/vault';
import {
  VAULT_DB_NAME,
  VAULT_DB_VERSION,
  estimateImageCompressionTarget,
} from './lectureVault';

const ITEMS_STORE = 'items';
const SECTIONS_STORE = 'sections';

let dbPromise: Promise<IDBDatabase> | null = null;

function isIndexedDbSupported(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

export function openVaultDb(): Promise<IDBDatabase> {
  if (!isIndexedDbSupported()) {
    return Promise.reject(new Error('المتصفح لا يدعم حفظ الصور محلياً (IndexedDB).'));
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = window.indexedDB.open(VAULT_DB_NAME, VAULT_DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(ITEMS_STORE)) {
        const itemsStore = db.createObjectStore(ITEMS_STORE, { keyPath: 'id' });
        itemsStore.createIndex('by_subject', 'subjectId', { unique: false });
        itemsStore.createIndex('by_section', 'sectionId', { unique: false });
        itemsStore.createIndex('by_createdAt', 'createdAt', { unique: false });
      }
      if (!db.objectStoreNames.contains(SECTIONS_STORE)) {
        const sectionsStore = db.createObjectStore(SECTIONS_STORE, { keyPath: 'id' });
        sectionsStore.createIndex('by_subject', 'subjectId', { unique: false });
      }
    };

    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };

    request.onerror = () => {
      dbPromise = null;
      reject(request.error ?? new Error('تعذر فتح قاعدة حفظ الصور.'));
    };
  });

  return dbPromise;
}

function requestToPromise<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('حدث خطأ أثناء حفظ البيانات.'));
  });
}

function transactionDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('فشلت عملية حفظ البيانات.'));
    tx.onabort = () => reject(tx.error ?? new Error('تم إلغاء عملية الحفظ.'));
  });
}

export async function listAllVaultItems(): Promise<VaultStoredItem[]> {
  const db = await openVaultDb();
  const tx = db.transaction(ITEMS_STORE, 'readonly');
  const store = tx.objectStore(ITEMS_STORE);
  const items = await requestToPromise(store.getAll());
  await transactionDone(tx);
  return (items ?? []) as VaultStoredItem[];
}

export async function putVaultItem(item: VaultStoredItem): Promise<void> {
  const db = await openVaultDb();
  const tx = db.transaction(ITEMS_STORE, 'readwrite');
  tx.objectStore(ITEMS_STORE).put(item);
  await transactionDone(tx);
}

export async function updateVaultItemMeta(
  id: string,
  patch: Partial<Omit<VaultItemMeta, 'id'>>
): Promise<VaultStoredItem | null> {
  const db = await openVaultDb();
  const tx = db.transaction(ITEMS_STORE, 'readwrite');
  const store = tx.objectStore(ITEMS_STORE);
  const existing = (await requestToPromise(store.get(id))) as VaultStoredItem | undefined;
  if (!existing) {
    await transactionDone(tx);
    return null;
  }
  const updated: VaultStoredItem = { ...existing, ...patch, id: existing.id };
  store.put(updated);
  await transactionDone(tx);
  return updated;
}

export async function deleteVaultItem(id: string): Promise<void> {
  const db = await openVaultDb();
  const tx = db.transaction(ITEMS_STORE, 'readwrite');
  tx.objectStore(ITEMS_STORE).delete(id);
  await transactionDone(tx);
}

export async function listAllCustomSections(): Promise<VaultSection[]> {
  const db = await openVaultDb();
  const tx = db.transaction(SECTIONS_STORE, 'readonly');
  const rows = await requestToPromise(tx.objectStore(SECTIONS_STORE).getAll());
  await transactionDone(tx);
  return (rows ?? []) as VaultSection[];
}

export async function putCustomSection(section: VaultSection): Promise<void> {
  const db = await openVaultDb();
  const tx = db.transaction(SECTIONS_STORE, 'readwrite');
  tx.objectStore(SECTIONS_STORE).put({ ...section, isCustom: true });
  await transactionDone(tx);
}

export async function deleteCustomSectionAndReassign(
  sectionId: string,
  fallbackSectionId: string
): Promise<number> {
  const db = await openVaultDb();
  const tx = db.transaction([SECTIONS_STORE, ITEMS_STORE], 'readwrite');
  tx.objectStore(SECTIONS_STORE).delete(sectionId);
  const itemsStore = tx.objectStore(ITEMS_STORE);
  const index = itemsStore.index('by_section');
  const matching = (await requestToPromise(index.getAll(sectionId))) as VaultStoredItem[];
  for (const item of matching) {
    itemsStore.put({ ...item, sectionId: fallbackSectionId });
  }
  await transactionDone(tx);
  return matching.length;
}

function loadImageElementFromBlob(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('تعذر قراءة الصورة المختارة.'));
    };
    img.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('تعذر ضغط الصورة.'));
      },
      mimeType,
      quality
    );
  });
}

export async function processImageFile(
  file: Blob,
  qualityMode: VaultQualityMode
): Promise<{
  blob: Blob;
  thumbBlob: Blob;
  mimeType: string;
  width: number;
  height: number;
  sizeBytes: number;
}> {
  const img = await loadImageElementFromBlob(file);
  const naturalW = img.naturalWidth || img.width || 1;
  const naturalH = img.naturalHeight || img.height || 1;
  const target = estimateImageCompressionTarget(naturalW, naturalH, qualityMode);

  // Render full image (keep original PNG crispness if small PNG in crisp mode)
  let mainBlob: Blob = file;
  let outW = naturalW;
  let outH = naturalH;
  let outMime = file.type || 'image/jpeg';

  const shouldReencode =
    naturalW > target.maxDim ||
    naturalH > target.maxDim ||
    qualityMode === 'compact' ||
    file.size > 1.8 * 1024 * 1024;

  if (shouldReencode) {
    const canvas = document.createElement('canvas');
    canvas.width = target.width;
    canvas.height = target.height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      // Preserve clean readability for white/dark boards
      ctx.drawImage(img, 0, 0, target.width, target.height);
      const preferredMime = 'image/webp';
      let encoded = await canvasToBlob(canvas, preferredMime, target.quality);
      if (encoded.type !== preferredMime) {
        encoded = await canvasToBlob(canvas, 'image/jpeg', target.quality);
      }
      if (encoded.size < file.size || naturalW > target.maxDim || naturalH > target.maxDim) {
        mainBlob = encoded;
        outW = target.width;
        outH = target.height;
        outMime = encoded.type;
      }
    }
  }

  // Generate lightweight thumbnail for smooth iPad scrolling
  const thumbMax = 560;
  const thumbScale = Math.min(1, thumbMax / Math.max(naturalW, naturalH));
  const thumbW = Math.max(1, Math.round(naturalW * thumbScale));
  const thumbH = Math.max(1, Math.round(naturalH * thumbScale));
  let thumbBlob: Blob = mainBlob;

  const tCanvas = document.createElement('canvas');
  tCanvas.width = thumbW;
  tCanvas.height = thumbH;
  const tCtx = tCanvas.getContext('2d');
  if (tCtx) {
    tCtx.imageSmoothingEnabled = true;
    tCtx.imageSmoothingQuality = 'medium';
    tCtx.drawImage(img, 0, 0, thumbW, thumbH);
    let encodedThumb = await canvasToBlob(tCanvas, 'image/webp', 0.78);
    if (encodedThumb.type !== 'image/webp') {
      encodedThumb = await canvasToBlob(tCanvas, 'image/jpeg', 0.78);
    }
    thumbBlob = encodedThumb;
  }

  return {
    blob: mainBlob,
    thumbBlob,
    mimeType: outMime,
    width: outW,
    height: outH,
    sizeBytes: mainBlob.size,
  };
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('تعذر تحويل الصورة.'));
    };
    reader.onerror = () => reject(reader.error ?? new Error('تعذر قراءة الصورة.'));
    reader.readAsDataURL(blob);
  });
}

export async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const res = await fetch(dataUrl);
  return res.blob();
}

export async function exportVaultBackup(
  items: VaultStoredItem[],
  customSections: VaultSection[]
): Promise<VaultBackupPayload> {
  const serializedItems = [];
  for (const item of items) {
    const dataUrl = await blobToDataUrl(item.blob);
    const { blob: _b, thumbBlob: _t, ...meta } = item;
    serializedItems.push({ meta, dataUrl });
  }
  return {
    format: 'study-vault-backup',
    version: 1,
    exportedAt: new Date().toISOString(),
    customSections,
    items: serializedItems,
  };
}

export async function importVaultBackup(payload: VaultBackupPayload): Promise<{
  importedItems: number;
  importedSections: number;
}> {
  for (const section of payload.customSections) {
    await putCustomSection(section);
  }
  let importedItems = 0;
  for (const entry of payload.items) {
    const rawBlob = await dataUrlToBlob(entry.dataUrl);
    const processed = await processImageFile(rawBlob, 'crisp');
    await putVaultItem({
      ...entry.meta,
      mimeType: processed.mimeType,
      width: entry.meta.width || processed.width,
      height: entry.meta.height || processed.height,
      sizeBytes: processed.sizeBytes,
      blob: rawBlob,
      thumbBlob: processed.thumbBlob,
    });
    importedItems += 1;
  }
  return {
    importedItems,
    importedSections: payload.customSections.length,
  };
}

export async function getVaultStorageEstimate(): Promise<{
  usedBytes: number;
  quotaBytes: number;
} | null> {
  if (typeof navigator === 'undefined' || !navigator.storage?.estimate) {
    return null;
  }
  try {
    const estimate = await navigator.storage.estimate();
    return {
      usedBytes: estimate.usage ?? 0,
      quotaBytes: estimate.quota ?? 0,
    };
  } catch {
    return null;
  }
}
