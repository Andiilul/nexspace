import { Box, Button, Flex, Text } from "@chakra-ui/react";
import { colors } from "../../../../../shared/palette";

export type CanvasObjectStyle = {
  color: string | null;
  textColor?: string | null;
  backgroundColor?: string | null;
};
export default function CanvasObjectToolbar({
  kind,
  value,
  disabled,
  onChange,
}: {
  kind: "node" | "edge";
  value: CanvasObjectStyle;
  disabled: boolean;
  onChange: (patch: Partial<CanvasObjectStyle>) => void;
}) {
  function picker(
    label: string,
    field: keyof CanvasObjectStyle,
    fallback: string,
  ) {
    return (
      <Flex as="label" align="center" gap="2" fontSize="xs">
        {label}
        <Box
          asChild
          width="28px"
          height="28px"
          p="0"
          border="0"
          cursor="pointer"
        >
          <input
            type="color"
            aria-label={`Object ${label.toLowerCase()}`}
            disabled={disabled}
            value={(value[field] ?? fallback).slice(0, 7)}
            onChange={(event) => onChange({ [field]: event.target.value })}
          />
        </Box>
      </Flex>
    );
  }
  return (
    <Flex
      role="toolbar"
      aria-label="Canvas object properties"
      position="absolute"
      top="24"
      right="4"
      left={{ base: "4", md: "auto" }}
      maxWidth="calc(100% - 32px)"
      zIndex="6"
      gap="3"
      align="center"
      wrap="wrap"
      p="3"
      borderRadius="lg"
      bg={colors.surface}
      color={colors.text}
      borderWidth="1px"
      borderColor={colors.border}
      shadow="lg"
    >
      <Text fontSize="xs" fontWeight="semibold">
        {kind === "node" ? "Selected box" : "Selected arrow"}
      </Text>
      {kind === "node" && picker("Fill", "backgroundColor", "#FFFFFF")}
      {picker("Text", "textColor", "#202020")}
      {picker(
        kind === "node" ? "Border" : "Line",
        "color",
        kind === "node" ? "#D4D4D4" : "#6B7280",
      )}
      <Button
        size="xs"
        variant="ghost"
        disabled={disabled}
        onClick={() =>
          onChange({
            color: null,
            textColor: null,
            ...(kind === "node" ? { backgroundColor: null } : {}),
          })
        }
      >
        Reset colors
      </Button>
    </Flex>
  );
}
