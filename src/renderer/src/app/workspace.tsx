import {
  createContext,
  useContext,
  useState,
  useEffect,
  useLayoutEffect,
  useCallback,
  type ReactNode,
} from "react";
import {
  migrateAppearance,
  paletteVariables,
  type PaletteId,
  type ThemeMode,
} from "../../../shared/palette";

export type Project = {
  id: string;
  name: string;
  description: string;
  category: string;
  status: "In progress" | "Planning" | "Completed" | "Approved" | "Archived";
  color: string;
  github?: string | null;
};
type Profile = { name: string; role: string; email: string; bio: string };
type Preferences = {
  noteReminder: boolean;
  defaultShell: import("../../../shared/types/terminal").TerminalShell;
  palette?: PaletteId;
  paletteVersion?: 3;
  themeMode: ThemeMode;
};
const statusLabels = {
  planning: "Planning",
  in_progress: "In progress",
  completed: "Completed",
  approved: "Approved",
  archived: "Archived",
} as const;
function toDisplayProject(
  project: import("../../../shared/types/project").Project,
): Project {
  return {
    id: project.projectID,
    name: project.name,
    description: project.description,
    status: statusLabels[project.status],
    category: "Local project",
    color: "lime",
    github: project.github,
  };
}
function useStored<T>(key: string, fallback: T, migrate?: (value: T) => T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key);
      const value = saved ? (JSON.parse(saved) as T) : fallback;
      return migrate ? migrate(value) : value;
    } catch {
      return fallback;
    }
  });
  function save(next: T) {
    localStorage.setItem(key, JSON.stringify(next));
    setValue(next);
  }
  return [value, save] as const;
}
function useWorkspaceState() {
  const [appearancePreview, setAppearancePreview] = useState<{
    palette: PaletteId;
    themeMode: ThemeMode;
  } | null>(null);
  const [projects, updateProjects] = useState<Project[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [projectsError, setProjectsError] = useState("");
  const refreshProjects = useCallback(async (silent = false) => {
    if (!silent) setProjectsLoading(true);
    setProjectsError("");
    try {
      const rows = await window.nexspace.projects.list();
      updateProjects(rows.map(toDisplayProject));
    } catch (error) {
      setProjectsError(
        error instanceof Error ? error.message : "Gagal membaca project.",
      );
    } finally {
      if (!silent) setProjectsLoading(false);
    }
  }, []);
  useEffect(() => {
    void refreshProjects();
  }, [refreshProjects]);
  async function setProjects(next: Project[]) {
    const changed = next.filter((item) => {
      const old = projects.find((project) => project.id === item.id);
      return (
        !old ||
        old.name !== item.name ||
        old.description !== item.description ||
        old.status !== item.status
      );
    });
    try {
      const rows = await window.nexspace.projects.save(
        changed.map((item) => ({
          projectID: item.id,
          name: item.name,
          description: item.description,
          status: (
            Object.keys(statusLabels) as Array<keyof typeof statusLabels>
          ).find((key) => statusLabels[key] === item.status)!,
        })),
      );
      updateProjects(rows.map(toDisplayProject));
      setProjectsError("");
      return true;
    } catch (error) {
      setProjectsError(
        error instanceof Error ? error.message : "Gagal menyimpan project.",
      );
      return false;
    }
  }
  const [profile, setProfile] = useStored<Profile>("nexspace.mock.profile", {
    name: "Andi",
    role: "Designer & developer",
    email: "andi@example.com",
    bio: "Building thoughtful things, one idea at a time.",
  });
  const [preferences, setPreferences] = useStored<Preferences>(
    "nexspace.mock.preferences",
    {
      noteReminder: true,
      defaultShell: "powershell",
      palette: "forest",
      paletteVersion: 3,
      themeMode: "dark",
    },
    (stored) => ({
      ...stored,
      ...migrateAppearance(stored),
      noteReminder: stored.noteReminder !== false,
      defaultShell: stored.defaultShell === "cmd" ? "cmd" : "powershell",
    }),
  );
  return {
    appearancePreview,
    setAppearancePreview,
    projects,
    projectsLoading,
    projectsError,
    refreshProjects,
    setProjects,
    profile,
    setProfile,
    preferences,
    setPreferences,
  };
}
const Context = createContext<ReturnType<typeof useWorkspaceState> | null>(
  null,
);
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const state = useWorkspaceState();
  const appearance = state.appearancePreview ?? state.preferences;
  useLayoutEffect(() => {
    const id = appearance.palette ?? "forest";
    const mode = appearance.themeMode;
    const root = document.documentElement;
    for (const [name, value] of Object.entries(paletteVariables(id, mode)))
      root.style.setProperty(name, value);
    root.dataset.palette = id;
    root.dataset.themeMode = mode;
    root.style.colorScheme = mode;
    root.classList.toggle("dark", mode === "dark");
    root.classList.toggle("light", mode === "light");
  }, [appearance.palette, appearance.themeMode]);
  return (
    <Context.Provider value={state}>
      {state.projectsLoading ? (
        <p role="status">Loading projects…</p>
      ) : state.projectsError ? (
        <>
          <div role="alert">
            {state.projectsError}{" "}
            <button onClick={() => void state.refreshProjects()}>
              Try again
            </button>
          </div>
          {children}
        </>
      ) : (
        children
      )}
    </Context.Provider>
  );
}
export function useWorkspace() {
  const context = useContext(Context);
  if (!context) throw new Error("WorkspaceProvider is missing");
  return context;
}
