import { NavLink, Outlet, useLocation, useMatch } from "react-router";
import { FiGithub } from 'react-icons/fi';
import ProjectSidebar from "../../features/projects/components/ProjectSidebar";
import { useWorkspace } from "../../app/workspace";
import TitleBar from "./TitleBar";
import { Box, Drawer, Image, Portal, Text } from "@chakra-ui/react";
import { useEffect, useLayoutEffect, useState } from "react";
import logo from "../../../../../images/logo/Logo Icon Only.svg";
import { NSPButton } from "../ui/NSPButton";
import { colors } from "../../../../shared/palette";

const links = [
	{ to: "/", label: "Home", icon: "⌂" },
	{ to: "/projects", label: "Projects", icon: "▦" },
	{ to: "/github", label: "My GitHub", icon: <FiGithub /> },
	{ to: "/settings", label: "Settings", icon: "⚙" },
	{ to: "/profile", label: "Profile", icon: "◉" },
];
export default function AppLayout() {
	const { profile } = useWorkspace();
	const location = useLocation();
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location.pathname]);
	const projectMatch = useMatch("/projects/:projectId/*");
	const [projectMenuOpen, setProjectMenuOpen] = useState(false);
  const [projectSidebarCollapsed, setProjectSidebarCollapsed] = useState(false);
  const canvasPage = Boolean(projectMatch) && location.pathname.endsWith('/planning/canvas');
  const compactProjectSidebar = Boolean(projectMatch) && projectSidebarCollapsed;
	useEffect(() => { setProjectMenuOpen(false); }, [location.pathname]);
	useEffect(() => {
		const desktop = window.matchMedia('(min-width: 761px)');
		const closeOnDesktop = () => { if (desktop.matches) setProjectMenuOpen(false); };
		desktop.addEventListener('change', closeOnDesktop);
		return () => desktop.removeEventListener('change', closeOnDesktop);
	}, []);
	const current =
		links.find(
			(link) =>
				link.to === location.pathname ||
				(link.to === "/projects" && location.pathname.startsWith("/projects/")),
		)?.label ?? "Home";
	return (
		<div>
			<TitleBar />
			<Box className={`app-shell ${canvasPage ? "canvas-workspace" : ""} ${projectMatch ? "project-workspace" : ""}`}
          css={compactProjectSidebar ? {
            "@media (min-width: 761px)": {
              "& > .sidebar": { width: "80px", paddingInline: "10px" },
              "& > .main-shell": { marginLeft: "80px" },
              "& .brand": { padding: "0", justifyContent: "center", gap: "0" },
              "& .brand-name, & .lime-dot, & .local-note, & .account > span:not(.avatar)": { display: "none" },
              "& .account": { justifyContent: "center", paddingInline: "0" },
            },
          } : undefined}>
				<aside className="sidebar">
					<NavLink to="/" className="brand" aria-label="Nexspace home">
						<Image
							src={logo}
							alt=""
							width="48px"
							height="40px"
							objectFit="contain"
							flexShrink="0"
						/>{" "}
            <span className="brand-name">nexspace</span>
						<span className="lime-dot">.</span>
					</NavLink>
					{projectMatch ? (
						<ProjectSidebar
							key={projectMatch.params.projectId}
							projectId={projectMatch.params.projectId!}
              collapsed={projectSidebarCollapsed}
              onToggleCollapsed={() => setProjectSidebarCollapsed((value) => !value)}
						/>
					) : (
						<>
							<div className="workspace-label">PERSONAL WORKSPACE</div>
							<nav aria-label="Main navigation">
								{links.map((link) => (
									<NavLink
										key={link.to}
										to={link.to}
										end
										aria-label={link.label}
										className={`nav-link ${location.pathname === link.to || (link.to === "/projects" && location.pathname.startsWith("/projects/")) ? "active" : ""}`}
									>
										<span className="nav-icon" aria-hidden="true">
											{link.icon}
										</span>
										<span className="nav-text">{link.label}</span>
										{link.to === "/" && <span className="nav-key">01</span>}
									</NavLink>
								))}
							</nav>
						</>
					)}
					<div className="sidebar-bottom">
						<div className="local-note">
							<span className="status-dot" /> Your own little universe
							<p>Made for focused work.</p>
						</div>
						<NavLink
							to="/profile"
							className="account"
							aria-label="Edit profile"
						>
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
						{projectMatch && <>
							<NSPButton className="project-menu-button" variant="ghost" size="sm"
								aria-label="Open project navigation" aria-haspopup="dialog"
								aria-expanded={projectMenuOpen} onClick={() => setProjectMenuOpen(true)}>
								☰ <span>Project</span>
							</NSPButton>
							<Drawer.Root open={projectMenuOpen} onOpenChange={({ open }) => setProjectMenuOpen(open)} placement="start" size="xs">
								<Portal>
									<Drawer.Backdrop />
									<Drawer.Positioner top="24px" height="calc(100dvh - 24px)">
										<Drawer.Content bg={colors.sidebar} color={colors.text}>
											<Drawer.Header justifyContent="space-between" gap="3">
												<Drawer.Title>Project navigation</Drawer.Title>
												<Drawer.CloseTrigger asChild><NSPButton variant="ghost" size="sm" aria-label="Close project navigation">×</NSPButton></Drawer.CloseTrigger>
											</Drawer.Header>
											<Drawer.Body>
												<Box onClick={(event) => {
													if ((event.target as HTMLElement).closest('a')) setProjectMenuOpen(false);
												}}>
													<ProjectSidebar projectId={projectMatch.params.projectId!} />
												</Box>
											</Drawer.Body>
										</Drawer.Content>
									</Drawer.Positioner>
								</Portal>
							</Drawer.Root>
						</>}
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
						<Text fontSize={"x-small"}>NEXSPACE / YOUR SPACE TO CREATE</Text>
						<Text fontSize={"x-small"}>
							Desktop · v0.1.0 by{" "}
							<NSPButton
								height={"auto"}
								variant={"ghost"}
								padding={0}
								width={"max-content"}
								color={colors.accent}
								onClick={() =>
									window.nexspace.openExternal("https://github.com/Andiilul")
								}
							>
								@Andiilul
							</NSPButton>
						</Text>
					</footer>
				</div>
			</Box>
		</div>
	);
}
