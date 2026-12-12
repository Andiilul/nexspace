import { BrowserWindow, ipcMain, type WebContents } from "electron";
import {
  nextZoomLevel,
  zoomLevels,
  type ZoomLevel,
  type ZoomDirection,
} from "../../shared/zoom";

const getZoom = (contents: WebContents) =>
  Math.round(contents.getZoomFactor() * 100);
function setZoom(contents: WebContents, level: ZoomLevel): number {
  contents.setZoomFactor(level / 100);
  contents.send("window:zoom-changed", getZoom(contents));
  return getZoom(contents);
}

export function registerZoomIpc(): void {
  ipcMain.handle("window:zoom-get", (event) => getZoom(event.sender));
  ipcMain.handle("window:zoom-set", (event, level: ZoomLevel) => {
    if (!zoomLevels.includes(level)) throw new Error("Zoom level tidak valid.");
    return setZoom(event.sender, level);
  });
  ipcMain.handle("window:zoom-step", (event, direction: ZoomDirection) => {
    if (direction !== "in" && direction !== "out")
      throw new Error("Zoom direction tidak valid.");
    return setZoom(
      event.sender,
      nextZoomLevel(getZoom(event.sender), direction),
    );
  });
}

export function bindWindowZoom(window: BrowserWindow): void {
  const contents = window.webContents;
  contents.on("before-input-event", (event, input) => {
    const modifier = process.platform === "darwin" ? input.meta : input.control;
    if (!modifier || input.alt || !["=", "+", "-", "0"].includes(input.key))
      return;
    event.preventDefault();
    if (input.type !== "keyDown") return;
    const level =
      input.key === "0"
        ? 100
        : nextZoomLevel(getZoom(contents), input.key === "-" ? "out" : "in");
    setZoom(contents, level);
  });
  contents.on("zoom-changed", (event, direction) => {
    event.preventDefault();
    setZoom(contents, nextZoomLevel(getZoom(contents), direction));
  });
}
