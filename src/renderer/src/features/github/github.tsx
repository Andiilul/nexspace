import { createContext, useContext, type ReactNode } from 'react';
import { useGitHubState } from './hooks/useGitHubState';

const Context = createContext<ReturnType<typeof useGitHubState> | null>(null);
export function GitHubProvider({ children }: { children: ReactNode }) {
  const state = useGitHubState();
  return <Context.Provider value={state}>{children}</Context.Provider>;
}
export function useGitHub() {
  const state = useContext(Context);
  if (!state) throw new Error('GitHubProvider missing');
  return state;
}
