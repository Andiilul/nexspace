import { Switch, type SwitchRootProps } from "@chakra-ui/react";
import { colors } from "../../../../shared/palette";

export type NSPSwitchProps = SwitchRootProps;

/** Chakra Switch with shared Nexspace colors and native keyboard/input behavior. */
export function NSPSwitch({
  children,
  size = "md",
  "aria-label": label,
  "aria-describedby": description,
  ...props
}: NSPSwitchProps) {
  return (
    <Switch.Root
      size={size}
      gap="2"
      flexShrink="0"
      cursor="pointer"
      _disabled={{ cursor: "not-allowed" }}
      {...props}
    >
      <Switch.HiddenInput aria-label={label} aria-describedby={description} />
      <Switch.Control
        bg={colors.toggleTrack}
        borderColor={colors.borderStrong}
        borderWidth="1px"
        _checked={{ bg: colors.accent, borderColor: colors.accent }}
      >
        <Switch.Thumb
          bg={colors.toggleThumb}
          _checked={{ bg: colors.accentContrast }}
        />
      </Switch.Control>
      {children && <Switch.Label>{children}</Switch.Label>}
    </Switch.Root>
  );
}
