import ConnectRepositoryDialog from "./ConnectRepositoryDialog";
import { useWorkspace } from "../../../app/workspace";
import { NSPButton } from "../../../components/ui/NSPButton";
import { repositoryKey } from "../repository-projects";
import type { GitHubRepository } from "../../../../../shared/types/github";
import { Link } from "react-router";
import { GitHubLoadingStatus, GitHubPanelSkeleton } from "./GitHubLoading";
import ContributionGraph from "./ContributionGraph";
import GitHubDisconnectDialog from "./GitHubDisconnectDialog";
import {
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  Grid,
  Icon,
  Image,
  Input,
  Stack,
  Text,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import {
  FiChevronLeft,
  FiChevronRight,
  FiWifiOff,
  FiCheck,
  FiCopy,
  FiExternalLink,
  FiGithub,
  FiRefreshCw,
  FiSearch,
} from "react-icons/fi";
import { colors } from "../../../../../shared/palette";
import { useGitHub } from "../github";

export default function GitHubPanel({
  overview = false,
}: {
  overview?: boolean;
}) {
  const github = useGitHub();
  const { projects, refreshProjects } = useWorkspace();
  const [connectRepo, setConnectRepo] = useState<GitHubRepository | null>(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [disconnectOpen, setDisconnectOpen] = useState(false);
  useEffect(() => {
    setSearch("");
  }, [github.page]);
  useEffect(() => {
    if (!overview && github.connected) void refreshProjects(true);
  }, [overview, github.connected, github.repos, refreshProjects]);
  const lastPage =
    github.totalPages ?? (github.hasMore ? github.page + 1 : github.page);
  const startPage = Math.max(1, Math.min(github.page - 2, lastPage - 4));
  const pages = Array.from(
    { length: Math.min(5, lastPage - startPage + 1) },
    (_, index) => startPage + index,
  );
  const repos = github.repos.filter((repo) =>
    repo.fullName.toLocaleLowerCase().includes(search.toLocaleLowerCase()),
  );
  async function open(url: string) {
    setError("");
    try {
      await window.nexspace.openExternal(url);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Gagal membuka browser.",
      );
    }
  }
  return (
    <Stack
      gap="5"
      p={{ base: "4", md: "6" }}
      my={overview ? "6" : "0"}
      bg={colors.surface}
      borderWidth="1px"
      borderColor={colors.border}
      borderRadius="xl"
    >
      <Flex align="center" justify="space-between" gap="3" wrap="wrap">
        <Flex align="center" gap="3">
          <Icon as={FiGithub} boxSize="6" />
          <Heading as="h2" fontSize="lg">
            My GitHub
          </Heading>
          {github.connected && (
            <Badge color={github.offline ? colors.warning : colors.accent}>
              {github.offline ? "Offline" : "Connected"}
            </Badge>
          )}
        </Flex>
        <Flex gap="2">
          {github.connected && (
            <Button
              size="xs"
              variant="ghost"
              onClick={() => setDisconnectOpen(true)}
            >
              Disconnect
            </Button>
          )}
          <Button
            size="xs"
            variant="ghost"
            loading={github.loadingAction === "refresh"}
            aria-label="Refresh GitHub"
            title="Refresh GitHub"
            disabled={github.signingIn || github.loading}
            onClick={() => void github.refresh()}
          >
            <Icon as={FiRefreshCw} />
          </Button>
        </Flex>
      </Flex>
      {github.offline && (
        <Stack
          role="status"
          gap="3"
          p="4"
          borderWidth="1px"
          borderColor={colors.border}
          borderRadius="lg"
          bg={colors.canvas}
        >
          <Flex gap="3" align="center">
            <Icon as={FiWifiOff} color={colors.warning} />
            <Heading as="h3" fontSize="sm">
              Can’t reach GitHub
            </Heading>
          </Flex>
          <Text fontSize="sm" color={colors.textMuted}>
            {github.profile
              ? "Showing the last page loaded during this app session. Reconnect to refresh or browse other pages."
              : "Connect to the internet to load your GitHub profile and repositories. Local Nexspace projects are still available."}
          </Text>
          <Button
            size="sm"
            variant="outline"
            alignSelf="flex-start"
            loading={github.loading}
            onClick={() => void github.refresh()}
          >
            Try reconnecting
          </Button>
        </Stack>
      )}
      {github.loading && !github.profile ? (
        <GitHubPanelSkeleton showRepositories={!overview} />
      ) : !github.connected ? (
        <Stack gap="4">
          <Flex align="center" justify="space-between" gap="5" wrap="wrap">
            <Stack gap="2">
              <Heading as="h3" fontSize="md">
                Your repositories, closer to your projects.
              </Heading>
              <Text fontSize="sm" color={colors.textMuted}>
                Connect your GitHub account to see your profile and public
                repositories.
              </Text>
              <Text fontSize="xs" color={colors.textSubtle}>
                Optional · your local projects work without GitHub.
              </Text>
            </Stack>
            {!github.device && (
              <Button
                disabled={
                  !github.configured || github.signingIn || github.offline
                }
                loading={github.signingIn}
                onClick={() => void github.connect()}
              >
                <Icon as={FiGithub} />
                Connect GitHub
              </Button>
            )}
          </Flex>
          {!github.configured && (
            <Text fontSize="sm" color={colors.warning}>
              GitHub sign-in has not been enabled for this build yet.
            </Text>
          )}
          {github.device && (
            <Stack
              gap="3"
              p="4"
              bg={colors.canvas}
              borderWidth="1px"
              borderColor={colors.border}
              borderRadius="lg"
            >
              <Text fontSize="sm">
                Enter this code at github.com/login/device to authorize
                Nexspace.
              </Text>
              <Flex align="center" gap="3" wrap="wrap">
                <Text
                  data-selectable
                  userSelect="text"
                  fontFamily="mono"
                  fontSize="2xl"
                  letterSpacing="0.15em"
                  fontWeight="bold"
                  color={colors.accent}
                >
                  {github.device.userCode}
                </Text>
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => {
                    void navigator.clipboard
                      .writeText(github.device!.userCode)
                      .then(() => setCopied(true))
                      .catch(() =>
                        setError(
                          "Kode tidak dapat disalin. Pilih dan salin kode secara manual.",
                        ),
                      );
                  }}
                >
                  <Icon as={copied ? FiCheck : FiCopy} />
                  {copied ? "Copied" : "Copy code"}
                </Button>
              </Flex>
              <Text role="status" fontSize="xs" color={colors.textMuted}>
                Waiting for authorization… Code expires at{" "}
                {new Date(github.device.expiresAt).toLocaleTimeString()}.
              </Text>
              <Flex gap="2">
                <Button
                  size="sm"
                  onClick={() => {
                    void window.nexspace.github
                      .openLogin(github.device!.requestID)
                      .catch((error) => setError(String(error)));
                  }}
                >
                  Open GitHub <Icon as={FiExternalLink} />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => void github.cancel()}
                >
                  Cancel login
                </Button>
              </Flex>
            </Stack>
          )}
        </Stack>
      ) : github.offline && !github.profile ? null : (
        <>
          {github.loadingAction === "refresh" && (
            <GitHubLoadingStatus>
              Refreshing your GitHub workspace…
            </GitHubLoadingStatus>
          )}
          {github.profile && (
            <Flex gap="4" align="center" wrap="wrap">
              {github.offline ? (
                <Flex
                  align="center"
                  justify="center"
                  boxSize="14"
                  borderRadius="full"
                  bg={colors.surfaceRaised}
                >
                  <Icon as={FiGithub} boxSize="7" />
                </Flex>
              ) : (
                <Image
                  src={
                    github.profile.avatarUrl.startsWith(
                      "https://avatars.githubusercontent.com/",
                    )
                      ? github.profile.avatarUrl
                      : undefined
                  }
                  alt={`${github.profile.login} avatar`}
                  boxSize="14"
                  borderRadius="full"
                  bg={colors.surfaceRaised}
                />
              )}
              <Stack gap="1" flex="1" minWidth="160px">
                <Text fontWeight="semibold">
                  {github.profile.name || github.profile.login}
                </Text>
                <Text fontSize="sm" color={colors.textMuted}>
                  @{github.profile.login} · {github.profile.followers} followers
                  · {github.profile.publicRepos} public repositories
                </Text>
                {github.profile.bio && (
                  <Text fontSize="xs" color={colors.textSecondary}>
                    {github.profile.bio}
                  </Text>
                )}
              </Stack>
              <Button
                size="xs"
                variant="outline"
                disabled={github.offline}
                onClick={() => void open(github.profile!.url)}
              >
                View profile <Icon as={FiExternalLink} />
              </Button>
            </Flex>
          )}
          <ContributionGraph />
          {overview ? (
            <Button asChild size="sm" variant="outline" alignSelf="flex-start">
              <Link to="/github">
                Open My GitHub <Icon as={FiChevronRight} />
              </Link>
            </Button>
          ) : (
            <Stack gap="4">
              <Heading as="h3" fontSize="md">
                Repositories
              </Heading>
              <Flex align="center" gap="2">
                <Icon as={FiSearch} color={colors.textMuted} />
                <Input
                  size="sm"
                  aria-label="Search GitHub repositories"
                  placeholder="Search this page…"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </Flex>
              <Box
                position="relative"
                minHeight={github.loading ? "120px" : undefined}
                aria-busy={github.loading}
              >
                <Grid
                  templateColumns={{
                    base: "minmax(0, 1fr)",
                    md: "repeat(2, minmax(0, 1fr))",
                  }}
                  gap="4"
                  opacity={github.loading ? 0.35 : 1}
                  pointerEvents={github.loading ? "none" : undefined}
                >
                  {repos.map((repo) => {
                    const key = repositoryKey(repo.url);
                    const linkedProjects = key
                      ? projects.filter(
                          (project) => repositoryKey(project.github) === key,
                        )
                      : [];
                    return (
                      <Flex
                        key={repo.id}
                        direction="column"
                        gap="4"
                        p="4"
                        minWidth="0"
                        borderWidth="1px"
                        borderRadius="lg"
                        bg={colors.canvas}
                        borderColor={colors.border}
                        align="stretch"
                      >
                        <Stack gap="3" flex="1" minWidth="0">
                          <Flex align="flex-start" gap="2">
                            <Icon
                              as={FiGithub}
                              color={colors.textMuted}
                              flexShrink="0"
                            />
                            <Text
                              fontSize="sm"
                              fontWeight="semibold"
                              flex="1"
                              minWidth="0"
                              overflowWrap="anywhere"
                            >
                              {repo.fullName}
                            </Text>
                            <Badge fontSize="10px">Public</Badge>
                          </Flex>
                          <Text
                            fontSize="xs"
                            color={colors.textMuted}
                            lineHeight="1.7"
                            lineClamp="2"
                            minHeight="3.4em"
                            overflowWrap="anywhere"
                          >
                            {repo.description || "No description provided."}
                          </Text>
                          <Flex
                            gap="3"
                            wrap="wrap"
                            fontSize="xs"
                            color={colors.textSubtle}
                          >
                            <Text>
                              {repo.language ?? "No language detected"}
                            </Text>
                            <Text>
                              Updated{" "}
                              {new Date(repo.updatedAt).toLocaleDateString()}
                            </Text>
                            <Text overflowWrap="anywhere" minWidth="0">
                              {repo.defaultBranch}
                            </Text>
                          </Flex>
                        </Stack>
                        <Flex
                          gap="3"
                          align="flex-end"
                          justify="space-between"
                          wrap="wrap"
                          borderTopWidth="1px"
                          borderColor={colors.border}
                          pt="3"
                        >
                          <NSPButton
                            size="xs"
                            variant="outline"
                            flexShrink="0"
                            disabled={github.offline}
                            onClick={() => void open(repo.url)}
                          >
                            Open repository <Icon as={FiExternalLink} />
                          </NSPButton>
                          {linkedProjects.length ? (
                            <Flex
                              gap="3"
                              wrap="wrap"
                              minWidth="0"
                              flex="1"
                              justify="flex-end"
                              aria-label="Connected projects"
                            >
                              {linkedProjects.map((project) => (
                                <Stack
                                  key={project.id}
                                  gap="2"
                                  minWidth="0"
                                  maxWidth="full"
                                  align="flex-end"
                                >
                                  <Text
                                    fontSize="xs"
                                    fontWeight="medium"
                                    color={colors.accent}
                                    overflowWrap="anywhere"
                                    lineClamp="2"
                                    textAlign="right"
                                    title={project.name}
                                  >
                                    {project.name}
                                  </Text>
                                  <NSPButton
                                    asChild
                                    size="xs"
                                    variant="ghost"
                                    flexShrink="0"
                                  >
                                    <Link
                                      to={`/projects/${encodeURIComponent(project.id)}/overview`}
                                    >
                                      Open project <Icon as={FiChevronRight} />
                                    </Link>
                                  </NSPButton>
                                </Stack>
                              ))}
                            </Flex>
                          ) : (
                            <Stack gap="2" minWidth="0" align="flex-end">
                              <Text fontSize="xs" color={colors.textMuted}>
                                No connected project
                              </Text>
                              <NSPButton
                                size="xs"
                                variant="ghost"
                                onClick={() => setConnectRepo(repo)}
                              >
                                Connect to project
                              </NSPButton>
                            </Stack>
                          )}
                        </Flex>
                      </Flex>
                    );
                  })}
                  {!repos.length && !github.loading && (
                    <Text color={colors.textMuted} py="4" fontSize="sm">
                      {search
                        ? "No repositories on this page match your search."
                        : "No public repositories to show."}
                    </Text>
                  )}
                </Grid>
                {github.loading && (
                  <Flex
                    position="absolute"
                    inset="0"
                    align="center"
                    justify="center"
                    p="4"
                    bg={`color-mix(in srgb, ${colors.surface} 75%, transparent)`}
                    borderRadius="md"
                  >
                    <GitHubLoadingStatus>
                      {github.loadingAction === "page"
                        ? `Loading repository page ${github.pendingPage}…`
                        : "Refreshing repositories…"}
                    </GitHubLoadingStatus>
                  </Flex>
                )}
              </Box>
              <Flex justify="space-between" gap="3" align="center" wrap="wrap">
                <Text fontSize="xs" color={colors.textSubtle}>
                  {github.repos.length} repositories on this page · 12 per page
                  · public only
                </Text>
                <Flex
                  as="nav"
                  aria-label="Repository pagination"
                  gap="1"
                  align="center"
                  wrap="wrap"
                >
                  <Button
                    size="xs"
                    variant="ghost"
                    disabled={
                      github.loading || github.offline || github.page <= 1
                    }
                    aria-label="Previous repository page"
                    onClick={() => void github.goToPage(github.page - 1)}
                  >
                    <Icon as={FiChevronLeft} />
                  </Button>
                  {pages.map((page) => (
                    <Button
                      key={page}
                      size="xs"
                      variant={page === github.page ? "solid" : "ghost"}
                      aria-label={`Repository page ${page}`}
                      aria-current={page === github.page ? "page" : undefined}
                      disabled={github.loading || github.offline}
                      onClick={() => void github.goToPage(page)}
                    >
                      {page}
                    </Button>
                  ))}
                  <Button
                    size="xs"
                    variant="ghost"
                    disabled={
                      github.loading || github.offline || !github.hasMore
                    }
                    aria-label="Next repository page"
                    onClick={() => void github.goToPage(github.page + 1)}
                  >
                    <Icon as={FiChevronRight} />
                  </Button>
                  <Text fontSize="xs" color={colors.textMuted}>
                    {github.loadingAction === "page"
                      ? `Loading page ${github.pendingPage} · `
                      : ""}
                    Page {github.page}
                    {github.totalPages !== null
                      ? ` of ${github.totalPages}`
                      : ""}
                  </Text>
                </Flex>
              </Flex>
            </Stack>
          )}
        </>
      )}
      <ConnectRepositoryDialog
        open={Boolean(connectRepo)}
        repository={connectRepo ?? undefined}
        onClose={() => setConnectRepo(null)}
      />
      <GitHubDisconnectDialog
        open={disconnectOpen}
        onClose={() => setDisconnectOpen(false)}
        onDisconnect={github.disconnect}
      />
      {!github.offline && (github.error || error) && (
        <Stack gap="2">
          <Text role="alert" fontSize="sm" color={colors.warning}>
            {error || github.error}
          </Text>
          <Button
            size="xs"
            variant="ghost"
            alignSelf="flex-start"
            disabled={github.signingIn}
            onClick={() => {
              setError("");
              void github.refresh();
            }}
          >
            Try again
          </Button>
        </Stack>
      )}
    </Stack>
  );
}
