import { useState } from "react";
import { Button, Input } from "@chakra-ui/react";
import { useWorkspace } from "../../../app/workspace";
import PageHeading from "../../../components/ui/PageHeading";
export default function ProfilePage() {
  const { profile, setProfile, projects } = useWorkspace();
  const [draft, setDraft] = useState(profile);
  const [saved, setSaved] = useState(false);
  return (
    <>
      <PageHeading
        eyebrow="THE PERSON BEHIND THE IDEAS"
        title="Your profile"
        description="A little introduction to the things that make you, you."
      />
      <div className="profile-grid">
        <aside className="profile-card">
          <div className="profile-cover">
            <span>✦</span>
          </div>
          <div className="profile-card-body">
            <div className="avatar large">
              {profile.name.slice(0, 1).toUpperCase() || "A"}
            </div>
            <h2>{profile.name}</h2>
            <p>{profile.role}</p>
            <span className="personal-badge">Personal workspace</span>
            <div className="profile-stats">
              <div>
                <strong>{projects.length}</strong>
                <span>Projects</span>
              </div>
              <div>
                <strong>
                  {projects.filter((p) => p.status === "Completed").length}
                </strong>
                <span>Completed</span>
              </div>
            </div>
            <p className="profile-bio">{profile.bio}</p>
          </div>
        </aside>
        <form
          className="profile-form settings-panel"
          onSubmit={(event) => {
            event.preventDefault();
            setProfile({ ...draft, name: draft.name.trim() });
            setSaved(true);
          }}
          onChange={() => setSaved(false)}
        >
          <h2>Personal information</h2>
          <p className="muted">
            Visible in your local workspace. No account required.
          </p>
          <label className="field-label">
            Display name
            <Input
              required
              maxLength={60}
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            />
          </label>
          <label className="field-label">
            What do you do?
            <Input
              maxLength={80}
              value={draft.role}
              onChange={(e) => setDraft({ ...draft, role: e.target.value })}
            />
          </label>
          <label className="field-label">
            Email address
            <Input
              type="email"
              required
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
            />
            <small>For this mock profile only. No emails are sent.</small>
          </label>
          <label className="field-label">
            Bio
            <textarea
              rows={3}
              maxLength={200}
              value={draft.bio}
              onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
            />
          </label>
          <div className="form-actions">
            <span role="status" className="save-status">
              {saved ? "✓ Profile saved" : ""}
            </span>
            <Button type="submit" disabled={!draft.name.trim()}>
              Save profile
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
