interface Window {
  nexspace: {
    backup: import("../../shared/types/backup").BackupApi;
    git: import("../../shared/types/git").GitApi;
    github: import("../../shared/types/github").GitHubApi;
    closeGuard: import("../../shared/types/close-guard").CloseGuardApi;
    terminal: import("../../shared/types/terminal").TerminalApi;
    directory: import("../../shared/types/directory").DirectoryApi;
    zoom: import("../../shared/zoom").ZoomApi;
    projects: import("../../shared/types/project").ProjectsApi;
    platform: string;
    versions: { electron: string; chrome: string };
    openExternal: (url: string) => Promise<void>;
    minimize: () => void;
    maximize: () => void;
    close: () => void;
    fullscreen: () => void;
    getFullscreen: () => Promise<boolean>;
    onExitElementFullscreen: (callback: () => void) => () => void;
    onFullscreenChange: (callback: (fullscreen: boolean) => void) => () => void;
  };
}
