import { Box, type BoxProps } from "@chakra-ui/react";
import { colors } from "../../../../shared/palette";

export type NSPProgressProps = Omit<BoxProps, "children"> & {
  done: number;
  inProgress: number;
  incomplete: number;
  showLegend?: boolean;
  label?: string;
  doneColor?: string;
  inProgressColor?: string;
  incompleteColor?: string;
};

const nonNegative = (value: number) =>
  Number.isFinite(value) ? Math.max(0, value) : 0;

export function NSPProgress({
  done,
  inProgress,
  incomplete,
  showLegend = true,
  label = "Task progress",
  doneColor = colors.success,
  inProgressColor = colors.warning,
  incompleteColor = colors.neutralSoft,
  height = "14px",
  ...props
}: NSPProgressProps) {
  const values = [done, inProgress, incomplete].map(nonNegative);
  const total = values.reduce((sum, value) => sum + value, 0);
  const shares = values.map((value) => (total ? value / total : 0));
  const percentages = shares.map((share) => Math.round(share * 1000) / 10);

  const groups = [
    { name: "Done", color: doneColor },
    { name: "In progress", color: inProgressColor },
    { name: "Incomplete", color: incompleteColor },
  ];
  const description = total
    ? groups
        .map(
          (group, index) =>
            `${group.name}: ${percentages[index]}% (${values[index]})`,
        )
        .join(", ")
    : "No tasks yet";

  return (
    <Box display="flex" flexDirection="column" gap="3" width="full" {...props}>
      <Box
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentages[0]}
        aria-valuetext={description}
        title={description}
        display="flex"
        width="full"
        height={height}
        borderRadius="full"
        overflow="hidden"
        bg={incompleteColor}
      >
        {groups.map((group, index) => (
          <Box
            key={group.name}
            width={`${shares[index] * 100}%`}
            flexShrink="0"
            height="full"
            minWidth="0"
            bg={group.color}
            opacity={index === 1 ? 0.7 : 1}
            transition="width 200ms ease"
            _motionReduce={{ transition: "none" }}
            backgroundImage={
              index === 1
                ? "repeating-linear-gradient(135deg, transparent 0px, transparent 3px, rgba(0,0,0,0.18) 3px, rgba(0,0,0,0.18) 5px)"
                : undefined
            }
          />
        ))}
      </Box>

      {showLegend && (
        <Box display="flex" gap="5" flexWrap="wrap">
          {groups.map((group, index) => (
            <Box
              key={group.name}
              display="flex"
              alignItems="center"
              gap="2"
              fontSize="xs"
            >
              <Box
                width="7px"
                height="7px"
                borderRadius="2px"
                borderWidth="1px"
                borderColor={group.color}
                bg={index === 2 ? "transparent" : group.color}
              />
              <Box as="span" color={colors.textMuted}>
                {group.name}
              </Box>
              <Box
                as="span"
                fontWeight="semibold"
                color={colors.text}
                fontVariantNumeric="tabular-nums"
              >
                {percentages[index]}%
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}
