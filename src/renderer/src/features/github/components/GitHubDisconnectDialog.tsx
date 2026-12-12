import {
  Box,
  Button,
  Dialog,
  Field,
  Flex,
  Icon,
  Input,
  Portal,
  Stack,
  Text,
} from "@chakra-ui/react";
import { useId, useRef, useState } from "react";
import { FiLogOut, FiShuffle } from "react-icons/fi";
import { colors } from "../../../../../shared/palette";

const phrases = [
  "aight imma head out",
  "adios",
  "understandable have a nice day",
  "until we meet again",
] as const;

interface Props {
  open: boolean;
  onClose: () => void;
  onDisconnect: () => Promise<boolean>;
}

export default function GitHubDisconnectDialog(props: Props) {
  return props.open ? <DisconnectConfirmation {...props} /> : null;
}

function DisconnectConfirmation({ onClose, onDisconnect }: Props) {
  const [phrase, setPhrase] = useState<string>(
    () => phrases[Math.floor(Math.random() * phrases.length)],
  );
  const [value, setValue] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const busy = useRef(false);
  const phraseID = useId();
  const matches = value === phrase;

  function changePhrase() {
    if (busy.current) return;
    const choices = phrases.filter((item) => item !== phrase);
    setPhrase(choices[Math.floor(Math.random() * choices.length)]);
    setValue("");
    setError("");
    input.current?.focus();
  }
  async function confirm() {
    if (!matches || busy.current) return;
    busy.current = true;
    setPending(true);
    setError("");
    try {
      if (await onDisconnect()) onClose();
      else setError("The goodbye didn’t go through. Please try again.");
    } catch {
      setError("Couldn’t disconnect. Give it another try.");
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return (
    <Dialog.Root
      open
      role="alertdialog"
      placement="center"
      size="md"
      initialFocusEl={() => input.current}
      closeOnEscape={!pending}
      closeOnInteractOutside={!pending}
      onOpenChange={({ open }) => {
        if (!open && !busy.current) onClose();
      }}
    >
      <Portal>
        <Dialog.Backdrop backdropFilter="blur(4px)" />
        <Dialog.Positioner>
          <Dialog.Content
            bg={colors.surface}
            color={colors.text}
            borderWidth="1px"
            borderColor={colors.border}
            borderRadius="xl"
          >
            <Dialog.Header>
              <Stack gap="3">
                <Flex
                  align="center"
                  justify="center"
                  boxSize="12"
                  borderRadius="xl"
                  bg={colors.warningSoft}
                  color={colors.warning}
                >
                  <Icon as={FiLogOut} boxSize="6" />
                </Flex>
                <Dialog.Title>Leaving so soon? 👋</Dialog.Title>
                <Dialog.Description color={colors.textMuted}>
                  This signs GitHub out of Nexspace. Your repositories aren’t
                  going anywhere.
                </Dialog.Description>
              </Stack>
            </Dialog.Header>
            <Box
              as="form"
              onSubmit={(event) => {
                event.preventDefault();
                void confirm();
              }}
            >
              <Dialog.Body>
                <Stack gap="4">
                  <Stack gap="2">
                    <Text fontSize="sm" color={colors.textSecondary}>
                      One tiny farewell. Type this exactly:
                    </Text>
                    <Text
                      id={phraseID}
                      data-selectable
                      userSelect="text"
                      fontFamily="mono"
                      fontSize="sm"
                      p="3"
                      bg={colors.canvas}
                      borderWidth="1px"
                      borderStyle="dashed"
                      borderColor={colors.borderAccent}
                      borderRadius="md"
                      color={colors.accent}
                      overflowWrap="anywhere"
                    >
                      {phrase}
                    </Text>
                    <Button
                      type="button"
                      size="xs"
                      variant="ghost"
                      alignSelf="flex-start"
                      disabled={pending}
                      onClick={changePhrase}
                    >
                      <Icon as={FiShuffle} />
                      Change text
                    </Button>
                  </Stack>
                  <Field.Root>
                    <Field.Label>Your farewell</Field.Label>
                    <Input
                      ref={input}
                      aria-label="Disconnect confirmation text"
                      aria-describedby={phraseID}
                      value={value}
                      autoComplete="off"
                      autoCapitalize="off"
                      autoCorrect="off"
                      spellCheck={false}
                      disabled={pending}
                      placeholder="Type your dramatic exit here…"
                      onChange={(event) => setValue(event.target.value)}
                    />
                    <Field.HelperText
                      color={matches ? colors.accent : colors.textMuted}
                    >
                      {matches
                        ? "Farewell accepted. Ready when you are."
                        : "Same words, same spacing. No plot twists."}
                    </Field.HelperText>
                  </Field.Root>
                  {error && (
                    <Text role="alert" color={colors.error} fontSize="sm">
                      {error}
                    </Text>
                  )}
                </Stack>
              </Dialog.Body>
              <Dialog.Footer gap="2" flexWrap="wrap">
                <Button
                  type="button"
                  variant="ghost"
                  disabled={pending}
                  onClick={onClose}
                >
                  Actually, I’ll stay
                </Button>
                <Button
                  type="submit"
                  disabled={!matches || pending}
                  loading={pending}
                  bg={colors.warningSoft}
                  color={colors.warning}
                  borderWidth="1px"
                  borderColor={colors.warning}
                  _hover={{ bg: colors.surfaceHover }}
                >
                  <Icon as={FiLogOut} />
                  Disconnect GitHub
                </Button>
              </Dialog.Footer>
            </Box>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
