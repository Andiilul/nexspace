import { colors } from "../../../../shared/palette";
import {
  NativeSelect,
  type NativeSelectFieldProps,
  type NativeSelectRootProps,
} from "@chakra-ui/react";
import { forwardRef } from "react";

export type NSPDropdownProps = Omit<NativeSelectFieldProps, "size"> & {
  size?: "xs" | "sm" | "md" | "lg";
  disabled?: boolean;
  rootProps?: NativeSelectRootProps;
};

const sizes = {
  xs: { height: "28px", fontSize: "12px" },
  sm: { height: "32px", fontSize: "13px" },
  md: { height: "40px", fontSize: "14px" },
  lg: { height: "44px", fontSize: "16px" },
};

export const NSPDropdown = forwardRef<HTMLSelectElement, NSPDropdownProps>(
  function NSPDropdown(
    {
      size = "md",
      width = "full",
      flexShrink,
      disabled,
      rootProps,
      children,
      ...props
    },
    ref,
  ) {
    return (
      <NativeSelect.Root
        size={size}
        width={width}
        minWidth="0"
        flexShrink={flexShrink}
        disabled={disabled}
        {...rootProps}
      >
        <NativeSelect.Field
          ref={ref}
          {...sizes[size]}
          py="0"
          ps="3"
          pe="8"
          borderWidth="1px" borderColor={colors.borderStrong} borderRadius="8px" bg={colors.input}
          color={colors.text}
          css={{
            "& option, & optgroup": {
              background: colors.input,
              color: colors.text,
            },
          }}
          lineHeight="normal"
          textOverflow="ellipsis"
          whiteSpace="nowrap"
          {...props}
        >
          {children}
        </NativeSelect.Field>
        <NativeSelect.Indicator boxSize="3.5" />
      </NativeSelect.Root>
    );
  },
);
