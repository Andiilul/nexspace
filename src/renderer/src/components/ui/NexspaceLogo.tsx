import { Box, type BoxProps } from "@chakra-ui/react";
import { useId } from "react";
import { useWorkspace } from "../../app/workspace";
import { colors } from "../../../../shared/palette";

/** Existing logo artwork; only gradient stop colors follow the current palette. */
export default function NexspaceLogo(props: BoxProps) {
  const id = useId();
  const { preferences, appearancePreview } = useWorkspace();
  const appearance = appearancePreview ?? preferences;
  const forest =
    appearance.palette === "forest" && appearance.themeMode === "dark";
  const mix = (amount: number, base: string) =>
    `color-mix(in srgb, ${colors.accent} ${amount}%, ${base})`;
  const stops = forest
    ? [
        "#82A058",
        "#36552B",
        "#D8F5B8",
        "#EEFFD4",
        "#C0ED82",
        "#91BD60",
        "#D7F6AB",
        "#526D38",
        "#A6CC76",
      ]
    : [
        mix(67, "#000000"),
        mix(32, "#000000"),
        mix(60, "#FFFFFF"),
        mix(30, "#FFFFFF"),
        colors.accent,
        mix(78, "#000000"),
        mix(65, "#FFFFFF"),
        mix(45, "#000000"),
        mix(85, "#000000"),
      ];
  return (
    <Box asChild width="48px" height="40px" flexShrink="0" {...props}>
      <svg
        viewBox="0 0 827 570"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M183.204 258.687L237.204 201.187L291.204 258.687V452.187H183.204V258.687Z"
          fill={`url(#${id}-paint0_linear_37_62)`}
        />
        <path
          d="M643.204 451.187V117.187H535.204V451.187H643.204Z"
          fill={`url(#${id}-paint1_linear_37_62)`}
        />
        <path
          d="M183.204 117.187V259.187L237.204 205.187L291.204 259.187L501.204 451.187H643.204L291.204 117.187H183.204Z"
          fill={`url(#${id}-paint2_linear_37_62)`}
        />
        <path
          d="M183.204 258.687L237.204 201.187L291.204 258.687V452.187H183.204V258.687Z"
          fill={`url(#${id}-paint3_linear_37_62)`}
        />
        <path
          d="M643.204 451.187V117.187H535.204V451.187H643.204Z"
          fill={`url(#${id}-paint4_linear_37_62)`}
        />
        <path
          d="M183.204 117.187V259.187L237.204 205.187L291.204 259.187L501.204 451.187H643.204L291.204 117.187H183.204Z"
          fill={`url(#${id}-paint5_linear_37_62)`}
        />
        <path
          d="M817.21 35.1075C770.459 -40.5113 551.604 10.0604 328.383 148.063C510.169 35.6767 695.435 5.87146 742.186 81.4903C788.936 157.11 679.467 309.518 497.68 421.904C720.901 283.902 863.96 110.727 817.21 35.1075Z"
          fill={`url(#${id}-paint6_linear_37_62)`}
        />
        <path
          d="M181.204 262.079C93.2765 348.541 51.7972 436.587 83.8768 488.477C130.627 564.096 315.893 534.29 497.68 421.904C274.458 559.906 55.6026 610.477 8.85239 534.858C-26.5176 477.646 46.7616 373.494 181.204 262.079Z"
          fill={`url(#${id}-paint7_linear_37_62)`}
        />
        <defs>
          <linearGradient
            id={`${id}-paint0_linear_37_62`}
            x1="237.204"
            y1="452.187"
            x2="237.204"
            y2="201.187"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor={stops[0]} />
            <stop offset="1" stopColor={stops[1]} />
          </linearGradient>
          <linearGradient
            id={`${id}-paint1_linear_37_62`}
            x1="589.204"
            y1="117.187"
            x2="589.204"
            y2="456.247"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor={stops[2]} />
            <stop offset="1" stopColor={stops[0]} />
          </linearGradient>
          <linearGradient
            id={`${id}-paint2_linear_37_62`}
            x1="212.204"
            y1="117.187"
            x2="573.704"
            y2="451.187"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor={stops[3]} />
            <stop offset="0.5" stopColor={stops[4]} />
            <stop offset="1" stopColor={stops[5]} />
          </linearGradient>
          <linearGradient
            id={`${id}-paint3_linear_37_62`}
            x1="237.204"
            y1="452.187"
            x2="237.204"
            y2="201.187"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor={stops[0]} />
            <stop offset="1" stopColor={stops[1]} />
          </linearGradient>
          <linearGradient
            id={`${id}-paint4_linear_37_62`}
            x1="589.204"
            y1="117.187"
            x2="589.204"
            y2="456.247"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor={stops[2]} />
            <stop offset="1" stopColor={stops[0]} />
          </linearGradient>
          <linearGradient
            id={`${id}-paint5_linear_37_62`}
            x1="212.204"
            y1="117.187"
            x2="573.704"
            y2="451.187"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor={stops[3]} />
            <stop offset="0.5" stopColor={stops[4]} />
            <stop offset="1" stopColor={stops[5]} />
          </linearGradient>
          <linearGradient
            id={`${id}-paint6_linear_37_62`}
            x1="809.204"
            y1="23.6865"
            x2="528.204"
            y2="231.687"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor={stops[3]} />
            <stop offset="0.5" stopColor={stops[6]} />
            <stop offset="1" stopColor={stops[0]} />
          </linearGradient>
          <linearGradient
            id={`${id}-paint7_linear_37_62`}
            x1="10.7039"
            y1="570.187"
            x2="314.704"
            y2="329.687"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor={stops[7]} />
            <stop offset="0.5" stopColor={stops[8]} />
            <stop offset="1" stopColor={stops[2]} />
          </linearGradient>
        </defs>
      </svg>
    </Box>
  );
}
