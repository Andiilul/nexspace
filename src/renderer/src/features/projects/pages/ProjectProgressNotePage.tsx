import NotesForm from "../components/notesForm";
import type { ProjectNote } from "../../../../../shared/types/project";

import { Box, Heading, HStack, Separator, Stack, Text } from "@chakra-ui/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { colors } from "../../../../../shared/palette";
import RichText from "../../../components/ui/RichText";
import { useProjectDetails } from "./ProjectDetailPage";
import { NSPButton } from "../../../components/ui/NSPButton";

type ProgressNotePreview = {
  id: string;
  date: string;
  title: string;
  content: ReactNode;
};

type ViewMode = "all" | "single";

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));

const formatShortDate = (date: string) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
  }).format(new Date(`${date}T12:00:00`));

export default function ProjectProgressNotePage() {
  const { details, createNote, refresh } = useProjectDetails();
  const [editing, setEditing] = useState<ProjectNote | null>(null);
  const notes = [...details.notes]
    .sort(
      (a, b) =>
        b.createdAt.localeCompare(a.createdAt) ||
        a.noteID.localeCompare(b.noteID),
    )
    .map((note) => ({
      id: note.noteID,
      date: note.createdAt.slice(0, 10),
      title: note.title,
      content: <RichText content={note.content} />,
    }));
  return (
    <Stack gap="5">
      {editing && (
        <NotesForm
          open
          projectID={details.project.projectID}
          note={editing}
          onCancel={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            void refresh();
          }}
        />
      )}
      <NSPButton alignSelf="flex-end" size="sm" onClick={createNote}>
        + Create note
      </NSPButton>
      {notes.length ? (
        <ProgressNotesView
          key={details.project.projectID}
          notes={notes}
          onEdit={(id) =>
            setEditing(details.notes.find((note) => note.noteID === id) ?? null)
          }
        />
      ) : (
        <Text color={colors.textMuted}>
          Belum ada Progress Notes pada project ini.
        </Text>
      )}
    </Stack>
  );
}

function ProgressNotesView({
  notes,
  onEdit,
}: {
  notes: ProgressNotePreview[];
  onEdit: (id: string) => void;
}) {
  const [viewMode, setViewMode] = useState<ViewMode>("all");
  const [activeId, setActiveId] = useState(notes[0]?.id ?? "");

  // Independent scroll containers
  const navigationRef = useRef<HTMLDivElement>(null);
  const notesContainerRef = useRef<HTMLDivElement>(null);

  // Note element references
  const noteRefs = useRef<Record<string, HTMLElement | null>>({});

  const activeIndex = notes.findIndex((note) => note.id === activeId);
  const activeNote = notes[activeIndex] ?? notes[0];

  const displayedNotes =
    viewMode === "all" ? notes : activeNote ? [activeNote] : [];

  // Scroll only the notes container.
  const scrollToNote = (id: string) => {
    const container = notesContainerRef.current;
    const target = noteRefs.current[id];

    if (!container || !target) return;

    const containerRect = container.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();

    container.scrollTo({
      top: container.scrollTop + targetRect.top - containerRect.top - 16,
      behavior: "smooth",
    });
  };

  // Select date from navigation.
  const selectNote = (id: string) => {
    setActiveId(id);

    if (viewMode === "all") {
      scrollToNote(id);
    }
  };

  // Toggle all / single note.
  const toggleViewMode = () => {
    setViewMode((current) => (current === "all" ? "single" : "all"));
  };

  // Restore scroll position to active note when showing all.
  useEffect(() => {
    if (viewMode !== "all") return;

    const frame = requestAnimationFrame(() => {
      scrollToNote(activeId);
    });

    return () => cancelAnimationFrame(frame);
  }, [viewMode, notes]);

  // Observe notes inside the notes container only.
  useEffect(() => {
    if (viewMode !== "all") return;

    const container = notesContainerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleNotes = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visibleNotes.length > 0) {
          const id = visibleNotes[0].target.getAttribute("data-note-id");

          if (id) {
            setActiveId((current) => (current === id ? current : id));
          }
        }
      },
      {
        root: container,
        threshold: [0.1, 0.25, 0.5, 0.75],
        rootMargin: "-10% 0px -55% 0px",
      },
    );

    Object.values(noteRefs.current).forEach((element) => {
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, [viewMode, notes]);

  return (
    <Stack
      width="full"
      maxWidth="5xl"
      mx="auto"
      height={{ base: "auto", md: "calc(100vh - 180px)" }}
      minHeight={{ base: "auto", md: "400px" }}
      maxHeight={{ md: "850px" }}
      direction={{ base: "column", md: "row" }}
      gap={{ base: "6", md: "10" }}
      align="stretch"
      overflow="hidden"
    >
      {/* LEFT: DATE NAVIGATION */}
      <Stack
        width={{ base: "full", md: "225px" }}
        flexShrink={0}
        minHeight="0"
        gap="4"
      >
        {/* Navigation header */}
        <Stack gap="1" flexShrink={0}>
          <Text
            fontSize="xs"
            fontWeight="semibold"
            letterSpacing="0.08em"
            textTransform="uppercase"
            color={colors.textMuted}
          >
            History
          </Text>

          <Text fontSize="sm" color={colors.textSecondary}>
            {notes.length} saved notes
          </Text>
        </Stack>

        {/* Scrollable navigation */}
        <Stack
          ref={navigationRef}
          flex="1"
          minHeight="0"
          overflowY="auto"
          overflowX="hidden"
          gap="1"
          pr="2"
          _scrollbar={{ width: '4px' }} _scrollbarThumb={{ bg: colors.border, borderRadius: '10px' }}
        >
          {notes.map((note) => {
            const active = activeId === note.id;

            return (
              <NSPButton
                key={note.id}
                variant="ghost"
                rounded="lg"
                width="full"
                height="auto"
                flexShrink={0}
                justifyContent="flex-start"
                whiteSpace="normal"
                textAlign="left"
                px="3"
                py="3"
                bg={active ? colors.surfaceRaised : "transparent"}
                borderWidth="1px"
                borderColor={active ? colors.border : "transparent"}
                _hover={{
                  bg: colors.surfaceRaised,
                }}
                onClick={() => selectNote(note.id)}
              >
                <Stack direction="row" width="full" gap="3" align="stretch">
                  {/* Timeline indicator */}
                  <Box
                    width="10px"
                    flexShrink={0}
                    display="flex"
                    justifyContent="center"
                    pt="5px"
                  >
                    <Box
                      width="8px"
                      height="8px"
                      rounded="full"
                      bg={active ? colors.accent : colors.border}
                    />
                  </Box>

                  <Stack gap="1" minWidth="0" flex="1">
                    <Text
                      fontSize="sm"
                      fontWeight={active ? "semibold" : "medium"}
                      color={active ? colors.text : colors.textSecondary}
                    >
                      {formatShortDate(note.date)}
                    </Text>

                    <Text fontSize="xs" color={colors.textMuted} lineClamp={2}>
                      {note.title}
                    </Text>
                  </Stack>
                </Stack>
              </NSPButton>
            );
          })}
        </Stack>

        {/* Navigation footer */}
        <Box
          flexShrink={0}
          borderTopWidth="1px"
          borderColor={colors.border}
          pt="3"
          display={{ base: "none", md: "block" }}
        >
          <Text fontSize="xs" color={colors.textMuted} lineHeight="1.7">
            Your project history, decisions, and next steps in one place.
          </Text>
        </Box>
      </Stack>

      {/* RIGHT: NOTES PANEL */}
      <Stack flex="1" minWidth="0" minHeight="0" gap="0">
        {/* Fixed header */}
        <Stack flexShrink={0} gap="2" pb="5">
          <HStack justify="space-between" align="center">
            <Text
              fontSize="xs"
              fontWeight="semibold"
              letterSpacing="0.08em"
              textTransform="uppercase"
              color={colors.accent}
            >
              Project journal
            </Text>

            <Text fontSize="xs" color={colors.textMuted}>
              {notes.length} entries
            </Text>
          </HStack>

          <Heading
            as="h2"
            fontSize={{ base: "2xl", md: "3xl" }}
            fontWeight="semibold"
            letterSpacing="-0.04em"
            color={colors.text}
          >
            Progress Notes
          </Heading>

          <Text fontSize="sm" color={colors.textMuted}>
            Where you left off, and what comes next.
          </Text>
        </Stack>

        <Separator borderColor={colors.border} />

        {/* Fixed toolbar */}
        <HStack flexShrink={0} justify="space-between" align="center" py="3">
          <Text fontSize="xs" color={colors.textMuted}>
            {viewMode === "all"
              ? `Showing all ${notes.length} notes`
              : `Showing ${activeIndex + 1} of ${notes.length} notes`}
          </Text>

          <NSPButton
            size="sm"
            variant="ghost"
            rounded="md"
            color={colors.accent}
            onClick={toggleViewMode}
          >
            {viewMode === "all" ? "Hide all" : "Show all"}
          </NSPButton>
        </HStack>

        {/* Independently scrollable notes */}
        <Stack
          ref={notesContainerRef}
          flex="1"
          minHeight="0"
          overflowY="auto"
          overflowX="hidden"
          gap="8"
          pr="3"
          pb="6"
          scrollBehavior="smooth" _scrollbar={{ width: '5px' }} _scrollbarThumb={{ bg: colors.border, borderRadius: '10px' }}
        >
          {displayedNotes.map((note, index) => (
            <Stack
              key={note.id}
              as="article"
              ref={(element: HTMLElement | null) => {
                noteRefs.current[note.id] = element;
              }}
              data-note-id={note.id}
              flexShrink={0}
              gap="6"
              aria-labelledby={`${note.id}-title`}
            >
              {viewMode === "all" && index > 0 && (
                <Separator borderColor={colors.border} />
              )}

              {/* Note heading */}
              <Stack gap="3">
                <HStack gap="2" align="center">
                  <Box
                    width="7px"
                    height="7px"
                    rounded="full"
                    bg={colors.accent}
                  />

                  <Text fontSize="sm" fontWeight="medium" color={colors.accent}>
                    <time dateTime={note.date}>{formatDate(note.date)}</time>
                  </Text>
                  <NSPButton
                    size="xs"
                    variant="ghost"
                    marginLeft="auto"
                    aria-label={`Edit note ${note.title}`}
                    onClick={() => onEdit(note.id)}
                  >
                    Edit
                  </NSPButton>
                </HStack>

                <Heading
                  as="h3"
                  id={`${note.id}-title`}
                  fontSize={{ base: "xl", md: "2xl" }}
                  fontWeight="semibold"
                  letterSpacing="-0.025em"
                  lineHeight="1.35"
                  color={colors.text}
                >
                  {note.title}
                </Heading>
              </Stack>

              {/* Note body */}
              <Box
                display="flex"
                flexDirection="column"
                gap="4"
                data-selectable
                fontSize="sm"
                lineHeight="1.9"
                color={colors.textSecondary}
                overflowWrap="anywhere"
                css={{
                  "& p": {
                    margin: 0,
                  },
                  "& strong": {
                    color: colors.text,
                    fontWeight: "semibold",
                  },
                  "& em": {
                    color: colors.text,
                  },
                  "& ul, & ol": {
                    paddingLeft: "24px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                  },
                  "& ul": {
                    listStyleType: "disc",
                  },
                  "& ol": {
                    listStyleType: "decimal",
                  },
                  "& blockquote": {
                    borderLeft: `3px solid ${colors.accent}`,
                    background: colors.surfaceRaised,
                    padding: "12px 16px",
                    borderRadius: "0 8px 8px 0",
                    color: colors.textMuted,
                    fontStyle: "italic",
                  },
                  "& code": {
                    background: colors.surfaceRaised,
                    color: colors.accent,
                    padding: "2px 6px",
                    borderRadius: "4px",
                    fontSize: "0.9em",
                  },
                }}
              >
                {note.content}
              </Box>
            </Stack>
          ))}
        </Stack>

        {/* Fixed footer */}
        <Box flexShrink={0} pt="3">
          <Separator borderColor={colors.border} />

          <HStack justify="space-between" pt="3">
            <Text fontSize="xs" color={colors.textMuted}>
              {viewMode === "all"
                ? `Showing ${notes.length} notes`
                : `Showing ${activeIndex + 1} of ${notes.length} notes`}
            </Text>

            <Text fontSize="xs" color={colors.textMuted}>
              Project journal
            </Text>
          </HStack>
        </Box>
      </Stack>
    </Stack>
  );
}
