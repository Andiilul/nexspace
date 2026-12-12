export interface TerminalEvent {
  sessionID: string;
  tabID: string;
  data?: string;
  exitCode?: number;
}

export type TerminalShell = "powershell" | "cmd";

export interface TerminalApi {
  start: (
    projectID: string,
    cols: number,
    rows: number,
    shell?: TerminalShell,
    tabID?: string,
  ) => Promise<string>;
  write: (sessionID: string, data: string) => Promise<void>;
  resize: (sessionID: string, cols: number, rows: number) => Promise<void>;
  close: (sessionID: string) => Promise<void>;
  onEvent: (callback: (event: TerminalEvent) => void) => () => void;
}
