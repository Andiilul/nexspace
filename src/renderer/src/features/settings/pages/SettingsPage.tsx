import { NSPDropdown } from "../../../components/ui/NSPDropdown";
import { useState } from "react";
import { Button } from "@chakra-ui/react";
import { useWorkspace } from "../../../app/workspace";
import PageHeading from "../../../components/ui/PageHeading";
import PaletteSettings from "../components/PaletteSettings";
export default function SettingsPage() {
  const { preferences, setPreferences } = useWorkspace();
  const [saved, setSaved] = useState(false);
  const [draft, setDraft] = useState(preferences);
  return (
    <>
      <PageHeading
        eyebrow="MAKE IT FEEL LIKE YOU"
        title="Settings"
        description="A few small adjustments for a better workspace."
      />
      <section className="settings-section">
        <div className="settings-intro">
          <h2>Appearance</h2>
          <p>Set the mood for your workspace.</p>
        </div>
        <div className="settings-panel">
          <PaletteSettings
            value={draft.palette ?? "forest"}
            mode={draft.themeMode}
            onModeChange={(themeMode) => {
              setDraft({ ...draft, themeMode });
              setSaved(false);
            }}
            onChange={(palette) => {
              setDraft({ ...draft, palette });
              setSaved(false);
            }}
          />
        </div>
      </section>
      <section className="settings-section">
        <div className="settings-intro">
          <h2>Projects</h2>
          <p>Pick up where you left off.</p>
        </div>
        <div className="settings-panel">
          <Toggle
            title="Progress note reminder"
            description="Ask to write a note when leaving a project or closing Nexspace. Turn off to always skip."
            checked={draft.noteReminder}
            onChange={() => {
              setDraft({ ...draft, noteReminder: !draft.noteReminder });
              setSaved(false);
            }}
          />
        </div>
      </section>
      <section className="settings-section">
        <div className="settings-intro">
          <h2>Terminal</h2>
          <p>Your preferred command line.</p>
        </div>
        <div className="settings-panel">
          <div className="setting-row">
            <div>
              <h3>Default shell</h3>
              <p>
                Used when opening a new terminal. Existing sessions keep their
                shell.
              </p>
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
          </div>
        </div>
      </section>
      <section className="settings-section">
        <div className="settings-intro">
          <h2>About Nexspace</h2>
          <p>A space to make things happen.</p>
        </div>
        <div className="settings-panel about-panel">
          <div className="brand-mark">n</div>
          <div>
            <h3>
              Nexspace <span className="version">v1.0.0</span>
            </h3>
            <p>
              Electron {window.nexspace?.versions.electron ?? "preview"} · React
              · Chakra UI
            </p>
            <p>Interface mock · stored on this device</p>
          </div>
        </div>
      </section>
      <div className="form-actions">
        <span role="status" className="save-status">
          {saved ? "✓ Preferences saved on this device" : ""}
        </span>
        <Button
          onClick={() => {
            setPreferences(draft);
            setSaved(true);
          }}
        >
          Save changes
        </Button>
      </div>
    </>
  );
}
function Toggle({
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
    <div className="setting-row">
      <div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        className={`toggle ${checked ? "on" : ""}`}
        onClick={onChange}
      >
        <span />
      </button>
    </div>
  );
}
