export const zoomLevels = [50, 75, 80, 90, 100, 125, 150] as const;
export type ZoomLevel = (typeof zoomLevels)[number];
export type ZoomDirection = "in" | "out";

export function nextZoomLevel(
  current: number,
  direction: ZoomDirection,
): ZoomLevel {
  if (direction === "in")
    return zoomLevels.find((level) => level > current) ?? 150;
  return [...zoomLevels].reverse().find((level) => level < current) ?? 50;
}

export interface ZoomApi {
  get: () => Promise<number>;
  set: (level: ZoomLevel) => Promise<number>;
  step: (direction: ZoomDirection) => Promise<number>;
  onChange: (callback: (level: number) => void) => () => void;
}
