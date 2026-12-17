import { GitHubLoadingStatus } from "./GitHubLoading";
import { contributionArtLevel } from "../contribution-art";
import {
  Box,
  Button,
  Flex,
  Heading,
  Skeleton,
  Stack,
  Text,
} from "@chakra-ui/react";
import { useRef, useState, type KeyboardEvent } from "react";
import { useGitHubContributions } from "../hooks/useGitHubContributions";
import { colors } from "../../../../../shared/palette";
import { NSPDropdown } from "../../../components/ui/NSPDropdown";
import { useGitHub } from "../github";

// Developer-only display option. No user-facing toggle or changes to GitHub data.
const SHOW_CONTRIBUTION_ART = false;

const levels = [
  "NONE",
  "FIRST_QUARTILE",
  "SECOND_QUARTILE",
  "THIRD_QUARTILE",
  "FOURTH_QUARTILE",
];
const shades = [
  colors.surfaceRaised,
  ...[25, 50, 75].map(
    (amount) =>
      `color-mix(in srgb, ${colors.accent} ${amount}%, ${colors.surfaceRaised})`,
  ),
  colors.accent,
];
const dateLabel = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });

export default function ContributionGraph() {
  const github = useGitHub();
  const { currentYear, year, setYear, data, loading, error, retry } =
    useGitHubContributions();
  const [focused, setFocused] = useState("");
  const calendar = useRef<HTMLDivElement>(null);
  const shown = data;
  const years = [...new Set([currentYear, year, ...(data?.years ?? [])])].sort(
    (a, b) => b - a,
  );
  const days = shown?.weeks.flatMap((week) => week.days) ?? [];
  const activeDate = days.some((day) => day.date === focused)
    ? focused
    : days[0]?.date;
  const chosen = days.find((day) => day.date === activeDate);
  function move(event: KeyboardEvent<HTMLDivElement>) {
    const directions: Record<string, number> = {
      ArrowUp: -1,
      ArrowDown: 1,
      ArrowLeft: -7,
      ArrowRight: 7,
    };
    if (
      !(event.key in directions) &&
      event.key !== "Home" &&
      event.key !== "End"
    )
      return;
    event.preventDefault();
    const index = days.findIndex((day) => day.date === activeDate);
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? days.length - 1
          : Math.max(
              0,
              Math.min(days.length - 1, index + directions[event.key]),
            );
    const day = days[next];
    if (day) {
      setFocused(day.date);
      calendar.current
        ?.querySelector<HTMLElement>(`[data-date="${day.date}"]`)
        ?.focus();
    }
  }
  return (
    <Stack
      gap="4"
      borderWidth="1px"
      borderColor={colors.border}
      borderRadius="lg"
      p={{ base: "3", md: "4" }}
    >
      <Flex align="center" justify="space-between" gap="3" wrap="wrap">
        <Stack gap="1">
          <Heading as="h3" fontSize="sm">
            Contributions
          </Heading>
          <Text fontSize="xs" color={colors.textMuted}>
            {shown
              ? `${shown.total.toLocaleString()} contributions in ${shown.year}`
              : `Your GitHub activity in ${year}`}
          </Text>
        </Stack>
        <Flex gap="2" align="center" wrap="wrap">
          <NSPDropdown
            size="sm"
            width="110px"
            aria-label="Contribution year"
            value={year}
            disabled={github.offline}
            onChange={(event) => setYear(Number(event.target.value))}
          >
            {years.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </NSPDropdown>
        </Flex>
      </Flex>

      {loading && (
        <GitHubLoadingStatus>{`Loading contributions for ${year}…`}</GitHubLoadingStatus>
      )}
      {loading && !shown && (
        <Stack
          gap="3"
          aria-busy="true"
          aria-label={`Loading contribution calendar ${year}`}
        >
          <Skeleton height="150px" borderRadius="md" />
          <Flex gap="4">
            {[0, 1, 2, 3].map((item) => (
              <Stack key={item} flex="1" gap="2">
                <Skeleton height="5" />
                <Skeleton height="3" width="70%" />
              </Stack>
            ))}
          </Flex>
        </Stack>
      )}
      {(github.offline || error) && (
        <Stack gap="2">
          <Text role="status" fontSize="xs" color={colors.warning}>
            {github.offline
              ? shown
                ? "Offline · showing the last loaded contribution calendar."
                : "Connect to the internet to load your contribution calendar."
              : error}
            {shown && shown.year !== year && !loading
              ? ` Showing the last loaded calendar (${shown.year}).`
              : ""}
          </Text>
          {!github.offline && (
            <Button
              size="xs"
              variant="outline"
              alignSelf="flex-start"
              onClick={retry}
            >
              Retry contributions
            </Button>
          )}
        </Stack>
      )}
      {shown && (
        <>
          <Box position="relative" aria-busy={loading}>
            <Box
              overflowX="auto"
              p="1"
              ref={calendar}
              opacity={loading ? 0.4 : 1}
              pointerEvents={loading ? "none" : undefined}
              onKeyDown={move}
              aria-label={`Contribution calendar ${shown.year}`}
            >
              <Flex gap="2" width="max-content">
                <Stack
                  gap="1"
                  pt="6"
                  width="7"
                  fontSize="10px"
                  color={colors.textMuted}
                  aria-hidden="true"
                >
                  {["", "Mon", "", "Wed", "", "Fri", ""].map((day, index) => (
                    <Text key={index} height="12px" lineHeight="12px">
                      {day}
                    </Text>
                  ))}
                </Stack>
                {shown.weeks.map((week, index) => {
                  const first =
                    week.days.find((day) => day.date.endsWith("-01")) ??
                    (index === 0 ? week.days[0] : undefined);
                  const month = first
                    ? new Date(first.date + "T12:00:00Z").toLocaleDateString(
                        undefined,
                        {
                          month: "short",
                          timeZone: "UTC",
                        },
                      )
                    : "";
                  return (
                    <Stack key={week.firstDay} gap="1" width="12px">
                      <Text
                        fontSize="10px"
                        color={colors.textMuted}
                        height="20px"
                        whiteSpace="nowrap"
                        aria-hidden="true"
                      >
                        {month}
                      </Text>
                      <Box
                        display="grid"
                        gridTemplateRows="repeat(7, 12px)"
                        gap="1"
                      >
                        {week.days.map((day) => (
                          <Box
                            key={day.date}
                            as="button"
                            data-date={day.date}
                            tabIndex={day.date === activeDate ? 0 : -1}
                            gridRow={day.weekday + 1}
                            boxSize="12px"
                            borderRadius="2px"
                            bg={
                              shades[
                                SHOW_CONTRIBUTION_ART
                                  ? contributionArtLevel(
                                      index,
                                      day.weekday,
                                      shown.weeks.length,
                                    )
                                  : Math.max(0, levels.indexOf(day.level))
                              ]
                            }
                            borderWidth="1px"
                            borderColor={colors.borderMuted}
                            title={`${day.count} contributions on ${dateLabel(day.date)}`}
                            aria-label={`${day.count} contributions on ${dateLabel(day.date)}`}
                            onFocus={() => setFocused(day.date)}
                            onClick={() => setFocused(day.date)}
                          />
                        ))}
                      </Box>
                    </Stack>
                  );
                })}
              </Flex>
            </Box>
            {loading && (
              <Flex
                position="absolute"
                inset="0"
                align="center"
                justify="center"
                bg={`color-mix(in srgb, ${colors.surface} 65%, transparent)`}
                borderRadius="md"
              >
                <GitHubLoadingStatus>{`Updating ${year} calendar…`}</GitHubLoadingStatus>
              </Flex>
            )}
          </Box>
          <Flex gap="3" justify="space-between" align="center" wrap="wrap">
            <Text fontSize="xs" color={colors.textMuted} aria-live="polite">
              {chosen
                ? `${chosen.count} contributions · ${dateLabel(chosen.date)}`
                : "Hover or focus a day to see its contributions."}
            </Text>
            <Flex
              gap="1"
              align="center"
              fontSize="10px"
              color={colors.textMuted}
            >
              <Text>Less</Text>
              {shades.map((shade, index) => (
                <Box
                  key={index}
                  boxSize="3"
                  borderRadius="2px"
                  bg={shade}
                  borderWidth="1px"
                  borderColor={colors.borderMuted}
                />
              ))}
              <Text>More</Text>
            </Flex>
          </Flex>
          <Flex
            gap="4"
            wrap="wrap"
            borderTopWidth="1px"
            borderColor={colors.borderMuted}
            pt="3"
          >
            {Object.entries(shown.summary).map(([name, value]) => (
              <Stack key={name} gap="1" flex="1" minWidth="90px">
                <Text fontSize="lg" fontWeight="semibold">
                  {value.toLocaleString()}
                </Text>
                <Text fontSize="xs" color={colors.textMuted}>
                  {name === "pullRequests"
                    ? "Pull requests"
                    : name[0].toUpperCase() + name.slice(1)}
                </Text>
              </Stack>
            ))}
          </Flex>
          <Text fontSize="xs" color={colors.textSubtle}>
            {SHOW_CONTRIBUTION_ART
              ? 'Cell colors show decorative "NEED JOB" art. Dates, totals and contribution counts are your real GitHub data.'
              : "Contributions include more than commits. Visibility follows your GitHub account permissions."}
          </Text>
        </>
      )}
    </Stack>
  );
}
