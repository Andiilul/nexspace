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
  error: "#F0A0A0",
  errorSoft: "#F0A0A01A",
  neutral: "#B4BBC6",
  neutralSoft: "#B4BBC61A",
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

type PaletteValues = { readonly [Key in PaletteColor]: string };

function theme(values: {
  canvas: string;
  sidebar: string;
  surface: string;
  raised: string;
  hover: string;
  selected: string;
  input: string;
  border: string;
  mutedBorder: string;
  strongBorder: string;
  text: string;
  secondary: string;
  muted: string;
  subtle: string;
  accent: string;
  accentHover: string;
  accentContrast: string;
  accentDark: string;
  light?: boolean;
}): PaletteValues {
  const v = values;
  return {
    ...palette,
    canvas: v.canvas,
    sidebar: v.sidebar,
    surface: v.surface,
    surfaceRaised: v.raised,
    surfaceHover: v.hover,
    surfaceSelected: v.selected,
    surfaceAccentHover: v.selected,
    input: v.input,
    border: v.border,
    borderMuted: v.mutedBorder,
    borderStrong: v.strongBorder,
    borderAccent: v.accentDark,
    scrollbarTrack: v.canvas,
    scrollbarThumb: v.strongBorder,
    scrollbarThumbHover: v.muted,
    scrollbarThumbActive: v.secondary,
    text: v.text,
    textStrong: v.light ? "#120D1C" : "#FFFFFF",
    textSecondary: v.secondary,
    textMuted: v.muted,
    textSubtle: v.subtle,
    textAccent: v.accent,
    accent: v.accent,
    accentHover: v.accentHover,
    accentContrast: v.accentContrast,
    accentSoft: v.accent + (v.light ? "18" : "14"),
    accentDark: v.accentDark,
    focus: v.accent,
    ...(v.light
      ? {
          lime: "#456D12",
          limeSoft: "#82AA3420",
          purple: "#7950AD",
          purpleSoft: "#7950AD18",
          blue: "#285C9B",
          blueSoft: "#285C9B16",
          orange: "#95501C",
          orangeSoft: "#95501C16",
          success: "#28704B",
          successSoft: "#28704B16",
          warning: "#855B0D",
          warningSoft: "#855B0D16",
        }
      : {}),
    heroStart: v.selected,
    heroMiddle: v.sidebar,
    heroEnd: v.surface,
    heroBorder: v.border,
    orbitBorder: v.accent + "40",
    orbitStar: v.accentHover,
    avatar: v.selected,
    avatarText: v.accent,
    avatarLarge: v.accentHover,
    coverStart: v.selected,
    coverEnd: v.sidebar,
    coverPattern: v.accent + "18",
    coverStar: v.accent + "70",
    previewSurface: v.surface,
    previewBorder: v.strongBorder,
    previewBlock: v.selected,
    previewCard: v.raised,
    toggleTrack: v.strongBorder,
    toggleThumb: v.secondary,
    overlay: v.light ? "#211B3566" : "#000000B3",
    shadow: v.light ? "#211B3524" : "#00000088",
  };
}

const legacyPalettes = {
  forest: { name: "Forest", scheme: "dark", colors: palette },
  midnight: {
    name: "Midnight",
    scheme: "dark",
    colors: theme({
      canvas: "#0E0F16",
      sidebar: "#12141F",
      surface: "#171A27",
      raised: "#1D2030",
      hover: "#252A3D",
      selected: "#2B3453",
      input: "#131622",
      border: "#353B53",
      mutedBorder: "#272C40",
      strongBorder: "#46506E",
      text: "#FFFFFF",
      secondary: "#CFD4E8",
      muted: "#A5AEC9",
      subtle: "#939EBC",
      accent: "#A9B6FF",
      accentHover: "#C6CFFF",
      accentContrast: "#151B39",
      accentDark: "#7486DA",
    }),
  },
  lavender: {
    name: "Lavender",
    scheme: "dark",
    colors: theme({
      canvas: "#211B35",
      sidebar: "#27203D",
      surface: "#2D2545",
      raised: "#352C50",
      hover: "#40365D",
      selected: "#493967",
      input: "#271F3D",
      border: "#504367",
      mutedBorder: "#403451",
      strongBorder: "#685684",
      text: "#F1EAFF",
      secondary: "#D8CBEF",
      muted: "#BBAAD4",
      subtle: "#AE9CC9",
      accent: "#C7A9FF",
      accentHover: "#DDC9FF",
      accentContrast: "#2A1943",
      accentDark: "#9B77CF",
    }),
  },
  rose: {
    name: "Rose",
    scheme: "dark",
    colors: theme({
      canvas: "#301A25",
      sidebar: "#361F2C",
      surface: "#3E2533",
      raised: "#492C3C",
      hover: "#573649",
      selected: "#62394F",
      input: "#371F2C",
      border: "#664254",
      mutedBorder: "#503140",
      strongBorder: "#82566D",
      text: "#FFEAF2",
      secondary: "#EBC8D7",
      muted: "#CCA5B7",
      subtle: "#BE94A9",
      accent: "#FFA6C8",
      accentHover: "#FFC5DC",
      accentContrast: "#401329",
      accentDark: "#CB7198",
    }),
  },
  light: {
    name: "Light",
    scheme: "light",
    colors: theme({
      canvas: "#F3F0FA",
      sidebar: "#EBE5F4",
      surface: "#FFFFFF",
      raised: "#F6F3FB",
      hover: "#E8E0F2",
      selected: "#DDD0EF",
      input: "#FCFAFF",
      border: "#D3C8E2",
      mutedBorder: "#E0D8EB",
      strongBorder: "#B6A5CC",
      text: "#211B35",
      secondary: "#4D405F",
      muted: "#695A7C",
      subtle: "#756685",
      accent: "#7251B5",
      accentHover: "#62409F",
      accentContrast: "#FFFFFF",
      accentDark: "#54318F",
      light: true,
    }),
  },
} as const;

export type ThemeMode = "light" | "dark";
export type PaletteId = "forest" | "lapis" | "amethyst" | "rose" | "noir";

/** Semantic identities stay stable across all palettes; only mode changes contrast. */
export const statusPalette = {
  dark: {
    success: "#A3D9A5",
    successSoft: "#A3D9A51A",
    warning: "#E6CF88",
    warningSoft: "#E6CF881A",
    error: "#F0A0A0",
    errorSoft: "#F0A0A01A",
    neutral: "#B4BBC6",
    neutralSoft: "#B4BBC61A",
  },
  light: {
    success: "#28704B",
    successSoft: "#28704B16",
    warning: "#855B0D",
    warningSoft: "#855B0D16",
    error: "#B42332",
    errorSoft: "#B4233216",
    neutral: "#5C6370",
    neutralSoft: "#5C637016",
  },
} as const;

function lightTheme(
  accent: string,
  hover: string,
  canvas: string,
  sidebar: string,
  selected: string,
): PaletteValues {
  return theme({
    canvas,
    sidebar,
    surface: "#FFFFFF",
    raised: canvas,
    hover: selected,
    selected,
    input: "#FFFFFF",
    border: "#CCD0D5",
    mutedBorder: "#DEE1E5",
    strongBorder: "#A3AAB3",
    text: "#20242A",
    secondary: "#424954",
    muted: "#5D6570",
    subtle: "#666E79",
    accent,
    accentHover: hover,
    accentContrast: "#FFFFFF",
    accentDark: hover,
    light: true,
  });
}
function monochrome(values: PaletteValues): PaletteValues {
  return {
    ...values,
    lime: values.accent,
    limeSoft: values.accentSoft,
    purple: values.textSecondary,
    purpleSoft: values.neutralSoft,
    blue: values.textSecondary,
    blueSoft: values.neutralSoft,
    orange: values.textMuted,
    orangeSoft: values.neutralSoft,
  };
}
function semantic(values: PaletteValues, mode: ThemeMode): PaletteValues {
  return { ...values, ...statusPalette[mode] };
}
const noirDark = theme({
  canvas: "#101010",
  sidebar: "#141414",
  surface: "#191919",
  raised: "#202020",
  hover: "#292929",
  selected: "#303030",
  input: "#171717",
  border: "#363636",
  mutedBorder: "#292929",
  strongBorder: "#505050",
  text: "#F5F5F5",
  secondary: "#D0D0D0",
  muted: "#ADADAD",
  subtle: "#999999",
  accent: "#FFFFFF",
  accentHover: "#DDDDDD",
  accentContrast: "#101010",
  accentDark: "#A0A0A0",
});
const noirLight = {
  ...lightTheme("#202020", "#000000", "#F4F4F4", "#EBEBEB", "#DEDEDE"),
  text: "#202020",
  textStrong: "#101010",
  textSecondary: "#454545",
  textMuted: "#606060",
  textSubtle: "#707070",
  border: "#CCCCCC",
  borderMuted: "#DEDEDE",
  borderStrong: "#A0A0A0",
  scrollbarThumb: "#A0A0A0",
  scrollbarThumbHover: "#606060",
  scrollbarThumbActive: "#454545",
  toggleTrack: "#A0A0A0",
  toggleThumb: "#454545",
};
export const palettes = {
  forest: {
    name: "Forest",
    dark: semantic(palette, "dark"),
    light: semantic(
      lightTheme("#456D12", "#34530C", "#F3F6EF", "#E9EFE2", "#DCE9CD"),
      "light",
    ),
  },
  lapis: {
    name: "Lapis",
    dark: semantic(legacyPalettes.midnight.colors, "dark"),
    light: semantic(
      lightTheme("#4056A8", "#30458D", "#F0F3FA", "#E5EAF5", "#D7DFF2"),
      "light",
    ),
  },
  amethyst: {
    name: "Amethyst",
    dark: semantic(legacyPalettes.lavender.colors, "dark"),
    light: semantic(legacyPalettes.light.colors, "light"),
  },
  rose: {
    name: "Rose",
    dark: semantic(legacyPalettes.rose.colors, "dark"),
    light: semantic(
      lightTheme("#A73765", "#8D2852", "#FCF0F5", "#F6E5ED", "#EFD2DF"),
      "light",
    ),
  },
  noir: {
    name: "Noir",
    dark: semantic(monochrome(noirDark), "dark"),
    light: semantic(monochrome(noirLight), "light"),
  },
} as const;

/** Migrate old independent palettes without losing the user's selected appearance. */
/** Named combinations presented as individual choices in Appearance settings. */
export const themes: {
  id: string;
  name: string;
  palette: PaletteId;
  mode: ThemeMode;
}[] = [
  { id: "forest", name: "Forest", palette: "forest", mode: "dark" },
  { id: "lapis", name: "Lapis", palette: "lapis", mode: "dark" },
  { id: "amethyst", name: "Amethyst", palette: "amethyst", mode: "dark" },
  { id: "rose", name: "Rose", palette: "rose", mode: "dark" },
  { id: "noir", name: "Noir", palette: "noir", mode: "dark" },
  { id: "sage", name: "Sage", palette: "forest", mode: "light" },
  { id: "moonstone", name: "Moonstone", palette: "lapis", mode: "light" },
  { id: "opal", name: "Opal", palette: "amethyst", mode: "light" },
  { id: "blossom", name: "Blossom", palette: "rose", mode: "light" },
  { id: "porcelain", name: "Porcelain", palette: "noir", mode: "light" },
];

export function migrateAppearance(stored: {
  palette?: string;
  paletteVersion?: number;
  themeMode?: string;
}): { palette: PaletteId; themeMode: ThemeMode; paletteVersion: 3 } {
  const old =
    stored.paletteVersion === 2 || stored.paletteVersion === 3
      ? stored.palette
      : "forest";
  const id =
    old === "midnight"
      ? "lapis"
      : old === "lavender" || old === "light"
        ? "amethyst"
        : old;
  return {
    palette: id && Object.hasOwn(palettes, id) ? (id as PaletteId) : "forest",
    themeMode:
      old === "light" || stored.themeMode === "light" ? "light" : "dark",
    paletteVersion: 3,
  };
}
export function paletteVariables(id: PaletteId, mode: ThemeMode = "dark") {
  return Object.fromEntries(
    Object.entries(palettes[id][mode]).map(([key, value]) => [
      variableName(key),
      value,
    ]),
  );
}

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
