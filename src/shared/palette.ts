/** Single source of truth for Electron, Chakra UI, and application CSS colors. */
export const palette = {
	// Surfaces and borders
	canvas: "#0c0e12",
	sidebar: "#101216",
	surface: "#13161b",
	surfaceRaised: "#15191f",
	surfaceHover: "#1b1e24",
	surfaceSelected: "#252d20",
	surfaceAccentHover: "#171d18",
	input: "#12151b",
	border: "#2b3038",
	borderMuted: "#25282e",
	borderStrong: "#30353e",
	borderAccent: "#71865a",

	// Scrollbars
	scrollbarTrack: "#0c0e12",
	scrollbarThumb: "#424b57",
	scrollbarThumbHover: "#657181",
	scrollbarThumbActive: "#939eae",

	// Typography and interaction
	text: "#e9ebef",
	textStrong: "#ffffff",
	textSecondary: "#bdc5d0",
	textMuted: "#939eae",
	textSubtle: "#8691a0",
	textAccent: "#a6b18e",
	accent: "rgb(192, 237, 130)",
	accentHover: "#d4f7a5",
	accentContrast: "#182112",
	accentSoft: "#c0ed8212",
	accentDark: "#82a058",
	focus: "#9dc369",
	transparent: "transparent",

	// Project accents and status badges
	lime: "#bfeb81",
	limeSoft: "#bce78017",
	purple: "#bea0f3",
	purpleSoft: "#ab8cec1a",
	blue: "#8bbbf4",
	blueSoft: "#74adf01a",
	orange: "#edba84",
	orangeSoft: "#edb5781a",
	success: "#a3d9a5",
	successSoft: "#a3d9a51a",
	warning: "#e6cf88",
	warningSoft: "#e6cf881a",

	// Decorative surfaces
	heroStart: "#1b2418",
	heroMiddle: "#111812",
	heroEnd: "#171e17",
	heroBorder: "#323b2a",
	orbitBorder: "#a3ca6a30",
	orbitStar: "#d0f3a4",
	avatar: "#30392a",
	avatarText: "#d3eab8",
	avatarLarge: "#c2e49b",
	coverStart: "#35442b",
	coverEnd: "#1b271b",
	coverPattern: "#b9e08109",
	coverStar: "#c0ed8260",
	previewSurface: "#1e2420",
	previewBorder: "#425038",
	previewBlock: "#343d2b",
	previewCard: "#1c221b",
	toggleTrack: "#303640",
	toggleThumb: "#bdc3cd",
	overlay: "#000000b3",
	shadow: "#00000088",
} as const;

export type PaletteColor = keyof typeof palette;

/** Add future built-in palettes here. */
export const palettes = {
	midnight: { name: "Midnight", colors: palette },
} as const;

export type PaletteId = keyof typeof palettes;

function variableName(key: string): string {
	return `--nexspace-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;
}

/** Use these references in Chakra style props; values follow palette.ts automatically. */
export const colors = Object.fromEntries(
	Object.keys(palette).map((key) => [key, `var(${variableName(key)})`]),
) as { readonly [Key in PaletteColor]: string };

/** Registered globally by the renderer theme, including portalled dialogs. */
export const paletteCssVariables = Object.fromEntries(
	Object.entries(palette).map(([key, value]) => [variableName(key), value]),
) as Record<`--nexspace-${string}`, string>;
