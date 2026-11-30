import AppRouter from "./app/router";
import { WorkspaceProvider } from "./app/workspace";
import "./styles.css";

export default function App() {
	return (
		<WorkspaceProvider>
			<AppRouter />
		</WorkspaceProvider>
	);
}
