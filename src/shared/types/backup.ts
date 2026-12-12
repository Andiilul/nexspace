export const backupStorageKeys = [
  "nexspace.mock.profile",
  "nexspace.mock.preferences",
] as const;
export type BackupStorage = Record<
  (typeof backupStorageKeys)[number],
  string | null
>;
export interface BackupManifest {
  application: "nexspace";
  backupFormatVersion: 1;
  databaseSchemaVersion: number;
  appVersion: string;
  createdAt: string;
  databaseSha256: string;
}
export interface BackupPreview {
  id: string;
  fileName: string;
  manifest: BackupManifest;
  counts: {
    projects: number;
    milestones: number;
    tasks: number;
    notes: number;
    canvases: number;
  };
  migrated: boolean;
}
export interface BackupApi {
  export: (storage: BackupStorage) => Promise<string | null>;
  inspect: () => Promise<BackupPreview | null>;
  discard: (id: string) => Promise<void>;
  restore: (
    id: string,
    storage: BackupStorage,
  ) => Promise<{ safetyPath: string; storage: BackupStorage }>;
}
