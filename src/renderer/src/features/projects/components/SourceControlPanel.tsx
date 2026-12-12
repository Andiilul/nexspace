import {
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  Icon,
  Stack,
  Text,
  Textarea,
} from "@chakra-ui/react";
import { useState } from "react";
import { Link } from "react-router";
import {
  FiCheck,
  FiExternalLink,
  FiGitBranch,
  FiGitCommit,
  FiGithub,
  FiMinus,
  FiPlus,
  FiRefreshCw,
} from "react-icons/fi";
import type { GitFileChange } from "../../../../../shared/types/git";
import type { Project } from "../../../../../shared/types/project";
import { colors } from "../../../../../shared/palette";
import { useWorkspace } from "../../../app/workspace";
import { useProjectDetails } from "../pages/ProjectDetailPage";
import { useGitSource, useGitDiff } from "../hooks/useGitSource";
import ConnectRepositoryDialog from "../../github/components/ConnectRepositoryDialog";

export default function SourceControlPanel({
  project,
  compact = false,
}: {
  project: Project;
  compact?: boolean;
}) {
  const source = useGitSource(project.projectID, project.localdir);
  const { refresh } = useProjectDetails();
  const { refreshProjects } = useWorkspace();
  const [connecting, setConnecting] = useState(false);
  const [selected, setSelected] = useState<{
    path: string;
    staged: boolean;
  } | null>(null);
  const [message, setMessage] = useState("");
  const status = source.status;
  const staged = status?.files.filter((file) => file.staged) ?? [];
  const unstaged = status?.files.filter((file) => file.unstaged) ?? [];
  const current =
    selected &&
    status?.files.some(
      (file) =>
        file.path === selected.path &&
        (selected.staged ? file.staged : file.unstaged),
    )
      ? selected
      : unstaged[0]
        ? { path: unstaged[0].path, staged: false }
        : staged[0]
          ? { path: staged[0].path, staged: true }
          : null;
  const diff = useGitDiff(
    project.projectID,
    compact ? undefined : current?.path,
    current?.staged ?? false,
    status,
  );
  const remote =
    status?.remotes.find((remote) => remote.name === "origin") ??
    status?.remotes[0];
  const fallback = {
    unlinked: "Connect a local folder in Directory to see its Git repository.",
    missing:
      "The connected folder is missing or is not a directory. Update it in Directory.",
    "not-repository":
      "This folder does not have a Git repository yet. Connect a GitHub repository to initialize it.",
    "git-unavailable":
      "Git is not installed or could not be found. Install Git, then restart Nexspace.",
    "nested-repository":
      "This folder is inside another Git repository. Select the repository root in Directory to manage it safely.",
    ready: "",
  };
  function list(title: string, files: GitFileChange[], isStaged: boolean) {
    return (
      <Stack gap="2">
        <Flex gap="2" align="center" justify="space-between">
          <Text fontSize="xs" fontWeight="semibold" color={colors.textMuted}>
            {title} · {files.length}
          </Text>
          <Button
            size="xs"
            variant="ghost"
            disabled={source.busy || source.loading || !files.length}
            onClick={() => void (isStaged ? source.unstage() : source.stage())}
          >
            {isStaged ? "Unstage all" : "Stage all"}
          </Button>
        </Flex>
        {files.map((file) => (
          <Flex
            key={file.path}
            gap="1"
            align="center"
            minWidth="0"
            p="1"
            rounded="md"
            bg={
              current?.path === file.path && current.staged === isStaged
                ? colors.surfaceSelected
                : undefined
            }
          >
            <Button
              size="xs"
              variant="ghost"
              flex="1"
              minWidth="0"
              justifyContent="flex-start"
              onClick={() => setSelected({ path: file.path, staged: isStaged })}
              title={
                file.oldPath ? `${file.oldPath} → ${file.path}` : file.path
              }
            >
              <Text
                as="span"
                color={file.conflict ? colors.error : colors.warning}
              >
                {file.conflict ? "!" : isStaged ? file.index : file.workingTree}
              </Text>
              <Text as="span" truncate>
                {file.path}
              </Text>
            </Button>
            <Button
              size="xs"
              variant="ghost"
              disabled={source.busy || source.loading}
              aria-label={`${isStaged ? "Unstage" : "Stage"} ${file.path}`}
              onClick={() =>
                void (isStaged
                  ? source.unstage(file.path)
                  : source.stage(file.path))
              }
            >
              <Icon as={isStaged ? FiMinus : FiPlus} />
            </Button>
          </Flex>
        ))}
        {!files.length && (
          <Text fontSize="xs" color={colors.textSubtle}>
            No {isStaged ? "staged" : "unstaged"} changes.
          </Text>
        )}
      </Stack>
    );
  }
  return (
    <Stack
      gap="4"
      p={{ base: "4", md: "5" }}
      bg={colors.surface}
      borderWidth="1px"
      borderColor={colors.border}
      rounded="xl"
      minWidth="0"
    >
      <Flex justify="space-between" align="center" gap="3" wrap="wrap">
        <Flex gap="2" align="center">
          <Icon as={FiGitBranch} color={colors.accent} />
          <Heading as="h3" fontSize="md">
            Source Control
          </Heading>
        </Flex>
        <Flex gap="2">
          {compact && (
            <Button size="xs" variant="ghost" asChild>
              <Link
                to={`/projects/${encodeURIComponent(project.projectID)}/source-control`}
              >
                Open panel ↗
              </Link>
            </Button>
          )}
          <Button
            size="xs"
            variant="ghost"
            aria-label="Refresh Git status"
            loading={source.loading}
            disabled={source.busy}
            onClick={() => void source.refresh()}
          >
            <FiRefreshCw />
          </Button>
        </Flex>
      </Flex>
      {source.error && (
        <Text role="alert" fontSize="sm" color={colors.error}>
          {source.error}
        </Text>
      )}
      {source.loading && !status && (
        <Text role="status" fontSize="sm" color={colors.textMuted}>
          Reading local Git repository...
        </Text>
      )}
      {status && status.state !== "ready" && (
        <Stack gap="3" align="flex-start">
          <Text fontSize="sm" color={colors.textMuted}>
            {fallback[status.state]}
          </Text>
          {status.repositoryRoot && (
            <Text data-selectable fontSize="xs" overflowWrap="anywhere">
              Repository root: {status.repositoryRoot}
            </Text>
          )}
          <Flex gap="2" wrap="wrap">
            <Button asChild size="sm" variant="outline">
              <Link
                to={`/projects/${encodeURIComponent(project.projectID)}/directory`}
              >
                Open Directory
              </Link>
            </Button>
            {status.state === "not-repository" && (
              <Button size="sm" onClick={() => setConnecting(true)}>
                <FiGithub />
                Connect to GitHub repo
              </Button>
            )}
          </Flex>
        </Stack>
      )}
      {status?.state === "ready" && (
        <>
          <Flex align="center" gap="2" wrap="wrap">
            <Icon as={FiGitBranch} color={colors.accent} />
            <Text fontSize="sm" fontWeight="semibold">
              {status.branch ??
                `Detached HEAD · ${status.head?.slice(0, 7) ?? ""}`}
            </Text>
            {!status.head && <Badge>No commits yet</Badge>}
            <Badge>
              {status.files.length
                ? `${status.files.length} changed files`
                : "Clean"}
            </Badge>
            {status.upstream && (
              <Text fontSize="xs" color={colors.textMuted}>
                {status.upstream} · ↑{status.ahead} ↓{status.behind}
              </Text>
            )}
          </Flex>
          <Text
            data-selectable
            fontSize="xs"
            color={colors.textMuted}
            overflowWrap="anywhere"
          >
            {status.root}
          </Text>
          {remote && (
            <Stack gap="2">
              <Flex align="center" gap="2" wrap="wrap">
                <Badge>{remote.name}</Badge>
                <Text data-selectable fontSize="xs" overflowWrap="anywhere">
                  {remote.githubUrl ?? remote.url}
                </Text>
                {remote.githubUrl && (
                  <Button
                    size="xs"
                    variant="ghost"
                    aria-label="Open repository on GitHub"
                    onClick={() =>
                      void window.nexspace
                        .openExternal(remote.githubUrl!)
                        .catch(() => {})
                    }
                  >
                    <FiExternalLink />
                  </Button>
                )}
              </Flex>
              {status.remotes
                .filter((item) => item.name !== remote.name)
                .map((item) => (
                  <Text
                    key={item.name}
                    fontSize="xs"
                    color={colors.textMuted}
                    overflowWrap="anywhere"
                  >
                    {item.name}: {item.githubUrl ?? item.url}
                  </Text>
                ))}
            </Stack>
          )}
          <Button
            size="xs"
            variant="outline"
            alignSelf="flex-start"
            disabled={source.busy}
            onClick={() => setConnecting(true)}
          >
            <FiGithub />
            {remote ? "Connect / change GitHub repo" : "Connect to GitHub repo"}
          </Button>
          {!compact && (
            <>
              <Flex
                direction={{ base: "column", lg: "row" }}
                gap="5"
                align="stretch"
              >
                <Stack
                  gap="4"
                  width={{ base: "full", lg: "320px" }}
                  flexShrink="0"
                >
                  {list("STAGED CHANGES", staged, true)}
                  {list("CHANGES", unstaged, false)}
                  <Textarea
                    aria-label="Commit message"
                    placeholder="Commit message..."
                    value={message}
                    maxLength={10000}
                    disabled={source.busy}
                    onChange={(event) => setMessage(event.target.value)}
                  />
                  <Button
                    size="sm"
                    loading={source.busy}
                    disabled={
                      source.loading ||
                      !staged.length ||
                      !message.trim() ||
                      status.files.some((file) => file.conflict)
                    }
                    onClick={() => {
                      void source.commit(message).then((saved) => {
                        if (saved) setMessage("");
                      });
                    }}
                  >
                    <FiCheck />
                    Commit staged
                  </Button>
                  <Text fontSize="xs" color={colors.textSubtle}>
                    Creates a local commit using your Git identity. Nothing is
                    pushed to GitHub.
                  </Text>
                </Stack>
                <Stack
                  flex="1"
                  minWidth="0"
                  gap="0"
                  borderWidth="1px"
                  borderColor={colors.border}
                  rounded="lg"
                  overflow="hidden"
                >
                  <Flex p="3" gap="2" wrap="wrap" bg={colors.surfaceRaised}>
                    <Text fontSize="xs" overflowWrap="anywhere">
                      {current?.path ?? "Working tree clean"}
                    </Text>
                    {current && (
                      <Badge>
                        {current.staged ? "Staged diff" : "Working diff"}
                      </Badge>
                    )}
                  </Flex>
                  {diff.error && (
                    <Text p="4" role="alert" fontSize="xs" color={colors.error}>
                      {diff.error}
                    </Text>
                  )}
                  {diff.loading ? (
                    <Text p="4" role="status" fontSize="sm">
                      Loading diff...
                    </Text>
                  ) : (
                    <Box
                      as="pre"
                      data-selectable
                      whiteSpace="pre"
                      userSelect="text"
                      overflowX="auto"
                      p="4"
                      fontSize="xs"
                      lineHeight="1.7"
                      minHeight="200px"
                      maxHeight="60vh"
                      bg={colors.canvas}
                    >
                      {current
                        ? diff.diff
                        : "No changes. Your working tree is clean."}
                    </Box>
                  )}
                </Stack>
              </Flex>
              {!!status.commits.length && (
                <Stack gap="2">
                  <Text fontSize="xs" color={colors.textMuted}>
                    RECENT LOCAL COMMITS
                  </Text>
                  {status.commits.map((commit) => (
                    <Flex key={commit.id} gap="3" align="center" minWidth="0">
                      <Icon as={FiGitCommit} color={colors.accent} />
                      <Text
                        fontSize="xs"
                        fontFamily="mono"
                        color={colors.textMuted}
                      >
                        {commit.shortID}
                      </Text>
                      <Text
                        fontSize="sm"
                        truncate
                        title={`${commit.author} · ${commit.date}`}
                      >
                        {commit.message}
                      </Text>
                    </Flex>
                  ))}
                </Stack>
              )}
            </>
          )}
        </>
      )}
      <ConnectRepositoryDialog
        open={connecting}
        projectID={project.projectID}
        onClose={() => setConnecting(false)}
        onConnected={() => {
          void source.refresh();
          void refresh();
          void refreshProjects(true);
        }}
      />
    </Stack>
  );
}
