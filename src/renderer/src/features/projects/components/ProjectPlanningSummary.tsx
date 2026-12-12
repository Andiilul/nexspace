import { colors } from "../../../../../shared/palette";
import { Box } from "@chakra-ui/react";
type ProjectPlanningSummaryProps = {
  projectName: string;
  plannedCount: number;
  done: number;
  error: string;
};
export default function ProjectPlanningSummary({
  projectName,
  plannedCount,
  done,
  error,
}: ProjectPlanningSummaryProps) {
  const percentage = plannedCount ? Math.round((done / plannedCount) * 100) : 0;
  return (
    <>
      <Box
        display="flex"
        alignItems={{
          base: "flex-start",
          sm: "flex-start",
          md: "center",
          lg: "center",
        }}
        justifyContent="space-between"
        gap="18px"
        marginBottom="30px"
      >
        <div>
          <Box
            as="p"
            fontSize="9px"
            letterSpacing="2px"
            fontWeight="600"
            color={colors.textAccent}
            marginBottom="10px"
          >
            PLANNING
          </Box>
          <Box
            as="h1"
            margin="0"
            fontSize={{
              base: "28px",
              sm: "28px",
              md: "34px",
              lg: "34px",
            }}
            fontWeight="600"
            letterSpacing="-1.3px"
            lineHeight="1.3"
          >
            {projectName}
          </Box>
          <Box
            as="p"
            color={colors.textMuted}
            fontSize="12px"
            lineHeight="1.8"
            marginTop="9px"
          >
            Satu kumpulan task, dua cara melihat pekerjaan.
          </Box>
        </div>
      </Box>
      {error && <p role="alert">{error}</p>}
      <Box
        aria-live="polite"
        display="flex"
        justifyContent="space-between"
        margin="22px 0 10px"
        fontSize="12px"
        color={colors.textMuted}
      >
        <span>
          {done} dari {plannedCount} task terencana selesai
        </span>
        <Box as="strong" color={colors.accent}>
          {percentage}%
        </Box>
      </Box>
      <Box
        role="progressbar"
        aria-label="Progress task"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
        height="6px"
        background={colors.border}
        borderRadius="8px"
        overflow="hidden"
      >
        <Box
          width={`${percentage}%`}
          height="100%"
          background={colors.accent}
        />
      </Box>
    </>
  );
}
