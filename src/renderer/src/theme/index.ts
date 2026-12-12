import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";
import { colors, paletteCssVariables } from "../../../shared/palette";

// Chromium supports this property; Chakra's style types do not list it.
const nativeDragStyle = { WebkitUserDrag: "none" };

export const system = createSystem(
  defaultConfig,
  defineConfig({
    globalCss: {
      ":root": paletteCssVariables,
      // Desktop UI: disable text selection and Chromium's native link/image dragging.
      "*": { userSelect: "none", ...nativeDragStyle },
      'input, textarea, [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"], [contenteditable="true"] *, [data-selectable], [data-selectable] *':
        {
          userSelect: "text",
        },
      ":focus-visible": {
        outline: `2px solid ${colors.focus}`,
        outlineOffset: "2px",
      },
      "::selection": {
        background: colors.accent,
        color: colors.accentContrast,
      },
    },
    theme: {
      semanticTokens: {
        colors: {
          bg: {
            DEFAULT: { value: colors.canvas },
            panel: { value: colors.surface },
            subtle: { value: colors.surfaceRaised },
            muted: { value: colors.surfaceHover },
          },
          fg: {
            DEFAULT: { value: colors.text },
            muted: { value: colors.textMuted },
            subtle: { value: colors.textSubtle },
            inverted: { value: colors.accentContrast },
          },
          border: {
            DEFAULT: { value: colors.border },
            muted: { value: colors.borderMuted },
            emphasized: { value: colors.borderStrong },
          },
          focusRing: { value: colors.focus },
        },
      },
      recipes: {
        button: {
          base: {
            focusRingColor: colors.focus,
            transition:
              "background 180ms ease, border-color 180ms ease, color 180ms ease",
          },
          variants: {
            variant: {
              solid: {
                bg: colors.accent,
                color: colors.accentContrast,
                _hover: { bg: colors.accentHover },
                _expanded: { bg: colors.accentHover },
              },
              outline: {
                bg: colors.transparent,
                color: colors.text,
                borderColor: colors.borderStrong,
                _hover: { bg: colors.surfaceHover },
                _expanded: { bg: colors.surfaceHover },
              },
            },
          },
        },
        input: {
          base: {
            focusRingColor: colors.focus,
            bg: colors.input,
            color: colors.text,
            borderColor: colors.borderStrong,
            borderRadius: "8px",
            _placeholder: { color: colors.textSubtle },
          },
        },
        textarea: {
          base: {
            focusRingColor: colors.focus,
            bg: colors.input,
            color: colors.text,
            borderColor: colors.borderStrong,
            borderRadius: "8px",
            width: "full",
            padding: "11px 12px",
            resize: "vertical",
            _placeholder: { color: colors.textSubtle },
          },
        },
      },
    },
  }),
);
