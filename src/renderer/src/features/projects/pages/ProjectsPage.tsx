import { NSPDropdown } from "../../../components/ui/NSPDropdown";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Button, Dialog, Input, Portal } from "@chakra-ui/react";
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
          <Button onClick={() => setParams({ new: "1" })}>
            ＋ New project
          </Button>
        }
      />
      <div className="project-toolbar">
        <div className="filter-tabs" aria-label="Filter projects">
          {[
            "All projects",
            "In progress",
            "Planning",
            "Completed",
            "Approved",
            "Archived",
          ].map((tab) => (
            <button
              key={tab}
              aria-pressed={filter === tab}
              className={filter === tab ? "selected" : ""}
              onClick={() => setFilter(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
        <Input
          className="search-input"
          aria-label="Search projects"
          placeholder="Search projects…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <p className="results-count">
        {filtered.length} projects in your workspace
      </p>
      <div className="project-grid">
        {filtered.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            onOpen={() => setParams({ project: project.id })}
          />
        ))}
      </div>
      {!filtered.length && (
        <div className="empty-state">
          <span>⌕</span>
          <h2>No projects found</h2>
          <p>Try another search or create something new.</p>
          <Button
            variant="outline"
            onClick={() => {
              setQuery("");
              setFilter("All projects");
            }}
          >
            Clear filters
          </Button>
        </div>
      )}
      <div className="subtle-note">
        ✧ A place for side projects, big plans, and everything in between.
      </div>
      <Dialog.Root
        open={creating || !!selected}
        onOpenChange={({ open }) => {
          if (!open) setParams({});
        }}
        placement="center"
      >
        <Portal>
          <Dialog.Backdrop
            className="dialog-backdrop"
            backdropFilter="blur(6px)"
          />
          <Dialog.Positioner>
            <Dialog.Content className="mock-dialog">
              <Dialog.CloseTrigger asChild>
                <button className="close-dialog" aria-label="Close dialog">
                  ×
                </button>
              </Dialog.CloseTrigger>
              <p className="eyebrow">
                {creating ? "SOMETHING NEW" : "PROJECT PREVIEW"}
              </p>
              <Dialog.Title>
                {creating ? "Create a project" : selected?.name}
              </Dialog.Title>
              {creating ? (
                <form onSubmit={create}>
                  <Dialog.Description className="muted">
                    Give your next idea a place to grow.
                  </Dialog.Description>
                  <label className="field-label">
                    Project name
                    <Input
                      required
                      maxLength={80}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="My next big idea"
                    />
                  </label>
                  <label className="field-label">
                    Description
                    <textarea
                      maxLength={250}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="What are you working on?"
                    />
                  </label>
                  <div className="form-actions">
                    <Button variant="outline" onClick={() => setParams({})}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={!name.trim()}>
                      Create project
                    </Button>
                  </div>
                </form>
              ) : (
                selected && (
                  <>
                    <Dialog.Description className="muted">
                      {selected.description}
                    </Dialog.Description>
                    <label className="field-label">
                      Status
                      <NSPDropdown
                        rootProps={{ mt: "2" }}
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
                    </label>
                    <div className="form-actions">
                      <Button
                        onClick={() =>
                          navigate(`/projects/${selected.id}/overview`)
                        }
                      >
                        Open Project →
                      </Button>
                    </div>
                    <p className="subtle-note">
                      Buka planning, catatan, dan directory project.
                    </p>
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
