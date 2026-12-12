import { Dialog, Portal, Stack, Text } from "@chakra-ui/react";
import { NSPButton } from "../../../components/ui/NSPButton";
import { colors } from "../../../../../shared/palette";

export default function SettingsLeaveDialog({
  onStay,
  onDiscard,
  onSave,
  error,
}: {
  onStay: () => void;
  onDiscard: () => void;
  onSave: () => void;
  error: string;
}) {
  return (
    <Dialog.Root
      open
      placement="center"
      size="md"
      closeOnInteractOutside={false}
      onOpenChange={({ open }) => {
        if (!open) onStay();
      }}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content
            bg={colors.surface}
            color={colors.text}
            borderWidth="1px"
            borderColor={colors.border}
          >
            <Dialog.Header>
              <Dialog.Title>Save settings changes?</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Stack gap="3">
                <Dialog.Description color={colors.textMuted}>
                  You have unsaved settings. Discarding them will restore your
                  saved theme and preferences.
                </Dialog.Description>
                {error && (
                  <Text role="alert" fontSize="sm" color={colors.error}>
                    {error}
                  </Text>
                )}
              </Stack>
            </Dialog.Body>
            <Dialog.Footer gap="2" flexWrap="wrap">
              <NSPButton variant="ghost" onClick={onStay}>
                Keep editing
              </NSPButton>
              <NSPButton variant="outline" onClick={onDiscard}>
                Discard changes
              </NSPButton>
              <NSPButton onClick={onSave}>Save &amp; continue</NSPButton>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
