import { Button, Dialog, Portal, Stack, Text } from "@chakra-ui/react";
import { useState } from "react";
import { colors } from "../../../../../shared/palette";

export default function CanvasLeaveDialog({
  onSave,
  onDiscard,
  onCancel,
}: {
  onSave: () => Promise<boolean>;
  onDiscard: () => void;
  onCancel: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function save() {
    setSaving(true);
    setError("");
    try {
      if (!(await onSave()))
        setError("Canvas could not be saved. Check the canvas and try again.");
    } catch {
      setError("Canvas could not be saved. Please try again.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <Dialog.Root
      open
      placement="center"
      closeOnInteractOutside={false}
      closeOnEscape={!saving}
      onOpenChange={({ open }) => {
        if (!open && !saving) onCancel();
      }}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content bg={colors.surface} color={colors.text}>
            <Dialog.Header>
              <Dialog.Title>Save canvas changes?</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Stack gap="3">
                <Text>
                  Your element changes have not been saved. Save them before
                  leaving?
                </Text>
                <Text fontSize="sm" color={colors.textMuted}>
                  Pan and zoom are saved automatically for existing canvases.
                </Text>
                {error && (
                  <Text role="alert" color={colors.error}>
                    {error}
                  </Text>
                )}
              </Stack>
            </Dialog.Body>
            <Dialog.Footer gap="2" flexWrap="wrap">
              <Button variant="ghost" disabled={saving} onClick={onCancel}>
                Stay on canvas
              </Button>
              <Button variant="outline" disabled={saving} onClick={onDiscard}>
                Discard changes
              </Button>
              <Button loading={saving} onClick={() => void save()}>
                Save &amp; continue
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
