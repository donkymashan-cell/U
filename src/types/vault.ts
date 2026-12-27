import type { SixthSubjectId, SubjectColorKey } from './study';

export type VaultItemKind = 'board' | 'summary' | 'problem' | 'formula';

export type VaultQualityMode = 'crisp' | 'compact';

export type VaultSortMode = 'newest' | 'oldest' | 'lecture_asc' | 'important_first';

export interface VaultSection {
  id: string;
  subjectId: SixthSubjectId;
  title: string;
  isCustom: boolean;
  createdAt?: string;
}

export interface VaultItemMeta {
  id: string;
  subjectId: SixthSubjectId;
  sectionId: string;
  title: string;
  kind: VaultItemKind;
  lectureNumber?: string;
  teacher?: string;
  note: string;
  important: boolean;
  mimeType: string;
  width: number;
  height: number;
  sizeBytes: number;
  createdAt: string;
}

export interface VaultStoredItem extends VaultItemMeta {
  blob: Blob;
  thumbBlob?: Blob;
}

export interface VaultSubjectMeta {
  id: SixthSubjectId;
  label: string;
  shortLabel: string;
  color: SubjectColorKey;
}

export interface VaultSubjectStats {
  totalItems: number;
  importantItems: number;
  sectionCount: number;
  totalBytes: number;
}

export interface VaultFilterOptions {
  subjectId: SixthSubjectId | 'all';
  sectionId: string; // 'all' or specific section id
  kind: 'all' | VaultItemKind;
  importantOnly: boolean;
  query: string;
  sort: VaultSortMode;
}

export interface VaultBackupItem {
  meta: VaultItemMeta;
  dataUrl: string;
}

export interface VaultBackupPayload {
  format: 'study-vault-backup';
  version: number;
  exportedAt: string;
  customSections: VaultSection[];
  items: VaultBackupItem[];
}
