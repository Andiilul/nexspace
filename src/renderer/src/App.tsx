import { GitHubProvider } from "./features/github/github";
import AppRouter from "./app/router";
import { WorkspaceProvider } from "./app/workspace";
import "./global.css";

export default function App() {
  return (
    <WorkspaceProvider>
      <GitHubProvider>
        <AppRouter />
      </GitHubProvider>
    </WorkspaceProvider>
  );
}
