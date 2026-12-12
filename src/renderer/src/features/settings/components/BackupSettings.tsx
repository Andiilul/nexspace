import { Dialog, Flex, Heading, Portal, Stack, Text } from "@chakra-ui/react";
import { useEffect, useRef, useState } from "react";
import { NSPButton } from "../../../components/ui/NSPButton";
import { colors } from "../../../../../shared/palette";
import {
  backupStorageKeys,
  type BackupPreview,
  type BackupStorage,
} from "../../../../../shared/types/backup";

function storageSnapshot(): BackupStorage {
  return Object.fromEntries(
    backupStorageKeys.map((key) => [key, localStorage.getItem(key)]),
  ) as BackupStorage;
}
export default function BackupSettings() {
  const [busy, setBusy] = useState<"export" | "inspect" | "restore" | null>(
    null,
  );
  const [preview, setPreview] = useState<BackupPreview | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [restored, setRestored] = useState<{
    safetyPath: string;
    storage: BackupStorage;
  } | null>(null);
  const active = useRef(false);
  const previewID = useRef<string | null>(null);
  useEffect(
    () => () => {
      if (previewID.current)
        void window.nexspace.backup.discard(previewID.current);
    },
    [],
  );
  async function run(kind: "export" | "inspect" | "restore") {
    if (active.current) return;
    active.current = true;
    setBusy(kind);
    setError("");
    setMessage("");
    try {
      if (kind === "export") {
        const path = await window.nexspace.backup.export(storageSnapshot());
        if (path) setMessage(`Backup saved: ${path}`);
      } else if (kind === "inspect") {
        const selected = await window.nexspace.backup.inspect();
        previewID.current = selected?.id ?? null;
        setPreview(selected);
      } else if (preview) {
        const result = await window.nexspace.backup.restore(
          preview.id,
          storageSnapshot(),
        );
        previewID.current = null;
        setRestored(result);
      }
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "The backup operation failed.",
      );
    } finally {
      active.current = false;
      setBusy(null);
    }
  }
  function cancel() {
    if (busy || restored) return;
    if (preview) void window.nexspace.backup.discard(preview.id);
    previewID.current = null;
    setPreview(null);
    setError("");
  }
  function reload() {
    if (!restored) return;
    try {
      for (const key of backupStorageKeys) {
        const value = restored.storage[key];
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, value);
      }
      window.location.reload();
    } catch {
      setError(
        "Workspace data was restored, but local preferences could not be applied. Free some storage and try Reload again.",
      );
    }
  }
  return (
    <Flex
      as="section"
      direction={{ base: "column", md: "row" }}
      gap={{ base: "4", md: "7" }}
      py="6"
      borderBottomWidth="1px"
      borderColor={colors.border}
    >
      <Stack gap="2" width={{ md: "145px", lg: "190px" }} flexShrink="0">
        <Heading size="sm">Data &amp; Backup</Heading>
        <Text fontSize="xs" color={colors.textMuted}>
          Keep a copy of your workspace.
        </Text>
      </Stack>
      <Stack
        flex="1"
        minWidth="0"
        gap="4"
        p="6"
        borderWidth="1px"
        borderColor={colors.border}
        borderRadius="lg"
        bg={colors.surface}
      >
        <Text fontSize="sm">
          Back up projects, milestones, tasks, notes, canvas, profile and saved
          preferences to a .nexspace-backup file.
        </Text>
        <Text fontSize="xs" color={colors.textMuted}>
          Project folders and GitHub sessions are excluded. Directory paths are
          kept; reconnect missing folders after restoring on another device.
          Unsaved edits are not included.
        </Text>
        <Flex gap="3" wrap="wrap">
          <NSPButton
            variant="outline"
            disabled={!!busy || !!preview}
            loading={busy === "export"}
            onClick={() => void run("export")}
          >
            Export backup
          </NSPButton>
          <NSPButton
            variant="outline"
            disabled={!!busy || !!preview}
            loading={busy === "inspect"}
            onClick={() => void run("inspect")}
          >
            Restore backup
          </NSPButton>
        </Flex>
        {message && (
          <Text
            role="status"
            fontSize="sm"
            overflowWrap="anywhere"
            color={colors.textAccent}
          >
            {message}
          </Text>
        )}
        {error && !preview && (
          <Text role="alert" fontSize="sm" color={colors.error}>
            {error}
          </Text>
        )}
      </Stack>
      {preview && (
        <Dialog.Root
          open
          placement="center"
          size="md"
          closeOnEscape={!busy && !restored}
          closeOnInteractOutside={false}
          onOpenChange={({ open }) => {
            if (!open) cancel();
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
                  <Dialog.Title>
                    {restored
                      ? "Workspace restored"
                      : "Restore this workspace?"}
                  </Dialog.Title>
                </Dialog.Header>
                <Dialog.Body>
                  <Stack gap="4">
                    {restored ? (
                      <>
                        <Text>
                          Reload Nexspace to open your restored workspace.
                        </Text>
                        <Text fontSize="sm" color={colors.textMuted}>
                          Your previous workspace was backed up automatically:
                        </Text>
                        <Text fontSize="xs" overflowWrap="anywhere">
                          {restored.safetyPath}
                        </Text>
                      </>
                    ) : (
                      <>
                        <Dialog.Description color={colors.textMuted}>
                          This replaces your current workspace. A safety backup
                          will be created first. If restore fails, the current
                          database stays unchanged.
                        </Dialog.Description>
                        <Stack gap="1" fontSize="sm">
                          <Text fontWeight="semibold" overflowWrap="anywhere">
                            {preview.fileName}
                          </Text>
                          <Text color={colors.textMuted}>
                            {new Date(
                              preview.manifest.createdAt,
                            ).toLocaleString()}{" "}
                            · Nexspace {preview.manifest.appVersion}
                          </Text>
                        </Stack>
                        <Flex gap="4" wrap="wrap">
                          {Object.entries(preview.counts).map(
                            ([label, count]) => (
                              <Stack key={label} gap="1">
                                <Text fontSize="lg" fontWeight="semibold">
                                  {count}
                                </Text>
                                <Text fontSize="xs" color={colors.textMuted}>
                                  {label}
                                </Text>
                              </Stack>
                            ),
                          )}
                        </Flex>
                        {preview.migrated && (
                          <Text fontSize="sm" color={colors.textAccent}>
                            This older backup has been migrated successfully to
                            the current database version.
                          </Text>
                        )}
                        <Text fontSize="xs" color={colors.textMuted}>
                          Existing terminal sessions will close. Your current
                          GitHub login stays on this device; it is not replaced
                          by the backup.
                        </Text>
                      </>
                    )}
                    {error && (
                      <Text role="alert" color={colors.error} fontSize="sm">
                        {error}
                      </Text>
                    )}
                  </Stack>
                </Dialog.Body>
                <Dialog.Footer gap="2">
                  {restored ? (
                    <NSPButton onClick={reload}>Reload Nexspace</NSPButton>
                  ) : (
                    <>
                      <NSPButton
                        variant="ghost"
                        disabled={!!busy}
                        onClick={cancel}
                      >
                        Cancel
                      </NSPButton>
                      <NSPButton
                        loading={busy === "restore"}
                        disabled={!!busy}
                        onClick={() => void run("restore")}
                      >
                        Replace workspace &amp; restore
                      </NSPButton>
                    </>
                  )}
                </Dialog.Footer>
              </Dialog.Content>
            </Dialog.Positioner>
          </Portal>
        </Dialog.Root>
      )}
    </Flex>
  );
}
