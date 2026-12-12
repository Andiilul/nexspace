import { Heading, Stack, Text } from "@chakra-ui/react";
import { useProjectDetails } from "./ProjectDetailPage";
import SourceControlPanel from "../components/SourceControlPanel";
import { colors } from "../../../../../shared/palette";

export default function ProjectSourceControlPage() {
  const { details } = useProjectDetails();
  return (
    <Stack gap="5" minWidth="0">
      <Stack gap="2">
        <Heading as="h2" fontSize="2xl">
          Source Control
        </Heading>
        <Text fontSize="sm" color={colors.textMuted}>
          Your working tree, in the context of {details.project.name}.
        </Text>
      </Stack>
      <SourceControlPanel project={details.project} />
    </Stack>
  );
}
