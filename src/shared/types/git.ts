export interface GitRemote {
  name: string;
  url: string;
  githubUrl: string | null;
}
export interface GitFileChange {
  path: string;
  oldPath?: string;
  index: string;
  workingTree: string;
  staged: boolean;
  unstaged: boolean;
  conflict: boolean;
}
export interface GitCommit {
  id: string;
  shortID: string;
  message: string;
  author: string;
  date: string;
}
export interface GitStatus {
  state:
    | "ready"
    | "unlinked"
    | "missing"
    | "not-repository"
    | "git-unavailable"
    | "nested-repository";
  root: string | null;
  repositoryRoot?: string;
  branch: string | null;
  head: string | null;
  upstream: string | null;
  ahead: number;
  behind: number;
  files: GitFileChange[];
  remotes: GitRemote[];
  commits: GitCommit[];
}
export interface ConnectGitRepositoryInput {
  repositoryUrl: string;
  initialize?: boolean;
  replaceOrigin?: boolean;
  expectedOrigin?: string;
}
export interface GitApi {
  status: (projectID: string) => Promise<GitStatus>;
  diff: (projectID: string, path: string, staged: boolean) => Promise<string>;
  stage: (projectID: string, path?: string) => Promise<GitStatus>;
  unstage: (projectID: string, path?: string) => Promise<GitStatus>;
  commit: (projectID: string, message: string) => Promise<GitStatus>;
  connect: (
    projectID: string,
    input: ConnectGitRepositoryInput,
  ) => Promise<GitStatus>;
}
