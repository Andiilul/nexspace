export interface CloseGuardApi {
  setActive: (active: boolean) => void;
  confirm: () => void;
  cancel: () => void;
  onRequest: (callback: () => void) => () => void;
}
