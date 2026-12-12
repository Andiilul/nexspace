import { NSPButton } from "../../../components/ui/NSPButton";
import { NSPTooltip } from "../../../components/ui/NSPTooltip";
import { Box, Flex, Icon, SimpleGrid, Stack, Text } from "@chakra-ui/react";
import { FiCheck } from "react-icons/fi";
import {
  colors,
  palettes,
  themes,
  type PaletteId,
  type ThemeMode,
} from "../../../../../shared/palette";

export default function PaletteSettings({
  value,
  onChange,
  mode,
}: {
  value: PaletteId;
  mode: ThemeMode;
  onChange: (value: PaletteId, mode: ThemeMode) => void;
}) {
  const selected =
    themes.find((theme) => theme.palette === value && theme.mode === mode) ??
    themes[0];
  const selectedColors = palettes[selected.palette][selected.mode];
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
          Theme
        </Text>
        <Text fontSize="sm" color={colors.textMuted}>
          Choose a theme, then save your changes.
        </Text>
      </Stack>
      <SimpleGrid
        gap="3"
        columns={{ base: 2, lg: 3, xl: 5 }}
        role="group"
        aria-label="Theme"
      >
        {themes.map((theme) => {
          const item = palettes[theme.palette][theme.mode];
          const active = value === theme.palette && mode === theme.mode;
          return (
            <NSPButton
              key={theme.id}
              variant="outline"
              aria-pressed={active}
              onClick={() => onChange(theme.palette, theme.mode)}
              height="auto"
              p="3"
              minWidth="0"
              whiteSpace="normal"
              borderColor={active ? colors.accent : colors.border}
            >
              <Stack gap="3" width="full">
                <Flex
                  gap="1"
                  height="56px"
                  borderWidth="1px"
                  borderColor={item.border}
                  borderRadius="md"
                  p="2"
                  bg={item.canvas}
                >
                  <Box width="16%" bg={item.sidebar} borderRadius="sm" />
                  <Stack gap="1" flex="1">
                    <Box
                      height="8px"
                      width="70%"
                      bg={item.accent}
                      borderRadius="sm"
                    />
                    <Box
                      flex="1"
                      bg={item.surface}
                      borderWidth="1px"
                      borderColor={item.border}
                      borderRadius="sm"
                    />
                  </Stack>
                </Flex>
                <Flex align="center" justify="space-between" gap="2">
                  <Text as="span" fontSize="sm">
                    {theme.name}
                  </Text>
                  {active && <Icon as={FiCheck} color={colors.accent} />}
                </Flex>
              </Stack>
            </NSPButton>
          );
        })}
      </SimpleGrid>
      <Flex gap="2" wrap="wrap" aria-label={`${selected.name} palette colors`}>
        {swatches.map((name) => (
          <NSPTooltip
            key={name}
            content={`${name}: ${selectedColors[name]}`}
            positioning={{ placement: "top" }}
          >
            <Stack gap="1" width="48px">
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
          </NSPTooltip>
        ))}
      </Flex>
    </Stack>
  );
}
