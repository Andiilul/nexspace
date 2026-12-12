import { colors } from "../../../../../shared/palette";
import { NSPDropdown } from "../../../components/ui/NSPDropdown";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Button, Dialog, Input, Portal, Box, Textarea } from "@chakra-ui/react";
import { useWorkspace, type Project } from "../../../app/workspace";
import PageHeading from "../../../components/ui/PageHeading";
import ProjectCard from "../components/ProjectCard";
export default function ProjectsPage() {
  const { projects, setProjects } = useWorkspace();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All projects");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const selected = projects.find((p) => p.id === params.get("project"));
  const creating = params.get("new") === "1";
  const filtered = projects.filter(
    (p) =>
      (filter === "All projects" || p.status === filter) &&
      `${p.name} ${p.description}`.toLowerCase().includes(query.toLowerCase()),
  );
  async function create(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    const project: Project = {
      id: crypto.randomUUID(),
      name: name.trim(),
      description: description.trim() || "A new idea, ready to take shape.",
      status: "Planning",
      category: "Personal",
      color: "purple",
    };
    if (!(await setProjects([project, ...projects]))) return;
    setName("");
    setDescription("");
    setParams({});
  }
  return (
    <>
      <PageHeading
        eyebrow="IDEAS IN MOTION"
        title="Projects"
        description="A home for everything you’re working on."
        action={
          <Button
            onClick={() =>
              setParams({
                new: "1",
              })
            }
          >
            ＋ New project
          </Button>
        }
      />
      <Box
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        gap="15px"
        borderBottom="1px solid var(--nexspace-border-muted)"
        paddingBottom="18px"
        flexWrap={{
          base: "wrap",
          sm: "wrap",
          md: "wrap",
        }}
      >
        <Box
          aria-label="Filter projects"
          display="flex"
          gap="3px"
          flexWrap="wrap"
        >
          {[
            "All projects",
            "In progress",
            "Planning",
            "Completed",
            "Approved",
            "Archived",
          ].map((tab) => (
            <Box
              as="button"
              key={tab}
              aria-pressed={filter === tab}
              onClick={() => setFilter(tab)}
              border="0"
              padding="8px 10px"
              background={
                filter === tab ? colors.surfaceSelected : "transparent"
              }
              color={filter === tab ? colors.accent : colors.textMuted}
              fontSize="11px"
              borderRadius="6px"
              _hover={{
                color: colors.textAccent,
              }}
            >
              {tab}
            </Box>
          ))}
        </Box>
        <Input
          aria-label="Search projects"
          placeholder="Search projects…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          maxWidth={{
            base: "none",
            sm: "none",
            md: "none",
            lg: "200px",
          }}
          fontSize="11px"
          height="35px"
        />
      </Box>
      <Box as="p" fontSize="10px" color={colors.textMuted} margin="22px 0 16px">
        {filtered.length} projects in your workspace
      </Box>
      <Box
        display="grid"
        gridTemplateColumns={{
          base: "1fr",
          sm: "1fr",
          md: "repeat(2, minmax(0, 1fr))",
          lg: "repeat(2, minmax(0, 1fr))",
        }}
        gap="16px"
      >
        {filtered.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            onOpen={() =>
              setParams({
                project: project.id,
              })
            }
          />
        ))}
      </Box>
      {!filtered.length && (
        <Box textAlign="center" padding="45px" color={colors.textMuted}>
          <Box as="span" fontSize="40px">
            ⌕
          </Box>
          <Box
            as="h2"
            margin="8px"
            fontSize="18px"
            fontWeight="600"
            letterSpacing="-0.3px"
          >
            No projects found
          </Box>
          <Box as="p" fontSize="12px" marginBottom="20px">
            Try another search or create something new.
          </Box>
          <Button
            variant="outline"
            onClick={() => {
              setQuery("");
              setFilter("All projects");
            }}
          >
            Clear filters
          </Button>
        </Box>
      )}
      <Box
        textAlign="center"
        fontSize="10px"
        lineHeight="1.7"
        color={colors.textMuted}
        margin="28px 0 0"
      >
        ✧ A place for side projects, big plans, and everything in between.
      </Box>
      <Dialog.Root
        open={creating || !!selected}
        onOpenChange={({ open }) => {
          if (!open) setParams({});
        }}
        placement="center"
      >
        <Portal>
          <Dialog.Backdrop
            backdropFilter="blur(6px)"
            background={colors.overlay}
          />
          <Dialog.Positioner>
            <Dialog.Content
              background={colors.surfaceRaised}
              color={colors.text}
              border="1px solid var(--nexspace-border-accent)"
              borderRadius="15px"
              padding="32px"
              width="460px"
              maxWidth="calc(100vw - 48px)"
              boxShadow="0 25px 100px var(--nexspace-shadow)"
            >
              <Dialog.CloseTrigger asChild>
                <Box
                  as="button"
                  aria-label="Close dialog"
                  position="absolute"
                  right="16px"
                  top="12px"
                  border="0"
                  background="none"
                  fontSize="25px"
                  color={colors.textAccent}
                >
                  ×
                </Box>
              </Dialog.CloseTrigger>
              <Box
                as="p"
                fontSize="9px"
                letterSpacing="2px"
                fontWeight="600"
                color={colors.textAccent}
                marginBottom="10px"
              >
                {creating ? "SOMETHING NEW" : "PROJECT PREVIEW"}
              </Box>
              <Dialog.Title fontSize="23px" overflowWrap="anywhere">
                {creating ? "Create a project" : selected?.name}
              </Dialog.Title>
              {creating ? (
                <form onSubmit={create}>
                  <Dialog.Description
                    color={colors.textMuted}
                    fontSize="12px"
                    lineHeight="1.8"
                    marginTop="9px"
                  >
                    Give your next idea a place to grow.
                  </Dialog.Description>
                  <Box
                    as="label"
                    display="block"
                    fontSize="11px"
                    color={colors.textSecondary}
                    marginTop="22px"
                  >
                    Project name
                    <Input
                      required
                      maxLength={80}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="My next big idea"
                    />
                  </Box>
                  <Box
                    as="label"
                    display="block"
                    fontSize="11px"
                    color={colors.textSecondary}
                    marginTop="22px"
                  >
                    Description
                    <Textarea
                      maxLength={250}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="What are you working on?"
                      display="block"
                      marginTop="9px"
                      fontSize="12px"
                    />
                  </Box>
                  <Box
                    display="flex"
                    justifyContent="flex-end"
                    alignItems="center"
                    gap="12px"
                    marginTop="23px"
                  >
                    <Button variant="outline" onClick={() => setParams({})}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={!name.trim()}>
                      Create project
                    </Button>
                  </Box>
                </form>
              ) : (
                selected && (
                  <>
                    <Dialog.Description
                      color={colors.textMuted}
                      fontSize="12px"
                      lineHeight="1.8"
                      marginTop="9px"
                    >
                      {selected.description}
                    </Dialog.Description>
                    <Box
                      as="label"
                      display="block"
                      fontSize="11px"
                      color={colors.textSecondary}
                      marginTop="22px"
                    >
                      Status
                      <NSPDropdown
                        rootProps={{
                          mt: "2",
                        }}
                        value={selected.status}
                        onChange={(e) =>
                          setProjects(
                            projects.map((p) =>
                              p.id === selected.id
                                ? {
                                    ...p,
                                    status: e.target.value as Project["status"],
                                  }
                                : p,
                            ),
                          )
                        }
                      >
                        {[
                          "Planning",
                          "In progress",
                          "Completed",
                          "Approved",
                          "Archived",
                        ].map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </NSPDropdown>
                    </Box>
                    <Box
                      display="flex"
                      justifyContent="flex-end"
                      alignItems="center"
                      gap="12px"
                      marginTop="23px"
                    >
                      <Button
                        onClick={() =>
                          navigate(`/projects/${selected.id}/overview`)
                        }
                      >
                        Open Project →
                      </Button>
                    </Box>
                    <Box
                      as="p"
                      textAlign="center"
                      fontSize="10px"
                      lineHeight="1.7"
                      color={colors.textMuted}
                      margin="28px 0 0"
                    >
                      Buka planning, catatan, dan directory project.
                    </Box>
                  </>
                )
              )}
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </>
  );
}
