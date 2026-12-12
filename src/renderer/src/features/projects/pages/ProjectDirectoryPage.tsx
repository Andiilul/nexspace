import {
  Box,
  Button,
  Flex,
  Heading,
  Icon,
  Input,
  Stack,
  Text,
} from "@chakra-ui/react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  FiGrid,
  FiList,
  FiArrowUp,
  FiFile,
  FiFolder,
  FiLink,
  FiRefreshCw,
  FiSearch,
} from "react-icons/fi";
import type {
  DirectoryEntry,
  DirectoryListing,
} from "../../../../../shared/types/directory";
import { colors } from "../../../../../shared/palette";
import { useProjectDetails } from "./ProjectDetailPage";
import ProjectTerminal from "../components/ProjectTerminal";
import ProjectDirectoryToolbar from "../components/ProjectDirectoryToolbar";

export default function ProjectDirectoryPage() {
  const {
    details: { project },
    refresh,
  } = useProjectDetails();
  const [listing, setListing] = useState<DirectoryListing | null>(null);
  const [path, setPath] = useState("");
  const [view, setView] = useState<"list" | "grid">("list");
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [terminalReopen, setTerminalReopen] = useState(0);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(true);
  const [choosing, setChoosing] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [retry, setRetry] = useState(0);
  const rows = useRef<HTMLDivElement>(null);
  const focusAfterLoad = useRef(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setActionError("");
    window.nexspace.directory
      .list(project.projectID, path)
      .then((data) => {
        if (active) {
          setListing(data);
          setSelected("");
        }
      })
      .catch((error) => {
        if (active)
          setError(
            error instanceof Error
              ? error.message
              : "Folder tidak dapat dibaca.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [project.projectID, project.localdir, path, retry]);

  useEffect(() => {
    if (!loading && focusAfterLoad.current) {
      focusAfterLoad.current = false;
      const first = rows.current?.querySelector<HTMLElement>('[role="option"]');
      (first ?? rows.current)?.focus();
    }
  }, [loading, listing]);

  const visible =
    listing?.entries.filter((entry) =>
      entry.name
        .toLocaleLowerCase()
        .includes(search.trim().toLocaleLowerCase()),
    ) ?? [];
  const selectedPath = visible.some((entry) => entry.relativePath === selected)
    ? selected
    : visible[0]?.relativePath;
  const ready = !loading && !error && listing?.status === "ready";

  function navigate(next: string) {
    focusAfterLoad.current = true;
    setSearch("");
    setSelected("");
    setPath(next);
    setActionError("");
  }
  function parent() {
    if (path) navigate(path.split("/").slice(0, -1).join("/"));
  }
  async function choose() {
    setChoosing(true);
    setActionError("");
    try {
      const chosen = await window.nexspace.directory.choose(project.projectID);
      if (chosen) {
        setPath("");
        setSearch("");
        setRetry((value) => value + 1);
        await refresh();
      }
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Gagal menghubungkan folder.",
      );
    } finally {
      setChoosing(false);
    }
  }
  async function open(entry: DirectoryEntry) {
    setActionError("");
    if (entry.kind === "directory") {
      navigate(entry.relativePath);
      return;
    }
    try {
      await window.nexspace.directory.reveal(
        project.projectID,
        entry.relativePath,
      );
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "File tidak dapat ditampilkan.",
      );
    }
  }
  function keyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const index = visible.findIndex(
      (entry) => entry.relativePath === selectedPath,
    );
    const entry = visible[index];
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      const options =
        rows.current?.querySelectorAll<HTMLElement>('[role="option"]');
      const columns =
        view === "grid" && options?.length
          ? Math.max(
              1,
              Array.from(options).filter(
                (item) => item.offsetTop === options[0].offsetTop,
              ).length,
            )
          : 1;
      const next =
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? visible.length - 1
            : Math.max(
                0,
                Math.min(
                  visible.length - 1,
                  index + (event.key === "ArrowDown" ? columns : -columns),
                ),
              );
      if (visible[next]) {
        setSelected(visible[next].relativePath);
        rows.current
          ?.querySelectorAll<HTMLElement>('[role="option"]')
          [next]?.focus();
      }
    } else if (
      view === "grid" &&
      (event.key === "ArrowLeft" || event.key === "ArrowRight")
    ) {
      event.preventDefault();
      const next = Math.max(
        0,
        Math.min(
          visible.length - 1,
          index + (event.key === "ArrowRight" ? 1 : -1),
        ),
      );
      if (visible[next]) {
        setSelected(visible[next].relativePath);
        rows.current
          ?.querySelectorAll<HTMLElement>('[role="option"]')
          [next]?.focus();
      }
    } else if (event.key === "Backspace" || event.key === "ArrowLeft") {
      event.preventDefault();
      parent();
    } else if (event.key === "Enter" || event.key === "ArrowRight") {
      event.preventDefault();
      if (entry && (event.key === "Enter" || entry.kind === "directory"))
        void open(entry);
    } else if (event.key === " ") {
      event.preventDefault();
      if (entry) setSelected(entry.relativePath);
    } else if (event.key === "Escape") {
      setSearch("");
    }
  }

  return (
    <Stack gap="5" minWidth="0" width="full" pr="12">
      <Flex align="center" justify="space-between" gap="3" wrap="wrap">
        <Stack gap="1">
          <Heading as="h2" fontSize="2xl">
            Directory
          </Heading>
          <Text fontSize="sm" color={colors.textMuted}>
            Folder lokal untuk {project.name}
          </Text>
        </Stack>
        <Button
          size="sm"
          variant="outline"
          loading={choosing}
          onClick={() => void choose()}
        >
          <Icon as={FiLink} />
          {project.localdir ? "Ganti folder" : "Hubungkan folder"}
        </Button>
      </Flex>
      {project.localdir && (
        <Text
          data-selectable
          fontSize="xs"
          color={colors.textMuted}
          overflowWrap="anywhere"
        >
          {project.localdir}
        </Text>
      )}
      {actionError && (
        <Text role="alert" color={colors.error}>
          {actionError}
        </Text>
      )}
      {loading ? (
        <Text role="status">Membaca folder…</Text>
      ) : error ? (
        <Stack gap="3">
          <Text role="alert">{error}</Text>
          <Flex gap="2" wrap="wrap">
            <Button size="sm" onClick={() => setRetry((value) => value + 1)}>
              Coba lagi
            </Button>
            {path && (
              <Button size="sm" variant="outline" onClick={() => navigate("")}>
                Kembali ke root
              </Button>
            )}
          </Flex>
        </Stack>
      ) : listing?.status !== "ready" ? (
        <Stack
          align="flex-start"
          gap="3"
          p={{ base: "4", md: "6" }}
          bg={colors.surface}
          borderWidth="1px"
          borderColor={colors.border}
          borderRadius="lg"
        >
          <Icon as={FiFolder} boxSize="8" color={colors.accent} />
          <Heading as="h3" fontSize="lg">
            {listing?.status === "missing"
              ? "Folder tidak ditemukan"
              : "Directory belum terhubung"}
          </Heading>
          <Text color={colors.textMuted} fontSize="sm">
            {listing?.status === "missing"
              ? "Folder mungkin dipindahkan, dihapus, atau drive belum terhubung. Pilih lokasi yang benar atau coba lagi."
              : "Pilih root folder project. Nexspace hanya menyimpan path, tanpa menyalin isi folder."}
          </Text>
          <Flex gap="2" wrap="wrap">
            <Button size="sm" loading={choosing} onClick={() => void choose()}>
              Pilih folder
            </Button>
            {listing?.status === "missing" && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setRetry((value) => value + 1)}
              >
                Coba lagi
              </Button>
            )}
          </Flex>
        </Stack>
      ) : (
        <Stack gap="3">
          <Flex align="center" gap="2" wrap="wrap">
            <Button
              size="sm"
              variant="ghost"
              aria-label="Folder induk"
              title="Folder induk (Backspace)"
              disabled={!path}
              onClick={parent}
            >
              <Icon as={FiArrowUp} />
            </Button>
            <Button size="sm" variant="ghost" onClick={() => navigate("")}>
              Root
            </Button>
            <Text
              flex="1"
              minWidth="0"
              overflowWrap="anywhere"
              fontSize="sm"
              color={colors.textMuted}
            >
              {path ? `/ ${path}` : "/"}
            </Text>
            <Button
              size="sm"
              variant="ghost"
              aria-label="Refresh directory"
              onClick={() => setRetry((value) => value + 1)}
            >
              <Icon as={FiRefreshCw} />
            </Button>
          </Flex>
          <Flex align="center" gap="2">
            <Icon as={FiSearch} color={colors.textMuted} />
            <Input
              aria-label="Cari file atau folder"
              placeholder="Cari di folder ini…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") setSearch("");
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  rows.current
                    ?.querySelector<HTMLElement>('[role="option"]')
                    ?.focus();
                }
              }}
            />
          </Flex>
          <Flex gap="1" role="group" aria-label="Directory view">
            <Button
              size="sm"
              variant={view === "list" ? "solid" : "ghost"}
              aria-pressed={view === "list"}
              onClick={() => setView("list")}
            >
              <Icon as={FiList} />
              List
            </Button>
            <Button
              size="sm"
              variant={view === "grid" ? "solid" : "ghost"}
              aria-pressed={view === "grid"}
              onClick={() => setView("grid")}
            >
              <Icon as={FiGrid} />
              Grid
            </Button>
          </Flex>
          <Text
            id="directory-keyboard-help"
            fontSize="xs"
            color={colors.textMuted}
          >
            ↑ ↓ pilih · Enter buka folder / tampilkan file di Explorer · Space
            pilih · Backspace kembali
          </Text>
          <Box
            ref={rows}
            role="listbox"
            aria-label="File dan folder"
            aria-describedby="directory-keyboard-help"
            tabIndex={visible.length ? -1 : 0}
            onKeyDown={keyboard}
            borderWidth="1px"
            borderColor={colors.border}
            borderRadius="lg"
            p="2"
            maxHeight="60vh"
            overflowY="auto"
          >
            <Flex
              gap={view === "grid" ? "3" : "1"}
              direction={view === "grid" ? "row" : "column"}
              wrap={view === "grid" ? "wrap" : "nowrap"}
            >
              {visible.map((entry) => (
                <Flex
                  as="button"
                  key={entry.relativePath}
                  role="option"
                  aria-selected={selectedPath === entry.relativePath}
                  tabIndex={selectedPath === entry.relativePath ? 0 : -1}
                  align="center"
                  gap="3"
                  px="3"
                  py="3"
                  minWidth="0"
                  width={
                    view === "grid"
                      ? {
                          base: "calc((100% - 12px) / 2)",
                          md: "calc((100% - 36px) / 4)",
                          xl: "calc((100% - 60px) / 6)",
                        }
                      : "full"
                  }
                  direction={view === "grid" ? "column" : "row"}
                  minHeight={view === "grid" ? "130px" : undefined}
                  textAlign={view === "grid" ? "center" : "left"}
                  borderRadius="md"
                  borderWidth={view === "grid" ? "1px" : "0"}
                  borderColor={colors.border}
                  bg={
                    selectedPath === entry.relativePath
                      ? colors.surfaceSelected
                      : "transparent"
                  }
                  _hover={{ bg: colors.surfaceHover }}
                  color={colors.text}
                  onFocus={() => setSelected(entry.relativePath)}
                  onClick={() => setSelected(entry.relativePath)}
                  onDoubleClick={() => void open(entry)}
                >
                  <Icon
                    as={
                      entry.kind === "directory"
                        ? FiFolder
                        : entry.kind === "symlink"
                          ? FiLink
                          : FiFile
                    }
                    color={
                      entry.kind === "directory"
                        ? colors.accent
                        : colors.textMuted
                    }
                    flexShrink="0"
                    boxSize={view === "grid" ? "8" : "4"}
                  />
                  <Text
                    as="span"
                    flex="1"
                    minWidth="0"
                    overflowWrap="anywhere"
                    fontSize="sm"
                  >
                    {entry.name}
                  </Text>
                  <Text as="span" fontSize="xs" color={colors.textMuted}>
                    {entry.kind === "directory"
                      ? "Folder"
                      : entry.kind === "symlink"
                        ? "Link"
                        : "File"}
                  </Text>
                </Flex>
              ))}
              {!visible.length && (
                <Text
                  p="4"
                  color={colors.textMuted}
                  fontSize="sm"
                  role="status"
                >
                  {search ? "Tidak ada hasil pencarian." : "Folder ini kosong."}
                </Text>
              )}
            </Flex>
          </Box>
          <Text fontSize="xs" color={colors.textMuted}>
            {visible.length} item · Klik untuk memilih, klik dua kali untuk
            membuka.
          </Text>
        </Stack>
      )}
      {terminalOpen && (
        <ProjectTerminal
          project={project}
          reopenSignal={terminalReopen}
          onClose={() => setTerminalOpen(false)}
        />
      )}
      <ProjectDirectoryToolbar
        project={project}
        available={Boolean(ready)}
        onOpenTerminal={() => {
          setTerminalOpen(true);
          setTerminalReopen((value) => value + 1);
        }}
      />
    </Stack>
  );
}
