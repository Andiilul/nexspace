import {
  Button,
  Field,
  Flex,
  Heading,
  Input,
  Stack,
  Text,
  Textarea,
} from "@chakra-ui/react";
import { useRef, useState } from "react";
import { useProjectDetails } from "./ProjectDetailPage";
import { useWorkspace } from "../../../app/workspace";
import { colors } from "../../../../../shared/palette";

export default function ProjectSettingsPage() {
  const { details, refresh } = useProjectDetails();
  const { refreshProjects } = useWorkspace();
  const project = details.project;
  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const busy = useRef(false);
  const dirty = name !== project.name || description !== project.description;
  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (busy.current) return;
    setError("");
    setSaved(false);
    if (!name.trim() || name.trim().length > 80) {
      setError("Name is required (maximum 80 characters).");
      return;
    }
    busy.current = true;
    setSaving(true);
    try {
      const updated = await window.nexspace.projects.update(project.projectID, {
        name: name.trim(),
        description,
      });
      setName(updated.name);
      setDescription(updated.description);
      await refresh();
      await refreshProjects(true);
      setSaved(true);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to save project.",
      );
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }
  return (
    <Stack gap="6" width="full" maxWidth="800px">
      <Stack gap="2">
        <Heading as="h2" fontSize="2xl">
          Project Settings
        </Heading>
        <Text color={colors.textMuted} fontSize="sm">
          Update the name and description of this project.
        </Text>
      </Stack>
      <form onSubmit={save}>
        <Stack gap="5">
          <Field.Root required>
            <Field.Label>Project name</Field.Label>
            <Input
              aria-label="Project name"
              required
              maxLength={80}
              value={name}
              disabled={saving}
              onChange={(event) => {
                setName(event.target.value);
                setSaved(false);
              }}
            />
          </Field.Root>
          <Field.Root>
            <Field.Label>Description</Field.Label>
            <Textarea
              aria-label="Project description"
              minHeight="220px"
              resize="vertical"
              value={description}
              disabled={saving}
              onChange={(event) => {
                setDescription(event.target.value);
                setSaved(false);
              }}
            />
          </Field.Root>
          {error && (
            <Text role="alert" color={colors.error} fontSize="sm">
              {error}
            </Text>
          )}
          <Flex align="center" gap="3" wrap="wrap">
            <Button type="submit" loading={saving} disabled={!dirty}>
              Save changes
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={saving || !dirty}
              onClick={() => {
                setName(project.name);
                setDescription(project.description);
                setError("");
                setSaved(false);
              }}
            >
              Reset
            </Button>
            {saved && (
              <Text role="status" fontSize="sm" color={colors.success}>
                Project updated.
              </Text>
            )}
          </Flex>
        </Stack>
      </form>
    </Stack>
  );
}
