import { Box, Flex, NativeSelect, Text } from '@chakra-ui/react'
import { colors, palettes, type PaletteId } from '../../../../../shared/palette'

type PaletteSettingsProps = {
  value: PaletteId
  onChange: (value: PaletteId) => void
}

const previewColors = ['canvas', 'surface', 'text', 'accent', 'purple', 'blue'] as const

export default function PaletteSettings({ value, onChange }: PaletteSettingsProps) {
  const selected = palettes[value]

  return (
    <Box pb="5" mb="5" borderBottomWidth="1px" borderColor={colors.border}>
      <Flex gap="4" align="center" justify="space-between" wrap="wrap" mb="4">
        <Box>
          <Text as="h3" fontWeight="semibold">Color palette</Text>
          <Text fontSize="sm" color={colors.textMuted}>
            Choose the colors for your workspace.
          </Text>
        </Box>
        <NativeSelect.Root width="180px">
          <NativeSelect.Field
            aria-label="Color palette"
            value={value}
            bg={colors.input}
            borderColor={colors.border}
            onChange={(event) => {
              const next = event.target.value
              if (Object.hasOwn(palettes, next)) onChange(next as PaletteId)
            }}
          >
            {Object.entries(palettes).map(([id, item]) => (
              <option key={id} value={id}>{item.name}</option>
            ))}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
      </Flex>
      <Flex gap="2" wrap="wrap" aria-label={`${selected.name} palette colors`}>
        {previewColors.map((name) => (
          <Box
            key={name}
            width="144px"
            height="96px"
            flexShrink="0"
            borderWidth="1px"
            borderColor={colors.border}
            borderRadius="md"
            overflow="hidden"
            title={`${name}: ${selected.colors[name]}`}
            aria-label={`${name}: ${selected.colors[name]}`}
          >
            <Box height="72px" bg={selected.colors[name]} borderBottomWidth="1px" borderColor={colors.border} />
            <Text px="1" lineHeight="22px" fontSize="9px" color={colors.textSecondary} truncate>
              {name}
            </Text>
          </Box>
        ))}
      </Flex>
      <Text mt="3" fontSize="xs" color={colors.textMuted}>
        Main colors · Hover a swatch to see its name and value.
      </Text>
    </Box>
  )
}
