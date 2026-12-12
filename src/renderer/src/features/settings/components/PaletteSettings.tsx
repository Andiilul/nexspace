import { Box, Button, Flex, Icon, Stack, Text } from "@chakra-ui/react";
import { FiCheck } from "react-icons/fi";
import {
  colors,
  palettes,
  type PaletteId,
  type ThemeMode,
} from "../../../../../shared/palette";

export default function PaletteSettings({
  value,
  onChange,
  mode,
  onModeChange,
}: {
  value: PaletteId;
  mode: ThemeMode;
  onModeChange: (mode: ThemeMode) => void;
  onChange: (value: PaletteId) => void;
}) {
  const selected = palettes[value] ?? palettes.forest;
  const selectedColors = selected[mode];
  const swatches = [
    "canvas",
    "surface",
    "text",
    "accent",
    "success",
    "warning",
  ] as const;
  return (
    <Stack gap="4" py="5" borderBottomWidth="1px" borderColor={colors.border}>
      <Stack gap="1">
        <Text as="h3" fontWeight="semibold">
          Palette
        </Text>
        <Text fontSize="sm" color={colors.textMuted}>
          Choose a palette, then save your changes.
        </Text>
      </Stack>
      <Flex gap="2" role="group" aria-label="Color mode">
        {(["light", "dark"] as const).map((option) => (
          <Button
            key={option}
            size="sm"
            variant={mode === option ? "solid" : "outline"}
            aria-pressed={mode === option}
            onClick={() => onModeChange(option)}
          >
            {option === "light" ? "Light" : "Dark"}
          </Button>
        ))}
      </Flex>
      <Flex gap="3" wrap="wrap" role="group" aria-label="Theme">
        {Object.entries(palettes).map(([id, item]) => (
          <Button
            key={id}
            variant="outline"
            aria-pressed={value === id}
            onClick={() => onChange(id as PaletteId)}
            height="auto"
            p="3"
            flex="1"
            minWidth="125px"
            whiteSpace="normal"
            borderColor={value === id ? colors.accent : colors.border}
          >
            <Stack gap="3" width="full">
              <Flex
                gap="1"
                height="56px"
                borderWidth="1px"
                borderColor={item[mode].border}
                borderRadius="md"
                p="2"
                bg={item[mode].canvas}
              >
                <Box width="16%" bg={item[mode].sidebar} borderRadius="sm" />
                <Stack gap="1" flex="1">
                  <Box
                    height="8px"
                    width="70%"
                    bg={item[mode].accent}
                    borderRadius="sm"
                  />
                  <Box
                    flex="1"
                    bg={item[mode].surface}
                    borderWidth="1px"
                    borderColor={item[mode].border}
                    borderRadius="sm"
                  />
                </Stack>
              </Flex>
              <Flex align="center" justify="space-between" gap="2">
                <Text as="span" fontSize="sm">
                  {item.name}
                </Text>
                {value === id && <Icon as={FiCheck} color={colors.accent} />}
              </Flex>
            </Stack>
          </Button>
        ))}
      </Flex>
      <Flex gap="2" wrap="wrap" aria-label={`${selected.name} palette colors`}>
        {swatches.map((name) => (
          <Stack
            key={name}
            gap="1"
            width="48px"
            title={`${name}: ${selectedColors[name]}`}
          >
            <Box
              height="48px"
              bg={selectedColors[name]}
              borderWidth="1px"
              borderColor={colors.border}
              borderRadius="md"
            />
            <Text fontSize="9px" color={colors.textMuted} truncate>
              {name}
            </Text>
          </Stack>
        ))}
      </Flex>
    </Stack>
  );
}
