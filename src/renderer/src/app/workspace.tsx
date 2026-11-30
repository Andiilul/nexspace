import { createContext, useContext, useState, type ReactNode } from "react";
import type { PaletteId } from "../../../shared/palette";

export type Project = {
	id: string;
	name: string;
	description: string;
	category: string;
	status: "In progress" | "Planning" | "Completed";
	color: string;
};
type Profile = { name: string; role: string; email: string; bio: string };
type Preferences = { compact: boolean; notifications: boolean; palette?: PaletteId };
const seed: Project[] = [
	{
		id: "1",
		name: "Nexspace desktop",
		description: "A little space for your next big idea.",
		category: "Development",
		status: "In progress",
		color: "lime",
	},
	{
		id: "2",
		name: "Brand exploration",
		description: "Finding a visual language that feels like us.",
		category: "Design",
		status: "In progress",
		color: "purple",
	},
	{
		id: "3",
		name: "Personal website",
		description: "Selected work, stories, and things I make.",
		category: "Development",
		status: "Planning",
		color: "blue",
	},
	{
		id: "4",
		name: "Reading corner",
		description: "Notes and ideas from the books on my shelf.",
		category: "Personal",
		status: "Completed",
		color: "orange",
	},
];
function useStored<T>(key: string, fallback: T) {
	const [value, setValue] = useState<T>(() => {
		try {
			const saved = localStorage.getItem(key);
			return saved ? (JSON.parse(saved) as T) : fallback;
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
	const [projects, setProjects] = useStored("nexspace.mock.projects", seed);
	const [profile, setProfile] = useStored<Profile>("nexspace.mock.profile", {
		name: "Andi",
		role: "Designer & developer",
		email: "andi@example.com",
		bio: "Building thoughtful things, one idea at a time.",
	});
	const [preferences, setPreferences] = useStored<Preferences>(
		"nexspace.mock.preferences",
		{ compact: false, notifications: true, palette: 'midnight' },
	);
	return {
		projects,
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
	return (
		<Context.Provider value={useWorkspaceState()}>{children}</Context.Provider>
	);
}
export function useWorkspace() {
	const context = useContext(Context);
	if (!context) throw new Error("WorkspaceProvider is missing");
	return context;
}
