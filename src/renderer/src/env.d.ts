interface Window {
	nexspace: {
		zoom: import('../../shared/zoom').ZoomApi;
		projects: import('../../shared/types/project').ProjectsApi;
		platform: string;
		versions: { electron: string; chrome: string };
		openExternal: (url: string) => Promise<void>;
		minimize: () => void;
		maximize: () => void;
		close: () => void;
		fullscreen: () => void;
		getFullscreen: () => Promise<boolean>;
		onFullscreenChange: (callback: (fullscreen: boolean) => void) => () => void;
	};
}
