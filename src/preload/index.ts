import { contextBridge, ipcRenderer } from "electron";
import type { ProjectsApi } from '../shared/types/project';

const projects: ProjectsApi = {
	list: (params) => ipcRenderer.invoke('projects:list', params),
	details: (projectID) => ipcRenderer.invoke('projects:details', projectID),
	save: (items) => ipcRenderer.invoke('projects:save', items),
	setTaskStatus: (projectID, taskID, status) => ipcRenderer.invoke('projects:task-status', projectID, taskID, status),
};

contextBridge.exposeInMainWorld("nexspace", {
	platform: process.platform,
	projects,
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
