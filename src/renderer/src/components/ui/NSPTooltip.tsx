import { Portal, Tooltip, type TooltipRootProps } from "@chakra-ui/react";
import type { ReactElement, ReactNode } from "react";
import { colors } from "../../../../shared/palette";

export type NSPTooltipProps = Omit<TooltipRootProps, "children"> & {
  children: ReactElement;
  content: ReactNode;
};

/** Shared timing and appearance for icon actions and collapsed navigation. */
export function NSPTooltip({
  children,
  content,
  openDelay = 300,
  closeDelay = 80,
  positioning,
  ...props
}: NSPTooltipProps) {
  return (
    <Tooltip.Root
      openDelay={openDelay}
      closeDelay={closeDelay}
      positioning={{ placement: "right", gutter: 8, ...positioning }}
      {...props}
    >
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Portal>
        <Tooltip.Positioner>
          <Tooltip.Content
            bg={colors.surface}
            color={colors.text}
            borderWidth="1px"
            borderColor={colors.border}
            shadow="md"
            px="3"
            py="2"
            borderRadius="md"
            fontSize="xs"
            maxWidth="260px"
          >
            {content}
          </Tooltip.Content>
        </Tooltip.Positioner>
      </Portal>
    </Tooltip.Root>
  );
}
