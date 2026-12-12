import { Dialog, Portal, Stack, Text } from "@chakra-ui/react";
import { useRef, useState, type RefObject } from "react";
import { NSPButton } from "../../../components/ui/NSPButton";
import { NSPDropdown } from "../../../components/ui/NSPDropdown";
import { NSPSwitch } from "../../../components/ui/NSPSwitch";
import { colors } from "../../../../../shared/palette";

export default function CanvasExportForm({
  container,
  onClose,
  onExport,
}: {
  container: RefObject<HTMLDivElement | null>;
  onClose: () => void;
  onExport: (
    format: "png" | "jpg",
    withBackground: boolean,
  ) => Promise<boolean>;
}) {
  const [format, setFormat] = useState<"png" | "jpg">("png");
  const [withBackground, setWithBackground] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  async function submit() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      if (await onExport(format, withBackground)) onClose();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to export canvas.",
      );
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <Dialog.Root
      open
      placement="center"
      size="sm"
      closeOnEscape={!busy}
      closeOnInteractOutside={!busy}
      onOpenChange={({ open }) => {
        if (!open && !busy) onClose();
      }}
    >
      <Portal container={container}>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content
            bg={colors.surface}
            color={colors.text}
            borderWidth="1px"
            borderColor={colors.border}
          >
            <Dialog.Header>
              <Dialog.Title>Export canvas</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Stack gap="4">
                <Dialog.Description color={colors.textMuted}>
                  Export the whole canvas without toolbars or the grid.
                </Dialog.Description>
                <Stack as="label" gap="2" fontSize="sm">
                  Format
                  <NSPDropdown
                    aria-label="Export format"
                    value={format}
                    disabled={busy}
                    onChange={(event) =>
                      setFormat(event.target.value as "png" | "jpg")
                    }
                  >
                    <option value="png">PNG</option>
                    <option value="jpg">JPG</option>
                  </NSPDropdown>
                </Stack>
                <NSPSwitch
                  checked={withBackground}
                  disabled={busy}
                  onCheckedChange={({ checked }) => setWithBackground(checked)}
                >
                  With background
                </NSPSwitch>
                <Text fontSize="xs" color={colors.textMuted}>
                  {withBackground
                    ? "Use the current canvas background."
                    : format === "png"
                      ? "Transparent background."
                      : "JPG does not support transparency; the background will be white."}
                </Text>
                {error && (
                  <Text role="alert" color={colors.error} fontSize="sm">
                    {error}
                  </Text>
                )}
              </Stack>
            </Dialog.Body>
            <Dialog.Footer gap="2">
              <NSPButton variant="ghost" disabled={busy} onClick={onClose}>
                Cancel
              </NSPButton>
              <NSPButton loading={busy} onClick={() => void submit()}>
                Export image
              </NSPButton>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
