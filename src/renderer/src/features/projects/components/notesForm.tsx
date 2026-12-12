import {
  Button,
  Checkbox,
  Dialog,
  Field,
  Input,
  Portal,
  Stack,
  Text,
} from "@chakra-ui/react";
import { useState } from "react";
import { useWorkspace } from "../../../app/workspace";
import NSPRichTextEditor from "../../../components/ui/NSPRichTextEditor";
import { colors } from "../../../../../shared/palette";
import { validateNoteContent } from "../../../../../shared/types/notes";

export interface NotesFormProps {
  open: boolean;
  projectID: string;
  reminder?: boolean;
  note?: import("../../../../../shared/types/project").ProjectNote;
  onCancel: () => void;
  onSkip?: () => void;
  onSaved: () => void;
}
export default function NotesForm(props: NotesFormProps) {
  return props.open ? (
    <NoteForm key={props.note?.noteID ?? "new"} {...props} />
  ) : null;
}
function NoteForm({
  projectID,
  reminder,
  note,
  onCancel,
  onSkip,
  onSaved,
}: NotesFormProps) {
  const { preferences, setPreferences } = useWorkspace();
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [title, setTitle] = useState(note?.title ?? "");
  const [content, setContent] = useState(note?.content ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  function rememberChoice() {
    if (reminder && dontShowAgain)
      setPreferences({ ...preferences, noteReminder: false });
  }
  async function save() {
    if (saving) return;
    setError("");
    try {
      validateNoteContent(content);
      if (!title.trim()) throw new Error("Judul note wajib diisi.");
      setSaving(true);
      if (note)
        await window.nexspace.projects.notes.update(projectID, note.noteID, {
          title,
          content,
        });
      else
        await window.nexspace.projects.notes.create({
          projectID,
          title,
          content,
        });
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Gagal menyimpan note.",
      );
      setSaving(false);
      return;
    }
    rememberChoice();
    onSaved();
  }
  return (
    <Dialog.Root
      open
      placement="center"
      size="lg"
      scrollBehavior="inside"
      closeOnEscape={!saving}
      closeOnInteractOutside={false}
      onOpenChange={({ open }) => {
        if (!open && !saving) onCancel();
      }}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content
            bg={colors.surface}
            color={colors.text}
            borderColor={colors.border}
            borderWidth="1px"
          >
            <Dialog.Header>
              <Stack gap="2">
                <Dialog.Title>
                  {reminder
                    ? "Write a note for your next session?"
                    : note
                      ? "Edit Progress Note"
                      : "Create Progress Note"}
                </Dialog.Title>
                <Dialog.Description color={colors.textMuted}>
                  {reminder
                    ? "Catat posisi terakhirmu dan langkah berikutnya. Boleh dilewati."
                    : "Simpan progress, keputusan, atau rencana berikutnya."}
                </Dialog.Description>
              </Stack>
            </Dialog.Header>
            <Dialog.Body>
              <Stack gap="4">
                <Field.Root>
                  <Field.Label>Judul</Field.Label>
                  <Input
                    aria-label="Note title"
                    value={title}
                    maxLength={120}
                    disabled={saving}
                    placeholder="Next session: ..."
                    onChange={(event) => setTitle(event.target.value)}
                  />
                </Field.Root>
                <NSPRichTextEditor
                  initialContent={note?.content}
                  onChange={setContent}
                  disabled={saving}
                />
                {reminder && (
                  <Stack gap="1">
                    <Checkbox.Root
                      checked={dontShowAgain}
                      disabled={saving}
                      onCheckedChange={({ checked }) =>
                        setDontShowAgain(checked === true)
                      }
                    >
                      <Checkbox.HiddenInput aria-describedby="note-reminder-help" />
                      <Checkbox.Control>
                        <Checkbox.Indicator />
                      </Checkbox.Control>
                      <Checkbox.Label>Don't show again</Checkbox.Label>
                    </Checkbox.Root>
                    <Text
                      id="note-reminder-help"
                      fontSize="xs"
                      color={colors.textMuted}
                    >
                      You can change this back in Settings &gt; Projects.
                    </Text>
                  </Stack>
                )}
                {error && (
                  <Text role="alert" color={colors.error} fontSize="sm">
                    {error}
                  </Text>
                )}
              </Stack>
            </Dialog.Body>
            <Dialog.Footer gap="2" flexWrap="wrap">
              <Button variant="ghost" disabled={saving} onClick={onCancel}>
                {reminder ? "Stay in project" : "Cancel"}
              </Button>
              {reminder && (
                <Button
                  variant="outline"
                  disabled={saving}
                  onClick={() => {
                    rememberChoice();
                    onSkip?.();
                  }}
                >
                  Skip &amp; continue
                </Button>
              )}
              <Button loading={saving} onClick={() => void save()}>
                {reminder
                  ? "Save & continue"
                  : note
                    ? "Save changes"
                    : "Save note"}
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
