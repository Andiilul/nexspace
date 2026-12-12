import { createContext, useContext, useState, type ReactNode } from "react";

export const demoRepos = [
  {
    id: "repo-nexspace",
    name: "nexspace",
    owner: "Andiilul",
    description: "A local home for projects, planning, and progress.",
    language: "TypeScript",
    private: false,
    updated: "2 hours ago",
  },
  {
    id: "repo-singalong",
    name: "SingAlong",
    owner: "Andiilul",
    description: "Desktop lyrics overlay for Windows.",
    language: "JavaScript",
    private: false,
    updated: "Yesterday",
  },
  {
    id: "repo-portfolio",
    name: "portfolio",
    owner: "Andiilul",
    description: "Personal website and selected work.",
    language: "TypeScript",
    private: false,
    updated: "3 days ago",
  },
  {
    id: "repo-experiments",
    name: "experiments",
    owner: "Andiilul",
    description: "Small ideas and things worth trying.",
    language: "JavaScript",
    private: true,
    updated: "Last week",
  },
];
type DemoState = { connected: boolean; links: Record<string, string> };
const Context = createContext<{
  state: DemoState;
  connect: () => void;
  disconnect: () => void;
  link: (projectID: string, repoID: string) => void;
  unlink: (projectID: string) => void;
} | null>(null);

export function GitHubPrototypeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>({
    connected: false,
    links: {},
  });
  return (
    <Context.Provider
      value={{
        state,
        connect: () => setState((value) => ({ ...value, connected: true })),
        disconnect: () => setState((value) => ({ ...value, connected: false })),
        link: (projectID, repoID) =>
          setState((value) => ({
            ...value,
            links: { ...value.links, [projectID]: repoID },
          })),
        unlink: (projectID) =>
          setState((value) => {
            const links = { ...value.links };
            delete links[projectID];
            return { ...value, links };
          }),
      }}
    >
      {children}
    </Context.Provider>
  );
}

export function useGitHubPrototype() {
  const context = useContext(Context);
  if (!context) throw new Error("GitHubPrototypeProvider missing");
  return context;
}
