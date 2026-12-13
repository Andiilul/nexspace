import { NSPTooltip } from "../ui/NSPTooltip";
import { NavLink, Outlet, useLocation, useMatch } from "react-router";
import { FiGithub, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import {
  Box,
  Button,
  Drawer,
  Flex,
  Icon,
  Portal,
  Stack,
  Text,
  useBreakpointValue,
} from "@chakra-ui/react";
import { useEffect, useLayoutEffect, useState } from "react";
import ProjectSidebar from "../../features/projects/components/ProjectSidebar";
import { useWorkspace } from "../../app/workspace";
import TitleBar from "./TitleBar";
import NexspaceLogo from "../ui/NexspaceLogo";
import { NSPButton } from "../ui/NSPButton";
import { colors } from "../../../../shared/palette";

const links = [
  { to: "/", label: "Home", icon: "⌂" },
  { to: "/projects", label: "Projects", icon: "▦" },
  { to: "/github", label: "My GitHub", icon: <FiGithub /> },
  { to: "/settings", label: "Settings", icon: "⚙" },
  { to: "/profile", label: "Profile", icon: "◉" },
];
const SIDEBAR_COLLAPSED_WIDTH = 80;
const SIDEBAR_EXPANDED_WIDTH = 240;
function StatusDot() {
  return (
    <Box
      as="span"
      display="inline-block"
      boxSize="5px"
      bg={colors.accent}
      rounded="full"
      flexShrink="0"
    />
  );
}

export default function AppLayout() {
  const { profile } = useWorkspace();
  const location = useLocation();
  const projectMatch = useMatch("/projects/:projectId/*");
  const [projectMenuOpen, setProjectMenuOpen] = useState(false);
  const [projectSidebarCollapsed, setProjectSidebarCollapsed] = useState(false);
  const canvasPage =
    Boolean(projectMatch) && location.pathname.endsWith("/planning/canvas");
  const compact = Boolean(projectMatch) && projectSidebarCollapsed;
  const projectWidth = compact
    ? SIDEBAR_COLLAPSED_WIDTH
    : SIDEBAR_EXPANDED_WIDTH;
  const sidebarWidth = {
    base: "72px",
    md: projectMatch ? `${projectWidth}px` : "185px",
    lg: projectMatch ? `${projectWidth}px` : "222px",
  };
  const smallSidebar = useBreakpointValue({ base: true, md: false }) ?? false;
  const labels = { base: "none", md: compact ? "none" : "block" };
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location.pathname]);
  useEffect(() => {
    setProjectMenuOpen(false);
  }, [location.pathname]);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const close = () => {
      if (desktop.matches) setProjectMenuOpen(false);
    };
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);
  const current =
    links.find(
      (link) =>
        link.to === location.pathname ||
        (link.to === "/projects" && location.pathname.startsWith("/projects/")),
    )?.label ?? "Home";
  return (
    <Box>
      <TitleBar />
      <Flex
        minHeight={canvasPage ? "0" : "100vh"}
        height={
          canvasPage ? "calc(100dvh - var(--titlebar-height, 24px))" : undefined
        }
        bg={colors.canvas}
        color={colors.text}
      >
        <Flex
          as="aside"
          id="workspace-sidebar"
          data-workspace-sidebar
          position="fixed"
          top="0"
          bottom="0"
          left="0"
          width={sidebarWidth}
          display={{ base: projectMatch ? "none" : "flex", md: "flex" }}
          direction="column"
          overflowY="auto"
          overflowX="hidden"
          bg={colors.sidebar}
          borderRightWidth="1px"
          borderColor={colors.borderMuted}
          zIndex="40"
          pt={{ base: "25px", md: "32px" }}
          pb="18px"
          px={{
            base: "10px",
            md: compact ? "10px" : "12px",
            lg: compact ? "10px" : "18px",
          }}
          transition="width 200ms ease"
          _motionReduce={{ transition: "none" }}
        >
          <Flex
            asChild
            align="center"
            justify={{ base: "center", md: compact ? "center" : "flex-start" }}
            gap={compact ? "0" : "10px"}
            px={compact ? "0" : { base: "0", md: "8px" }}
            flexShrink="0"
            fontSize={{ md: "20px", lg: "23px" }}
            fontWeight="700"
            letterSpacing="-1px"
          >
            <NavLink to="/" aria-label="Nexspace home">
              <NexspaceLogo />
              <Text as="span" display={labels}>
                nexspace
              </Text>
              <Text as="span" color={colors.accent} ml="-10px" display={labels}>
                .
              </Text>
            </NavLink>
          </Flex>
          {projectMatch ? (
            <ProjectSidebar
              key={projectMatch.params.projectId}
              projectId={projectMatch.params.projectId!}
              collapsed={projectSidebarCollapsed}
            />
          ) : (
            <Stack gap="0">
              <Text
                display={labels}
                fontSize="9px"
                letterSpacing="1.8px"
                color={colors.textMuted}
                mt="48px"
                mb="16px"
                px="12px"
              >
                PERSONAL WORKSPACE
              </Text>
              <Stack
                as="nav"
                aria-label="Main navigation"
                gap="6px"
                mt={{ base: "35px", md: "0" }}
              >
                {links.map((link) => (
                  <NSPTooltip
                    key={link.to}
                    content={link.label}
                    disabled={!smallSidebar && !compact}
                  >
                    <Flex
                      asChild
                      align="center"
                      gap={{ base: "0", md: "13px" }}
                      p={{ base: "12px", md: "12px 14px" }}
                      rounded="8px"
                      fontSize="13px"
                      color={colors.textMuted}
                      _hover={{
                        bg: colors.surfaceHover,
                        color: colors.textStrong,
                      }}
                      _currentPage={{
                        bg: colors.accentSoft,
                        color: colors.accent,
                      }}
                    >
                      <NavLink to={link.to} end aria-label={link.label}>
                        <Box
                          as="span"
                          fontSize="21px"
                          width="23px"
                          textAlign="center"
                          lineHeight="1"
                          aria-hidden="true"
                        >
                          {link.icon}
                        </Box>
                        <Text as="span" display={labels}>
                          {link.label}
                        </Text>
                        {link.to === "/" && (
                          <Text
                            as="span"
                            display={labels}
                            ml="auto"
                            fontSize="10px"
                            opacity="0.5"
                          >
                            01
                          </Text>
                        )}
                      </NavLink>
                    </Flex>
                  </NSPTooltip>
                ))}
              </Stack>
            </Stack>
          )}
          <Stack mt="auto" gap="0">
            <Stack
              display={labels}
              fontSize="11px"
              color={colors.textMuted}
              py="22px"
              px="10px"
              borderBottomWidth="1px"
              borderColor={colors.borderMuted}
            >
              <Flex gap="7px" align="center">
                <StatusDot />
                Your own little universe
              </Flex>
              <Text fontSize="10px" pl="14px">
                Made for focused work.
              </Text>
            </Stack>
            <Flex
              asChild
              align="center"
              justify={{
                base: "center",
                md: compact ? "center" : "flex-start",
              }}
              gap="10px"
              pt="20px"
              px={compact ? "0" : "5px"}
            >
              <NavLink to="/profile" aria-label="Edit profile">
                <Flex
                  as="span"
                  align="center"
                  justify="center"
                  flexShrink="0"
                  boxSize="34px"
                  rounded="full"
                  bg={colors.avatar}
                  color={colors.avatarText}
                  fontSize="14px"
                  fontWeight="600"
                >
                  {profile.name.slice(0, 1).toUpperCase() || "A"}
                </Flex>
                <Stack as="span" display={labels} gap="3px" minWidth="0">
                  <Text as="strong" fontSize="12px" maxWidth="108px" truncate>
                    {profile.name}
                  </Text>
                  <Text as="small" fontSize="10px" color={colors.textMuted}>
                    Personal account
                  </Text>
                </Stack>
                <Text
                  as="span"
                  display={labels}
                  ml="auto"
                  color={colors.textMuted}
                >
                  ↗
                </Text>
              </NavLink>
            </Flex>
          </Stack>
        </Flex>
        {projectMatch && (
          <NSPTooltip
            content={
              projectSidebarCollapsed ? "Expand sidebar" : "Minimize sidebar"
            }
          >
            <Button
              position="fixed"
              display={{ base: "none", md: "inline-flex" }}
              left={`${projectWidth - 11}px`}
              top="50%"
              transform="translateY(-50%)"
              zIndex="41"
              transition="left 200ms ease"
              _motionReduce={{ transition: "none" }}
              variant="ghost"
              size="xs"
              width="22px"
              minWidth="22px"
              height="32px"
              p="0"
              rounded="full"
              bg={colors.surface}
              color={colors.textMuted}
              borderWidth="1px"
              borderColor={colors.border}
              shadow="sm"
              _hover={{ bg: colors.surfaceHover, color: colors.text }}
              aria-controls="workspace-sidebar"
              aria-expanded={!projectSidebarCollapsed}
              aria-label={
                projectSidebarCollapsed
                  ? "Expand project sidebar"
                  : "Minimize project sidebar"
              }
              onClick={() => setProjectSidebarCollapsed((value) => !value)}
            >
              <Icon
                as={projectSidebarCollapsed ? FiChevronRight : FiChevronLeft}
                boxSize="3.5"
              />
            </Button>
          </NSPTooltip>
        )}
        <Flex
          data-main-shell
          ml={{
            base: projectMatch ? "0" : "72px",
            md: sidebarWidth.md,
            lg: sidebarWidth.lg,
          }}
          flex="1"
          minWidth="0"
          minHeight="0"
          height={canvasPage ? "100%" : undefined}
          direction="column"
          transition="margin-left 200ms ease"
          _motionReduce={{ transition: "none" }}
        >
          <Flex
            as="header"
            height={canvasPage ? "48px" : "66px"}
            flexShrink="0"
            display={canvasPage ? { base: "flex", md: "none" } : "flex"}
            borderBottomWidth="1px"
            borderColor={colors.borderMuted}
            align="center"
            justify="space-between"
            gap="3"
            px={{ base: "20px", md: "25px", lg: "38px" }}
            color={colors.textMuted}
            fontSize="11px"
          >
            {projectMatch && (
              <>
                <NSPButton
                  display={{ base: "inline-flex", md: "none" }}
                  variant="ghost"
                  size="sm"
                  aria-label="Open project navigation"
                  aria-haspopup="dialog"
                  aria-expanded={projectMenuOpen}
                  onClick={() => setProjectMenuOpen(true)}
                >
                  ☰ Project
                </NSPButton>
                <Drawer.Root
                  open={projectMenuOpen}
                  onOpenChange={({ open }) => setProjectMenuOpen(open)}
                  placement="start"
                  size="xs"
                >
                  <Portal>
                    <Drawer.Backdrop />
                    <Drawer.Positioner
                      top="var(--titlebar-height, 24px)"
                      height="calc(100dvh - var(--titlebar-height, 24px))"
                    >
                      <Drawer.Content bg={colors.sidebar} color={colors.text}>
                        <Drawer.Header justifyContent="space-between" gap="3">
                          <Drawer.Title>Project navigation</Drawer.Title>
                          <Drawer.CloseTrigger asChild>
                            <NSPButton
                              variant="ghost"
                              size="sm"
                              aria-label="Close project navigation"
                            >
                              ×
                            </NSPButton>
                          </Drawer.CloseTrigger>
                        </Drawer.Header>
                        <Drawer.Body>
                          <Box
                            onClick={(event) => {
                              if ((event.target as HTMLElement).closest("a"))
                                setProjectMenuOpen(false);
                            }}
                          >
                            <ProjectSidebar
                              projectId={projectMatch.params.projectId!}
                            />
                          </Box>
                        </Drawer.Body>
                      </Drawer.Content>
                    </Drawer.Positioner>
                  </Portal>
                </Drawer.Root>
              </>
            )}
            <Text as="span">
              Workspace{" "}
              <Text as="span" mx="15px" color={colors.textSubtle}>
                /
              </Text>
              <Text as="strong" fontWeight="400" color={colors.textSecondary}>
                {current}
              </Text>
            </Text>
            <Flex
              as="span"
              display={{ base: projectMatch ? "none" : "flex", md: "flex" }}
              align="center"
              gap="7px"
              fontSize={{ base: "8px", md: "10px" }}
              borderWidth="1px"
              borderColor={colors.border}
              rounded="20px"
              py="5px"
              px="10px"
            >
              <StatusDot />
              Local preview
            </Flex>
          </Flex>
          <Box
            as="main"
            width="full"
            maxWidth={canvasPage ? "none" : "1260px"}
            mx={canvasPage ? "0" : "auto"}
            p={
              canvasPage
                ? "0"
                : { base: "25px 20px", md: "28px 25px", lg: "38px 40px 45px" }
            }
            flex="1"
            minHeight="0"
            overflow={canvasPage ? "hidden" : undefined}
          >
            <Box height={canvasPage ? "100%" : undefined}>
              <Outlet />
            </Box>
          </Box>
          {!canvasPage && (
            <Flex
              as="footer"
              justify="space-between"
              gap="3"
              wrap="wrap"
              py="16px"
              px={{ base: "20px", md: "25px", lg: "40px" }}
              borderTopWidth="1px"
              borderColor={colors.borderMuted}
              color={colors.textSubtle}
              fontSize="8px"
              letterSpacing="1px"
            >
              <Text fontSize="x-small">NEXSPACE / YOUR SPACE TO CREATE</Text>
              <Text fontSize="x-small">
                Desktop · v0.1.0 by{" "}
                <NSPButton
                  height="auto"
                  variant="ghost"
                  p="0"
                  width="max-content"
                  color={colors.accent}
                  onClick={() =>
                    window.nexspace.openExternal("https://github.com/Andiilul")
                  }
                >
                  @Andiilul
                </NSPButton>
              </Text>
            </Flex>
          )}
        </Flex>
      </Flex>
    </Box>
  );
}
