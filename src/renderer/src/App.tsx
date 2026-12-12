import { GitHubProvider } from "./features/github/github";
import { GitHubPrototypeProvider } from "./features/github/prototype";
import AppRouter from "./app/router";
import { WorkspaceProvider } from "./app/workspace";
import "./global.css";

export default function App() {
  return (
    <WorkspaceProvider>
      <GitHubProvider>
        <GitHubPrototypeProvider>
          <AppRouter />
        </GitHubPrototypeProvider>
      </GitHubProvider>
    </WorkspaceProvider>
  );
}
