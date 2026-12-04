import { bindCloseGuard, registerCloseGuardIpc, requestQuitApproval } from "./ipc/close-guard.ipc";
import { app, BrowserWindow, ipcMain, shell } from "electron";
import { join } from "node:path";
import { palette } from "../shared/palette";
import appIcon from "../../build/icon.ico?asset";
import { initializeDatabase, closeDatabase } from "./db";
import { seedDatabase } from "./db/seed";
import { registerTerminalIpc, closeAllTerminals } from "./ipc/terminal.ipc";
import { registerDirectoryIpc } from "./ipc/directory.ipc";
import { registerProjectsIpc } from "./ipc/projects.ipc";
import { registerZoomIpc, bindWindowZoom } from "./ipc/zoom.ipc";

ipcMain.handle("window:is-fullscreen", (event) => {
	return BrowserWindow.fromWebContents(event.sender)?.isFullScreen() ?? false;
});

function createWindow(): void {
	const window = new BrowserWindow({
		width: 1200,
		height: 800,
		minWidth: 760,
		minHeight: 560,
		frame: false,
		title: "Nexspace",
		icon: appIcon,
		backgroundColor: palette.canvas,
		show: false,
		autoHideMenuBar: true,
		webPreferences: {
			preload: join(__dirname, "../preload/index.js"),
			contextIsolation: true,
			nodeIntegration: false,
			sandbox: true,
		},
	});
	bindWindowZoom(window);
  bindCloseGuard(window);
	ipcMain.on("window:minimize", (event) => {
		BrowserWindow.fromWebContents(event.sender)?.minimize();
	});

	ipcMain.on("window:maximize", (event) => {
		const win = BrowserWindow.fromWebContents(event.sender);
		if (!win) return;

		win.isMaximized() ? win.unmaximize() : win.maximize();
	});

	ipcMain.on("window:close", (event) => {
		BrowserWindow.fromWebContents(event.sender)?.close();
	});
	ipcMain.on("window:fullscreen", (event) => {
		const win = BrowserWindow.fromWebContents(event.sender);
		if (!win) return;

		win.setFullScreen(!win.isFullScreen());
	});
	ipcMain.handle("open-external", async (_event, url) => {
		const parsed = new URL(url);

		if (!["https:", "http:"].includes(parsed.protocol)) {
			throw new Error("Protokol tidak diizinkan");
		}

		await shell.openExternal(parsed.href);
	});

	const sendFullscreenState = () => {
		window.webContents.send("window:fullscreen-changed", window.isFullScreen());
	};
	window.on("enter-full-screen", sendFullscreenState);
	window.on("leave-full-screen", sendFullscreenState);
	window.webContents.on("before-input-event", (event, input) => {
		if (input.key === "F11") {
			event.preventDefault();
			if (input.type === "keyDown" && !input.isAutoRepeat) {
				window.setFullScreen(!window.isFullScreen());
			}
		}
	});
	window.once("ready-to-show", () => window.show());
	if (!app.isPackaged) {
		window.webContents.on("console-message", (details) => {
			if (details.level === "error" || details.level === "warning") {
				console.error(
					`[renderer:${details.level}] ${details.message} (${details.sourceId}:${details.lineNumber})`,
				);
			}
		});
		window.webContents.on("did-fail-load", (_event, code, description, url) => {
			console.error(`[renderer:load] ${code} ${description} ${url}`);
		});
		window.webContents.on("render-process-gone", (_event, details) => {
			console.error("[renderer:exit]", details);
		});
	}
	window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
	window.webContents.on("will-navigate", (event) => event.preventDefault());

	if (!app.isPackaged && process.env.ELECTRON_RENDERER_URL) {
		void window.loadURL(process.env.ELECTRON_RENDERER_URL);
	} else {
		void window.loadFile(join(__dirname, "../renderer/index.html"));
	}
}

app.whenReady().then(() => {
	const database = initializeDatabase();
	registerProjectsIpc();
  registerCloseGuardIpc();
	registerDirectoryIpc();
  registerTerminalIpc();
	registerZoomIpc();
	if (!app.isPackaged && process.env.NEXSPACE_SEED === "1") {
		console.log("[database:seed]", seedDatabase(database));
	}
	createWindow();
	app.on("activate", () => {
		if (BrowserWindow.getAllWindows().length === 0) createWindow();
	});
});

let databaseClosed = false;
let databaseClosing = false;
app.on("before-quit", (event) => {
  if (requestQuitApproval()) { event.preventDefault(); return; }
	closeAllTerminals();
	if (databaseClosed) return;
	event.preventDefault();
	if (databaseClosing) return;
	databaseClosing = true;
	void closeDatabase().then(() => {
		databaseClosed = true;
		app.quit();
	}).catch((error) => {
		console.error("[database:close]", error);
		app.exit(1);
	});
});

app.on("window-all-closed", () => {
	if (process.platform !== "darwin") app.quit();
});
