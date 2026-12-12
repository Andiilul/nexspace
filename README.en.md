<div align="center">

<img src="images/logo/Logo%20Icon%20Only.svg" alt="Nexspace logo" width="240" />

<h1>Nexspace</h1>

<p><em>My project folders were a mess, and I was too lazy to keep hunting them down.<br />So I built an app. Started out trying to do less work, ended up with one more project.</em></p>


<p>
  <img src="https://img.shields.io/badge/Windows-Desktop-C0ED82?style=flat-square&amp;labelColor=15191F&amp;color=C0ED82" alt="Windows desktop" />
  <img src="https://img.shields.io/badge/Personal-Offline-C0ED82?style=flat-square&amp;labelColor=15191F&amp;color=C0ED82" alt="Personal offline workspace" />
  <img src="https://img.shields.io/badge/Status-In%20development-C0ED82?style=flat-square&amp;labelColor=15191F&amp;color=C0ED82" alt="In development" />
</p>

<p><a href="README.md">Bahasa Indonesia</a> · <strong>English</strong></p>

</div>

---

A personal desktop workspace for bringing local projects, plans, and progress together. Designed for offline use without a required account or Nexspace storage service.

## Available now

- **Home** — project summaries and shortcuts to resume your work.
- **Projects** — create, search, filter, and open projects.
- **Project navigation** — Overview, Planning, and Directory in a project sidebar.
- **Roadmap & Kanban** — interactive examples for exploring milestones, updating task status, and following progress.
- **Settings** — Forest, Midnight, Lavender, Rose, and Light palettes, a preview of their main colors, and a compact layout option.
- **Profile** — your name and profile information, stored on your device.
- **Window controls** — minimize, maximize, close, and fullscreen using a button or F11.
- **Keyboard navigation** — Tab and Shift+Tab with visible focus indicators.

## Getting started

1. Open **Projects** and select **New project**.
2. Enter a project name and description, then save.
3. Click a project card and select **Open Project**.
4. Open **Planning → Roadmap** or **Kanban** in the project sidebar.
5. Select a milestone, check off tasks, or change their status to explore the planning example.
6. Select **Semua project** (All projects) to return to the project list.

Milestones show the goals you want to reach. Kanban shows the work status of the same tasks.

## Current limitations

Nexspace is under development. Project data, profiles, and preferences are stored locally on your device.

Roadmap and Kanban use **example tasks**. Changes are temporary, reset when you leave Planning, and do not affect actual project progress. Overview, Directory, and Canvas are empty sections for now. Folder access, terminals, and Git integration are not available yet.

## Planned features

- **Directory** — connect a root folder without copying files, browse folders, and open projects in VS Code.
- **Per-project terminals** — run commands from the appropriate project folder.
- **Planning** — saved tasks, a backlog, notes, and a Canvas connecting ideas with work.
- **Progress and review** — follow your work and confirm completion after reviewing the results.
- **Backup and recovery** — export and restore project management data.
- **Local Git** — view branches, file changes, and repository history without signing in to GitHub.
- **Optional GitHub integration** — view repository information and monthly or yearly contribution activity.

These features are planned. Teamwork may be considered later, after the personal offline experience matures.

## Data and connectivity

No Nexspace backend database or automatic uploads of project files, plans, or telemetry are planned. Source code will remain in its original folders; Directory will store references to those locations.

Future GitHub integration will require connectivity and requests to GitHub. Terminal commands run by the user may also access the internet. Core features are intended to work offline.

## Documentation

See the [product development plan](docs/product-development.md) and [planning and project status rules](docs/project-planning.md). Development documents are currently available in Indonesian.

---

<details>
<summary><strong>Changelog · Under development</strong></summary>

### November 30, 2026

- Added a project sidebar with Overview, Planning, and Directory.
- Moved the Roadmap and Kanban examples into Planning navigation.
- Added the Midnight palette selector and a preview of six main colors in Settings.
- Added the application logo and window icon.
- Added window controls and F11 fullscreen support.
- Kept the title bar visible while scrolling and automatically hidden in fullscreen; move the pointer to the top edge to reveal it.
- Prevented interface text selection and link/image dragging while preserving text input and keyboard navigation.

### November 29, 2026

- Added an example Roadmap with milestones and a Kanban view.
- Checkboxes and status selectors update example task progress across both views.
- Added milestone filtering, tasks without milestones, and a reset button.
- Fixed page shifts when the scrollbar appears or disappears.
- Adjusted scrollbar size and colors to match the application.

### November 23, 2026

- Added Home, Projects, Settings, and Profile pages.
- Added project search and creation, profile editing, and local preferences.
- Applied consistent colors across the application.

</details>
