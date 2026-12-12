import {
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  Icon,
  Input,
  Stack,
  Text,
} from "@chakra-ui/react";
import { useState } from "react";
import { Link } from "react-router";
import {
  FiCheck,
  FiExternalLink,
  FiFileText,
  FiGitBranch,
  FiGitCommit,
  FiGithub,
  FiLink,
  FiMinus,
  FiPlus,
  FiRefreshCw,
} from "react-icons/fi";
import type { Project } from "../../../../../shared/types/project";
import { colors } from "../../../../../shared/palette";
import { NSPDropdown } from "../../../components/ui/NSPDropdown";
import { demoRepos, useGitHubPrototype } from "../../github/prototype";
import ConnectRepositoryDialog from "../../github/components/ConnectRepositoryDialog";

type ChangedFile = {
  id: string;
  path: string;
  status: "M" | "A" | "D";
  staged: boolean;
};
const sampleFiles: ChangedFile[] = [
  { id: "file-app", path: "src/App.tsx", status: "M", staged: false },
  { id: "file-readme", path: "README.md", status: "M", staged: false },
  {
    id: "file-component",
    path: "src/components/ProjectHeader.tsx",
    status: "A",
    staged: false,
  },
];

export default function SourceControlPanel({
  project,
  compact = false,
}: {
  project: Project;
  compact?: boolean;
}) {
  const { state, unlink } = useGitHubPrototype();
  const repo = demoRepos.find(
    (item) => item.id === state.links[project.projectID],
  );
  const [connecting, setConnecting] = useState(false);
  const [localPreview, setLocalPreview] = useState(false);
  const [files, setFiles] = useState<ChangedFile[]>(sampleFiles);
  const [selected, setSelected] = useState("file-app");
  const [branch, setBranch] = useState("main");
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [commits, setCommits] = useState<{ id: string; message: string }[]>([]);
  const ready = Boolean(repo) || localPreview;
  const staged = files.filter((file) => file.staged);
  const unstaged = files.filter((file) => !file.staged);
  const file = files.find((item) => item.id === selected) ?? files[0];
  function commit() {
    if (!staged.length || !message.trim()) return;
    setCommits((current) => [
      { id: crypto.randomUUID().slice(0, 7), message: message.trim() },
      ...current,
    ]);
    setFiles((current) => current.filter((item) => !item.staged));
    setMessage("");
    setNotice("Demo commit created. Your actual repository has not changed.");
  }
  function changeList(title: string, items: ChangedFile[], isStaged: boolean) {
    return (
      <Stack gap="2">
        <Flex align="center" justify="space-between" gap="2">
          <Flex align="center" gap="2">
            <Text fontSize="xs" fontWeight="semibold" color={colors.textMuted}>
              {title}
            </Text>
            <Badge>{items.length}</Badge>
          </Flex>
          <Button
            size="xs"
            variant="ghost"
            disabled={!items.length}
            onClick={() =>
              setFiles((current) =>
                current.map((item) => ({ ...item, staged: !isStaged })),
              )
            }
          >
            {isStaged ? "Unstage all" : "Stage all"}
          </Button>
        </Flex>
        {items.map((item) => (
          <Flex
            key={item.id}
            align="center"
            gap="2"
            bg={file?.id === item.id ? colors.surfaceSelected : "transparent"}
            borderRadius="md"
            p="1"
          >
            <Button
              variant="ghost"
              size="sm"
              flex="1"
              minWidth="0"
              justifyContent="flex-start"
              gap="2"
              onClick={() => setSelected(item.id)}
            >
              <Text
                as="span"
                fontSize="xs"
                color={item.status === "A" ? colors.accent : colors.warning}
              >
                {item.status}
              </Text>
              <Text as="span" truncate fontSize="xs">
                {item.path}
              </Text>
            </Button>
            <Button
              size="xs"
              variant="ghost"
              aria-label={`${isStaged ? "Unstage" : "Stage"} ${item.path}`}
              title={isStaged ? "Unstage file" : "Stage file"}
              onClick={() =>
                setFiles((current) =>
                  current.map((entry) =>
                    entry.id === item.id
                      ? { ...entry, staged: !entry.staged }
                      : entry,
                  ),
                )
              }
            >
              <Icon as={isStaged ? FiMinus : FiPlus} />
            </Button>
          </Flex>
        ))}
        {!items.length && (
          <Text fontSize="xs" color={colors.textSubtle} px="2">
            {isStaged
              ? "Stage files to include them in your commit."
              : "No unstaged changes."}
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
      borderRadius="xl"
      minWidth="0"
    >
      <Flex justify="space-between" align="center" gap="3" wrap="wrap">
        <Flex gap="2" align="center">
          <Icon as={FiGitBranch} color={colors.accent} />
          <Heading as="h3" fontSize="md">
            Source Control
          </Heading>
          <Badge color={colors.warning} variant="outline">
            Prototype
          </Badge>
        </Flex>
        {compact ? (
          <Button size="xs" variant="ghost" asChild>
            <Link
              to={`/projects/${encodeURIComponent(project.projectID)}/source-control`}
            >
              Open panel ↗
            </Link>
          </Button>
        ) : (
          ready && (
            <Button
              size="xs"
              variant="ghost"
              aria-label="Refresh demo Git status"
              title="Refresh demo Git status"
              onClick={() =>
                setNotice("Demo status refreshed. No Git command was executed.")
              }
            >
              <Icon as={FiRefreshCw} />
            </Button>
          )
        )}
      </Flex>
      {!ready ? (
        <Stack gap="3" align="flex-start">
          <Text fontWeight="medium" fontSize="sm">
            Bring your repository into the picture.
          </Text>
          <Text fontSize="sm" color={colors.textMuted}>
            See your branch, remote, and working changes alongside your project.
          </Text>
          {!project.localdir && (
            <Text fontSize="xs" color={colors.textMuted}>
              This project has no local folder yet. You can still explore the
              demo.
            </Text>
          )}
          <Flex gap="2" wrap="wrap">
            <Button size="sm" onClick={() => setConnecting(true)}>
              <Icon as={FiGithub} />
              Connect to GitHub repo
            </Button>
            {!compact && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setLocalPreview(true)}
              >
                Preview local Git repo
              </Button>
            )}
            <Button size="sm" variant="ghost" asChild>
              <Link
                to={`/projects/${encodeURIComponent(project.projectID)}/directory`}
              >
                Open Directory ↗
              </Link>
            </Button>
          </Flex>
        </Stack>
      ) : (
        <>
          <Flex align="center" justify="space-between" gap="3" wrap="wrap">
            <Flex align="center" gap="2">
              <Icon as={FiGitBranch} color={colors.accent} />
              <Text fontSize="sm" fontWeight="semibold">
                {branch}
              </Text>
              <Badge>
                {files.length ? `${files.length} changes` : "Clean"}
              </Badge>
            </Flex>
            {repo ? (
              <Flex gap="2" align="center">
                <Icon as={FiGithub} />
                <Text fontSize="xs">
                  {repo.owner}/{repo.name}
                </Text>
                {!repo.private && (
                  <Button
                    size="xs"
                    variant="ghost"
                    aria-label="Open remote on GitHub"
                    onClick={() => {
                      void window.nexspace
                        .openExternal(
                          `https://github.com/${repo.owner}/${repo.name}`,
                        )
                        .catch((error) => setNotice(String(error)));
                    }}
                  >
                    <Icon as={FiExternalLink} />
                  </Button>
                )}
              </Flex>
            ) : (
              <Button
                size="xs"
                variant="outline"
                onClick={() => setConnecting(true)}
              >
                <Icon as={FiLink} />
                Add GitHub remote
              </Button>
            )}
          </Flex>
          {!compact && (
            <>
              <Flex justify="space-between" gap="3" align="center" wrap="wrap">
                <Text
                  fontSize="xs"
                  color={colors.textMuted}
                  overflowWrap="anywhere"
                >
                  Demo working tree ·{" "}
                  {project.localdir ?? `D:/Projects/${project.name}`}
                </Text>
                <NSPDropdown
                  size="xs"
                  width="180px"
                  aria-label="Demo branch"
                  value={branch}
                  onChange={(event) => setBranch(event.target.value)}
                >
                  <option value="main">main</option>
                  <option value="feature/source-control">
                    feature/source-control
                  </option>
                </NSPDropdown>
              </Flex>
              <Flex
                gap="5"
                direction={{ base: "column", lg: "row" }}
                align="stretch"
              >
                <Stack
                  gap="4"
                  width={{ base: "full", lg: "310px" }}
                  flexShrink="0"
                >
                  {changeList("STAGED CHANGES", staged, true)}
                  {changeList("CHANGES", unstaged, false)}
                  <Input
                    size="sm"
                    aria-label="Demo commit message"
                    placeholder="Commit message…"
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    maxLength={160}
                  />
                  <Button
                    size="sm"
                    disabled={!staged.length || !message.trim()}
                    onClick={commit}
                  >
                    <Icon as={FiCheck} />
                    Commit staged · demo
                  </Button>
                </Stack>
                <Stack
                  gap="0"
                  flex="1"
                  minWidth="0"
                  borderWidth="1px"
                  borderColor={colors.border}
                  borderRadius="lg"
                  overflow="hidden"
                >
                  <Flex gap="2" align="center" p="3" bg={colors.surfaceRaised}>
                    <Icon as={FiFileText} />
                    <Text fontSize="xs" overflowWrap="anywhere">
                      {file?.path ?? "Working tree clean"}
                    </Text>
                    <Badge ml="auto">Sample diff</Badge>
                  </Flex>
                  {file ? (
                    <Box
                      as="pre"
                      p="4"
                      overflowX="auto"
                      fontSize="xs"
                      lineHeight="2"
                      bg={colors.canvas}
                      flex="1"
                    >
                      <Text
                        as="span"
                        color={colors.textMuted}
                      >{`@@ ${file.path} @@\n`}</Text>
                      <Text as="span" color={colors.warning}>
                        {"- Previous project heading\n"}
                      </Text>
                      <Text as="span" color={colors.accent}>
                        {
                          "+ Your project, connected to its source.\n+ Keep the next step within reach.\n"
                        }
                      </Text>
                    </Box>
                  ) : (
                    <Stack
                      align="center"
                      justify="center"
                      flex="1"
                      minHeight="160px"
                      gap="2"
                    >
                      <Icon as={FiCheck} color={colors.accent} />
                      <Text fontSize="sm">All caught up.</Text>
                      <Text fontSize="xs" color={colors.textMuted}>
                        No sample changes remain.
                      </Text>
                    </Stack>
                  )}
                </Stack>
              </Flex>
              {commits.length > 0 && (
                <Stack gap="2">
                  <Text fontSize="xs" color={colors.textMuted}>
                    SESSION COMMITS · DEMO
                  </Text>
                  {commits.map((item) => (
                    <Flex key={item.id} gap="3" align="center">
                      <Icon as={FiGitCommit} color={colors.accent} />
                      <Text fontSize="xs" color={colors.textMuted}>
                        {item.id}
                      </Text>
                      <Text fontSize="sm">{item.message}</Text>
                    </Flex>
                  ))}
                </Stack>
              )}
              <Flex gap="2" wrap="wrap">
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => {
                    setFiles(sampleFiles);
                    setNotice("Sample changes restored.");
                  }}
                >
                  Reset demo changes
                </Button>
                {repo && (
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => {
                      unlink(project.projectID);
                      setLocalPreview(true);
                      setNotice("Demo remote removed.");
                    }}
                  >
                    Disconnect demo remote
                  </Button>
                )}
              </Flex>
            </>
          )}
        </>
      )}
      {notice && (
        <Text role="status" fontSize="xs" color={colors.accent}>
          {notice}
        </Text>
      )}
      <Text fontSize="xs" color={colors.textSubtle}>
        Simulated Git data · no local files, remotes, branches, or commits are
        modified.
      </Text>
      <ConnectRepositoryDialog
        open={connecting}
        projectID={project.projectID}
        onClose={() => setConnecting(false)}
      />
    </Stack>
  );
}
