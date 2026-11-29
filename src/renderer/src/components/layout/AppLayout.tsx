import { NavLink, Outlet, useLocation } from "react-router";
import { useWorkspace } from "../../app/workspace";

const links = [
	{ to: "/", label: "Home", icon: "⌂" },
	{ to: "/projects", label: "Projects", icon: "▦" },
	{ to: "/settings", label: "Settings", icon: "⚙" },
	{ to: "/profile", label: "Profile", icon: "◉" },
];
export default function AppLayout() {
	const { profile, preferences } = useWorkspace();
	const location = useLocation();
	const current =
		links.find((link) => (link.to === location.pathname || (link.to === "/projects" && location.pathname.startsWith("/projects/"))))?.label ?? "Home";
	return (
		<div className={`app-shell ${preferences.compact ? "compact" : ""}`}>
			<aside className="sidebar">
				<NavLink to="/" className="brand" aria-label="Nexspace home">
					<span className="brand-mark">n</span> nexspace
					<span className="lime-dot">.</span>
				</NavLink>
				<div className="workspace-label">PERSONAL WORKSPACE</div>
				<nav aria-label="Main navigation">
					{links.map((link) => (
						<NavLink
							key={link.to}
							to={link.to}
							end
							aria-label={link.label}
							className={`nav-link ${(location.pathname === link.to || (link.to === "/projects" && location.pathname.startsWith("/projects/"))) ? "active" : ""}`}
						>
							<span className="nav-icon" aria-hidden="true">
								{link.icon}
							</span>
							<span className="nav-text">{link.label}</span>
							{link.to === "/" && <span className="nav-key">01</span>}
						</NavLink>
					))}
				</nav>
				<div className="sidebar-bottom">
					<div className="local-note">
						<span className="status-dot" /> Your own little universe
						<p>Made for focused work.</p>
					</div>
					<NavLink to="/profile" className="account" aria-label="Edit profile">
						<span className="avatar">
							{profile.name.slice(0, 1).toUpperCase() || "A"}
						</span>
						<span>
							<strong>{profile.name}</strong>
							<small>Personal account</small>
						</span>
						<span className="account-arrow">↗</span>
					</NavLink>
				</div>
			</aside>
			<div className="main-shell">
				<header className="topbar">
					<span>
						Workspace <span className="breadcrumb-slash">/</span>{" "}
						<strong>{current}</strong>
					</span>
					<span className="preview-label">
						<span className="status-dot" /> Local preview
					</span>
				</header>
				<main className="page-content">
					<Outlet />
				</main>
				<footer className="footer">
					<span>NEXSPACE / YOUR SPACE TO CREATE</span>
          <span>Desktop · v1.0.0 by <a href="https://github.com/Andiilul">@Andiilul</a></span>
				</footer>
			</div>
		</div>
	);
}
