import {
  Button,
  Checkbox,
  Dialog,
  Field,
  Flex,
  Input,
  Portal,
  Stack,
  Text,
} from "@chakra-ui/react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import type { GitStatus } from "../../../../../shared/types/git";
import type { GitHubRepository } from "../../../../../shared/types/github";
import { NSPDropdown } from "../../../components/ui/NSPDropdown";
import { useWorkspace } from "../../../app/workspace";
import { colors } from "../../../../../shared/palette";
import { useGitHub } from "../github";

type Props = {
  open: boolean;
  onClose: () => void;
  projectID?: string;
  repository?: GitHubRepository;
  onConnected?: () => void;
};
export default function ConnectRepositoryDialog(props: Props) {
  return props.open ? <ConnectForm {...props} /> : null;
}
function ConnectForm({ onClose, projectID, repository, onConnected }: Props) {
  const github = useGitHub();
  const { projects, refreshProjects } = useWorkspace();
  const [project, setProject] = useState(projectID ?? projects[0]?.id ?? "");
  const [url, setUrl] = useState(repository?.url ?? "");
  const [status, setStatus] = useState<GitStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const [replacing, setReplacing] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const busy = useRef(false);
  useEffect(() => {
    let active = true;
    setStatus(null);
    setError("");
    setReplacing(false);
    setInitializing(false);
    if (!project) return;
    setLoading(true);
    void window.nexspace.git
      .status(project)
      .then((result) => {
        if (active) {
          setStatus(result);
          if (!repository)
            setUrl(
              (current) =>
                current ||
                result.remotes.find((remote) => remote.name === "origin")
                  ?.githubUrl ||
                "",
            );
        }
      })
      .catch((error) => {
        if (active)
          setError(
            error instanceof Error
              ? error.message
              : "Unable to read local repository.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [project, retry]);
  useEffect(() => {
    setReplacing(false);
  }, [url]);
  const origin = status?.remotes.find((remote) => remote.name === "origin");
  const normalized = url
    .trim()
    .replace(/\.git\/?$/i, "")
    .replace(/\/$/, "")
    .toLowerCase();
  const needsReplace = Boolean(
    origin && url.trim() && origin.githubUrl?.toLowerCase() !== normalized,
  );
  const ready =
    status?.state === "ready" ||
    (status?.state === "not-repository" && initializing);
  async function chooseFolder() {
    setError("");
    try {
      const root = await window.nexspace.directory.choose(project);
      if (root) {
        await refreshProjects(true);
        setRetry((value) => value + 1);
      }
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to select folder.",
      );
    }
  }
  async function connect() {
    if (busy.current) return;
    busy.current = true;
    setSaving(true);
    setError("");
    try {
      await window.nexspace.git.connect(project, {
        repositoryUrl: url.trim(),
        initialize: initializing,
        replaceOrigin: replacing,
        expectedOrigin: origin?.url,
      });
      await refreshProjects(true);
      onConnected?.();
      onClose();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to connect repository.",
      );
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }
  return (
    <Dialog.Root
      open
      placement="center"
      size="lg"
      scrollBehavior="inside"
      closeOnInteractOutside={false}
      closeOnEscape={!saving}
      onOpenChange={({ open }) => {
        if (!open && !saving) onClose();
      }}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content bg={colors.surface} color={colors.text}>
            <Dialog.Header>
              <Dialog.Title>Connect GitHub repository</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Stack gap="4">
                <Field.Root>
                  <Field.Label>Nexspace project</Field.Label>
                  <NSPDropdown
                    aria-label="Nexspace project"
                    disabled={Boolean(projectID) || saving}
                    value={project}
                    onChange={(event) => setProject(event.target.value)}
                  >
                    {!projects.length && (
                      <option value="">Create a project first</option>
                    )}
                    {projects.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </NSPDropdown>
                </Field.Root>
                {loading && (
                  <Text role="status" fontSize="sm">
                    Checking local Git repository...
                  </Text>
                )}
                {status?.root && (
                  <Text
                    data-selectable
                    fontSize="xs"
                    color={colors.textMuted}
                    overflowWrap="anywhere"
                  >
                    Local folder: {status.root}
                  </Text>
                )}
                {status && ["unlinked", "missing"].includes(status.state) && (
                  <Stack gap="2" align="flex-start">
                    <Text fontSize="sm" color={colors.warning}>
                      Choose the existing local folder for this project first.
                    </Text>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={saving}
                      onClick={() => void chooseFolder()}
                    >
                      Choose local folder
                    </Button>
                  </Stack>
                )}
                {status?.state === "nested-repository" && (
                  <Text fontSize="sm" color={colors.warning}>
                    Select the Git repository root in Directory:{" "}
                    {status.repositoryRoot}
                  </Text>
                )}
                {status?.state === "git-unavailable" && (
                  <Text fontSize="sm" color={colors.warning}>
                    Install Git and restart Nexspace before connecting a
                    repository.
                  </Text>
                )}
                <Field.Root>
                  <Field.Label>Repository URL</Field.Label>
                  <Input
                    aria-label="GitHub repository URL"
                    placeholder="https://github.com/owner/repository"
                    value={url}
                    disabled={saving || Boolean(repository)}
                    onChange={(event) => setUrl(event.target.value)}
                  />
                </Field.Root>
                {!repository && github.connected && (
                  <Stack gap="2">
                    <NSPDropdown
                      aria-label="Choose GitHub repository"
                      value=""
                      disabled={saving || github.loading}
                      onChange={(event) => setUrl(event.target.value)}
                    >
                      <option value="">
                        Choose from your GitHub repositories...
                      </option>
                      {github.repos.map((repo) => (
                        <option key={repo.id} value={repo.url}>
                          {repo.fullName}
                        </option>
                      ))}
                    </NSPDropdown>
                    <Flex gap="2" align="center">
                      <Button
                        size="xs"
                        variant="ghost"
                        disabled={
                          saving ||
                          github.loading ||
                          github.offline ||
                          github.page <= 1
                        }
                        onClick={() => void github.goToPage(github.page - 1)}
                      >
                        Previous
                      </Button>
                      <Text fontSize="xs" color={colors.textMuted}>
                        Page {github.page}
                        {github.totalPages ? ` / ${github.totalPages}` : ""}
                      </Text>
                      <Button
                        size="xs"
                        variant="ghost"
                        disabled={
                          saving ||
                          github.loading ||
                          github.offline ||
                          !github.hasMore
                        }
                        onClick={() => void github.goToPage(github.page + 1)}
                      >
                        Next
                      </Button>
                    </Flex>
                  </Stack>
                )}
                {!github.connected && !repository && (
                  <Text fontSize="xs" color={colors.textMuted}>
                    Paste a repository URL, or{" "}
                    <Link to="/github" onClick={onClose}>
                      sign in to GitHub
                    </Link>{" "}
                    to choose from your repositories.
                  </Text>
                )}
                {status?.state === "not-repository" && (
                  <Checkbox.Root
                    checked={initializing}
                    disabled={saving}
                    onCheckedChange={({ checked }) =>
                      setInitializing(checked === true)
                    }
                  >
                    <Checkbox.HiddenInput />
                    <Checkbox.Control>
                      <Checkbox.Indicator />
                    </Checkbox.Control>
                    <Checkbox.Label>
                      Initialize Git in this local folder
                    </Checkbox.Label>
                  </Checkbox.Root>
                )}
                {origin && (
                  <Text
                    data-selectable
                    fontSize="xs"
                    color={colors.textMuted}
                    overflowWrap="anywhere"
                  >
                    Current origin: {origin.url}
                  </Text>
                )}
                {needsReplace && (
                  <Checkbox.Root
                    checked={replacing}
                    disabled={saving}
                    onCheckedChange={({ checked }) =>
                      setReplacing(checked === true)
                    }
                  >
                    <Checkbox.HiddenInput />
                    <Checkbox.Control>
                      <Checkbox.Indicator />
                    </Checkbox.Control>
                    <Checkbox.Label>
                      Replace the existing origin with this repository
                    </Checkbox.Label>
                  </Checkbox.Root>
                )}
                <Text fontSize="xs" color={colors.textSubtle}>
                  Sets the local origin remote and saves the repository link. It
                  does not clone, fetch, push, or modify your source files. A
                  pasted URL is not checked for repository access.
                </Text>
                {error && (
                  <Text role="alert" color={colors.error} fontSize="sm">
                    {error}
                  </Text>
                )}
              </Stack>
            </Dialog.Body>
            <Dialog.Footer gap="2">
              <Button variant="ghost" disabled={saving} onClick={onClose}>
                Cancel
              </Button>
              <Button
                loading={saving}
                disabled={
                  loading ||
                  !project ||
                  !url.trim() ||
                  !ready ||
                  (needsReplace && !replacing)
                }
                onClick={() => void connect()}
              >
                Connect repository
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
