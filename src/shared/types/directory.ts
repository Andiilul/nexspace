export interface DirectoryEntry {
  name: string;
  relativePath: string;
  kind: 'directory' | 'file' | 'symlink';
}

export interface DirectoryListing {
  status: 'ready' | 'unlinked' | 'missing';
  root: string | null;
  relativePath: string;
  entries: DirectoryEntry[];
}

export type DirectoryAction = 'vscode' | 'explorer';

export interface DirectoryApi {
  choose: (projectID: string) => Promise<string | null>;
  list: (projectID: string, relativePath?: string) => Promise<DirectoryListing>;
  reveal: (projectID: string, relativePath: string) => Promise<void>;
  launch: (projectID: string, action: DirectoryAction) => Promise<void>;
}
