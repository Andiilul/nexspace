import {
  Flex,
  Skeleton,
  SkeletonCircle,
  Spinner,
  Stack,
  Text,
} from "@chakra-ui/react";
import { colors } from "../../../../../shared/palette";

export function GitHubLoadingStatus({ children }: { children: string }) {
  return (
    <Flex
      role="status"
      aria-live="polite"
      align="center"
      gap="2"
      color={colors.textMuted}
    >
      <Spinner size="sm" color={colors.accent} />
      <Text fontSize="xs">{children}</Text>
    </Flex>
  );
}

export function GitHubPanelSkeleton({
  showRepositories = true,
}: {
  showRepositories?: boolean;
}) {
  return (
    <Stack
      gap="5"
      aria-busy="true"
      aria-label="Loading GitHub profile and repositories"
    >
      <GitHubLoadingStatus>Loading your GitHub workspace…</GitHubLoadingStatus>
      <Flex gap="4" align="center">
        <SkeletonCircle size="14" />
        <Stack gap="2" flex="1">
          <Skeleton height="4" width="40%" />
          <Skeleton height="3" width="60%" />
        </Stack>
      </Flex>
      <Skeleton height="170px" borderRadius="md" />
      {showRepositories &&
        [0, 1, 2].map((item) => (
          <Stack key={item} gap="2" py="3">
            <Skeleton height="4" width="50%" />
            <Skeleton height="3" width="80%" />
            <Skeleton height="3" width="30%" />
          </Stack>
        ))}
    </Stack>
  );
}
