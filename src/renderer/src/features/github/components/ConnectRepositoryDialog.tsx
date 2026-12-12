import { Button, Dialog, Icon, Portal, Stack, Text } from "@chakra-ui/react";
import { useState } from "react";
import { FiGithub, FiLink } from "react-icons/fi";
import { NSPDropdown } from "../../../components/ui/NSPDropdown";
import { useWorkspace } from "../../../app/workspace";
import { colors } from "../../../../../shared/palette";
import { demoRepos, useGitHubPrototype } from "../prototype";

export default function ConnectRepositoryDialog({
  open,
  onClose,
  projectID,
  repoID,
}: {
  open: boolean;
  onClose: () => void;
  projectID?: string;
  repoID?: string;
}) {
  return open ? (
    <ConnectForm onClose={onClose} projectID={projectID} repoID={repoID} />
  ) : null;
}
function ConnectForm({
  onClose,
  projectID,
  repoID,
}: Omit<Parameters<typeof ConnectRepositoryDialog>[0], "open">) {
  const { projects } = useWorkspace();
  const { state, connect, link } = useGitHubPrototype();
  const [project, setProject] = useState(projectID ?? projects[0]?.id ?? "");
  const [repository, setRepository] = useState(repoID ?? demoRepos[0].id);
  return (
    <Dialog.Root
      open
      placement="center"
      onOpenChange={({ open }) => {
        if (!open) onClose();
      }}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content bg={colors.surface} color={colors.text}>
            <Dialog.Header>
              <Dialog.Title>Connect to GitHub repository</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Stack gap="4">
                <Text fontSize="xs" color={colors.warning}>
                  Prototype — this connection changes demo state only.
                </Text>
                {!state.connected ? (
                  <Stack gap="3">
                    <Text color={colors.textMuted}>
                      Preview the GitHub account connection first.
                    </Text>
                    <Button onClick={connect}>
                      <Icon as={FiGithub} />
                      Connect demo account
                    </Button>
                  </Stack>
                ) : (
                  <>
                    <Stack gap="2">
                      <Text fontSize="sm">Nexspace project</Text>
                      <NSPDropdown
                        aria-label="Nexspace project"
                        value={project}
                        disabled={Boolean(projectID)}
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
                    </Stack>
                    <Stack gap="2">
                      <Text fontSize="sm">GitHub repository</Text>
                      <NSPDropdown
                        aria-label="GitHub repository"
                        value={repository}
                        onChange={(event) => setRepository(event.target.value)}
                      >
                        {demoRepos.map((repo) => (
                          <option key={repo.id} value={repo.id}>
                            {repo.owner}/{repo.name}
                          </option>
                        ))}
                      </NSPDropdown>
                    </Stack>
                    <Text fontSize="xs" color={colors.textMuted}>
                      In the real flow, Nexspace checks the local folder’s Git
                      remote. This preview does not initialize Git, clone, or
                      change a remote.
                    </Text>
                  </>
                )}
              </Stack>
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button
                disabled={!state.connected || !project}
                onClick={() => {
                  link(project, repository);
                  onClose();
                }}
              >
                <Icon as={FiLink} />
                Connect demo repository
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
