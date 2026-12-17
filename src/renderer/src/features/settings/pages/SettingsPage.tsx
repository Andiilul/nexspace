import { NSPSwitch } from "../../../components/ui/NSPSwitch";
import { colors } from "../../../../../shared/palette";
import { NSPDropdown } from "../../../components/ui/NSPDropdown";
import { useEffect, useLayoutEffect, useState } from "react";
import { useBlocker } from "react-router";
import SettingsLeaveDialog from "../components/SettingsLeaveDialog";
import { NSPButton } from "../../../components/ui/NSPButton";
import { Box } from "@chakra-ui/react";
import { useWorkspace } from "../../../app/workspace";
import PageHeading from "../../../components/ui/PageHeading";
import PaletteSettings from "../components/PaletteSettings";
import BackupSettings from "../components/BackupSettings";
export default function SettingsPage() {
  const { preferences, setPreferences, setAppearancePreview } = useWorkspace();
  const [saved, setSaved] = useState(false);
  const [draft, setDraft] = useState(preferences);
  const [error, setError] = useState("");
  const [closing, setClosing] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(preferences);
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && currentLocation.pathname !== nextLocation.pathname,
  );
  useLayoutEffect(() => {
    setAppearancePreview({
      palette: draft.palette ?? "forest",
      themeMode: draft.themeMode,
    });
  }, [draft.palette, draft.themeMode, setAppearancePreview]);
  useLayoutEffect(
    () => () => setAppearancePreview(null),
    [setAppearancePreview],
  );
  useEffect(() => {
    const unsubscribe = window.nexspace.closeGuard.onRequest(() => {
      if (dirty) setClosing(true);
    });
    window.nexspace.closeGuard.setActive(dirty);
    return () => {
      unsubscribe();
      window.nexspace.closeGuard.setActive(false);
    };
  }, [dirty]);
  function save() {
    try {
      setPreferences(draft);
      setSaved(true);
      setError("");
      return true;
    } catch {
      setError("Settings could not be saved. Please try again.");
      return false;
    }
  }
  function stay() {
    if (closing) {
      window.nexspace.closeGuard.cancel();
      setClosing(false);
    }
    if (blocker.state === "blocked") blocker.reset();
  }
  function leave(discard: boolean) {
    if (discard) {
      setDraft(preferences);
      setAppearancePreview(null);
    }
    if (closing) {
      if (blocker.state === "blocked") blocker.reset();
      window.nexspace.closeGuard.confirm();
    } else if (blocker.state === "blocked") blocker.proceed();
  }
  return (
    <>
      {(closing || blocker.state === "blocked") && (
        <SettingsLeaveDialog
          error={error}
          onStay={stay}
          onDiscard={() => leave(true)}
          onSave={() => {
            if (save()) leave(false);
          }}
        />
      )}
      <PageHeading
        eyebrow="MAKE IT FEEL LIKE YOU"
        title="Settings"
        description="A few small adjustments for a better workspace."
      />
      <BackupSettings />
      <Box
        as="section"
        display="grid"
        gridTemplateColumns={{
          base: "1fr",
          sm: "1fr",
          md: "145px 1fr",
          lg: "190px minmax(0, 1fr)",
        }}
        gap={{
          base: "15px",
          sm: "15px",
          md: "18px",
          lg: "28px",
        }}
        padding="26px 0"
        paddingTop="0"
        borderBottom="1px solid var(--nexspace-border-muted)"
      >
        <div>
          <Box
            as="h2"
            margin="3px 0 9px"
            fontSize="14px"
            fontWeight="600"
            letterSpacing="-0.3px"
          >
            Appearance
          </Box>
          <Box as="p" fontSize="11px" lineHeight="1.8" color={colors.textMuted}>
            Set the mood for your workspace.
          </Box>
        </div>
        <Box
          background={colors.surface}
          border="1px solid var(--nexspace-border)"
          borderRadius="11px"
          padding="0 22px"
        >
          <PaletteSettings
            value={draft.palette ?? "forest"}
            mode={draft.themeMode}
            onChange={(palette, themeMode) => {
              setDraft({
                ...draft,
                palette,
                themeMode,
              });
              setSaved(false);
            }}
          />
        </Box>
      </Box>
      <Box
        as="section"
        display="grid"
        gridTemplateColumns={{
          base: "1fr",
          sm: "1fr",
          md: "145px 1fr",
          lg: "190px minmax(0, 1fr)",
        }}
        gap={{
          base: "15px",
          sm: "15px",
          md: "18px",
          lg: "28px",
        }}
        padding="26px 0"
        borderBottom="1px solid var(--nexspace-border-muted)"
      >
        <div>
          <Box
            as="h2"
            margin="3px 0 9px"
            fontSize="14px"
            fontWeight="600"
            letterSpacing="-0.3px"
          >
            Projects
          </Box>
          <Box as="p" fontSize="11px" lineHeight="1.8" color={colors.textMuted}>
            Pick up where you left off.
          </Box>
        </div>
        <Box
          background={colors.surface}
          border="1px solid var(--nexspace-border)"
          borderRadius="11px"
          padding="0 22px"
        >
          <SettingSwitch
            title="Progress note reminder"
            description="Ask to write a note when leaving a project or closing Nexspace. Turn off to always skip."
            checked={draft.noteReminder}
            onChange={() => {
              setDraft({
                ...draft,
                noteReminder: !draft.noteReminder,
              });
              setSaved(false);
            }}
          />
        </Box>
      </Box>
      <Box
        as="section"
        display="grid"
        gridTemplateColumns={{
          base: "1fr",
          sm: "1fr",
          md: "145px 1fr",
          lg: "190px minmax(0, 1fr)",
        }}
        gap={{
          base: "15px",
          sm: "15px",
          md: "18px",
          lg: "28px",
        }}
        padding="26px 0"
        borderBottom="1px solid var(--nexspace-border-muted)"
      >
        <div>
          <Box
            as="h2"
            margin="3px 0 9px"
            fontSize="14px"
            fontWeight="600"
            letterSpacing="-0.3px"
          >
            Terminal
          </Box>
          <Box as="p" fontSize="11px" lineHeight="1.8" color={colors.textMuted}>
            Your preferred command line.
          </Box>
        </div>
        <Box
          background={colors.surface}
          border="1px solid var(--nexspace-border)"
          borderRadius="11px"
          padding="0 22px"
        >
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            gap="18px"
            padding="21px 0"
          >
            <div>
              <Box as="h3" margin="0" fontSize="12px" fontWeight="600">
                Default shell
              </Box>
              <Box
                as="p"
                fontSize="10px"
                lineHeight="1.8"
                color={colors.textMuted}
                marginTop="6px"
              >
                Used when opening a new terminal. Existing sessions keep their
                shell.
              </Box>
            </div>
            <NSPDropdown
              aria-label="Default shell"
              size="sm"
              width="160px"
              value={draft.defaultShell}
              onChange={(event) => {
                setDraft({
                  ...draft,
                  defaultShell:
                    event.target.value === "cmd" ? "cmd" : "powershell",
                });
                setSaved(false);
              }}
            >
              <option value="powershell">PowerShell</option>
              <option value="cmd">CMD</option>
            </NSPDropdown>
          </Box>
        </Box>
      </Box>
      <Box
        as="section"
        display="grid"
        gridTemplateColumns={{
          base: "1fr",
          sm: "1fr",
          md: "145px 1fr",
          lg: "190px minmax(0, 1fr)",
        }}
        gap={{
          base: "15px",
          sm: "15px",
          md: "18px",
          lg: "28px",
        }}
        padding="26px 0"
        borderBottom="1px solid var(--nexspace-border-muted)"
      >
        <div>
          <Box
            as="h2"
            margin="3px 0 9px"
            fontSize="14px"
            fontWeight="600"
            letterSpacing="-0.3px"
          >
            About Nexspace
          </Box>
          <Box as="p" fontSize="11px" lineHeight="1.8" color={colors.textMuted}>
            A space to make things happen.
          </Box>
        </div>
        <Box
          background={colors.surface}
          border="1px solid var(--nexspace-border)"
          borderRadius="11px"
          padding="0 22px"
          paddingTop="20px"
          paddingBottom="20px"
          display="flex"
          alignItems="center"
          gap="15px"
        >
          <Box
            display="grid"
            placeItems="center"
            background={colors.accent}
            color={colors.accentContrast}
            borderRadius="9px"
            width="42px"
            height="42px"
            fontSize="25px"
            fontWeight="800"
            fontStyle="italic"
          >
            n
          </Box>
          <div>
            <Box as="h3" margin="0" fontSize="15px" fontWeight="600">
              Nexspace{" "}
              <Box
                as="span"
                fontSize="9px"
                color={colors.textAccent}
                marginLeft="9px"
              >
                v1.0.1
              </Box>
            </Box>
            <Box
              as="p"
              fontSize="10px"
              lineHeight="1.8"
              color={colors.textMuted}
              marginTop="6px"
            >
              Electron {window.nexspace?.versions.electron ?? "preview"} · React
              · Chakra UI
            </Box>
          </div>
        </Box>
      </Box>
      <Box
        display="flex"
        justifyContent="flex-end"
        alignItems="center"
        gap="12px"
        marginTop="23px"
      >
        <Box as="span" role="status" fontSize="10px" color={colors.textAccent}>
          {saved ? "✓ Preferences saved on this device" : ""}
        </Box>
        {error && (
          <Box role="alert" color={colors.error} fontSize="sm">
            {error}
          </Box>
        )}
        <NSPButton onClick={save} disabled={!dirty}>
          Save changes
        </NSPButton>
      </Box>
    </>
  );
}
function SettingSwitch({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="space-between"
      gap="18px"
      padding="21px 0"
    >
      <div>
        <Box as="h3" margin="0" fontSize="12px" fontWeight="600">
          {title}
        </Box>
        <Box
          as="p"
          fontSize="10px"
          lineHeight="1.8"
          color={colors.textMuted}
          marginTop="6px"
        >
          {description}
        </Box>
      </div>
      <NSPSwitch
        aria-label={title}
        checked={checked}
        onCheckedChange={() => onChange()}
      />
    </Box>
  );
}
