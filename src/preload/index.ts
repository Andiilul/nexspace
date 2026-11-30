import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("nexspace", {
	platform: process.platform,
	versions: {
		electron: process.versions.electron,
		chrome: process.versions.chrome,
	},
	openExternal: (url: string): Promise<void> => ipcRenderer.invoke("open-external", url),
	minimize: () => ipcRenderer.send("window:minimize"),
	maximize: () => ipcRenderer.send("window:maximize"),
	close: () => ipcRenderer.send("window:close"),
	fullscreen: () => ipcRenderer.send("window:fullscreen"),
	getFullscreen: (): Promise<boolean> => ipcRenderer.invoke("window:is-fullscreen"),
	onFullscreenChange: (callback: (fullscreen: boolean) => void) => {
		const listener = (_event: Electron.IpcRendererEvent, fullscreen: boolean) => callback(fullscreen);
		ipcRenderer.on("window:fullscreen-changed", listener);
		return () => ipcRenderer.removeListener("window:fullscreen-changed", listener);
	},
});
