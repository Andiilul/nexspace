# GitHub connection

My GitHub displays the signed-in user's profile, contributions, and public repositories. Home shows the profile/contribution overview without the repository list.
Source Control reads the connected local Git repository and provides staging, unstaging, diffs and local commits. GitHub sign-in is optional for these local operations.

## Developer setup (once for Nexspace)

1. Open https://github.com/settings/developers and create an OAuth App.
2. Application name: Nexspace. Homepage: https://github.com/Andiilul/nexspace.
3. Set an authorization callback URL, for example `http://127.0.0.1/`. The device flow does not use this callback.
4. Enable **Device Flow** in the application's settings.
5. Copy `.env.example` to `.env.local` and set `MAIN_VITE_GITHUB_CLIENT_ID` to the public Client ID.
6. Restart `npm run dev`. Rebuild the installer to distribute the configured Client ID.

Do not generate, paste, or bundle a Client Secret. End users do not register an OAuth App or enter a Client ID; they connect their own account whenever they want.

## Sign-in and permissions

Nexspace requests a device code and opens the system browser at `https://github.com/login/device`.
The user enters the displayed code and authorizes the app. Authorization polling respects GitHub's interval, `slow_down`, cancellation, denial, and expiration.

The application requests `read:user`. This version deliberately lists public repositories only and does not request the broad `repo` scope. Private repositories in My GitHub remain future work. No account is required for local Nexspace features.

Tokens stay in the main process. The session is encrypted with Electron safeStorage in the application's userData `github/session.enc` file. The renderer receives profile and repository data, never a token. Expired or revoked sessions require signing in again. Disconnect removes the locally saved session; revoke the OAuth grant in GitHub Settings → Applications if you also want to revoke GitHub-side authorization.

API requests run in the main process. They use pagination, timeouts, and error handling; the UI can retry after offline or rate-limit errors. OAuth requests and access tokens are not stored in the project database or localStorage.

Repositories are displayed 12 per page, using GitHub's Link header for next/last-page navigation. Changing pages replaces the list; search filters the current page. When offline or GitHub is unreachable, the last successfully loaded page remains visible for the current app session, navigation is disabled, and the panel offers retry. An online event refreshes the current page automatically. API data is cached in memory and in userData/github/cache, partitioned by the signed-in credential. A fresh offline launch can restore previously cached data. Disconnect clears this cache. Profile and repository pages stay fresh for five minutes; stale data remains visible while revalidating. Manual Refresh bypasses freshness, and REST requests use ETag when available.

References: [GitHub OAuth device flow](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps#device-flow), [OAuth scopes](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps).

## Contribution graph

My GitHub displays a yearly contribution calendar and totals for commits, issues, pull requests, and reviews. The selected calendar year is fetched through GitHub GraphQL in the main process, using the existing login and `read:user` scope. Calendar and summary queries are separate to limit query size. Available years come from GitHub. Calendars are cached per year on disk and in memory (15 minutes for the current year, 24 hours for past years), with an offline indicator and retry handling; a failed request is never displayed as zero contributions. Contribution dates retain GitHub's calendar date without local timezone shifts. Colors follow the active Nexspace palette.

## Renderer separation

`github.tsx` only provides context. `hooks/useGitHubState.ts` handles session, login, repository pagination and refresh. `hooks/useGitHubContributions.ts` handles contribution fetching and cache freshness. Components contain the presentation and interaction with the calendar. API requests and disk caching remain in main-process services.

## Local Source Control and Connect Repo

Source Control requires Git to be installed and the project directory to point to the repository root. It supports `.git` directories and worktree `.git` files. Missing folders, missing Git, uninitialized repositories, and folders nested inside a different repository have separate fallback states.

The panel reads the actual branch (including detached HEAD and repositories without commits), origin and other remotes, staged/unstaged changes, text diffs, and the ten latest local commits. It refreshes on application focus or with Refresh. Ahead/behind counts reflect the local tracking state from the last fetch; Nexspace does not fetch automatically.

Stage/Unstage changes the local Git index. Unstage preserves working files, including before the first commit. Commit uses the existing Git user identity and creates a real local commit from staged files. Conflicts must be resolved first. Push, pull, clone, branch switching, file discard, and reset are not exposed by this version.

Existing GitHub remotes (HTTPS or SSH) are recognized without signing in. Connect Repo accepts a GitHub URL or a repository from the signed-in account's paginated repository list. My GitHub repository cards also offer Connect to project. The selected project must have a local directory; the dialog offers folder selection if necessary.

Connect Repo adds `origin`, or explicitly replaces it after the user selects the replacement checkbox. The service checks the expected existing origin again before replacement. Initializing Git in an existing folder also requires its own checkbox. Connecting does not clone, fetch, push, or stage files. A manually pasted URL is stored as a remote without checking access to the remote repository.

The existing `Project.github` field stores the canonical browser URL after connection. Actual branch/remote/status data is read from Git rather than duplicated in database fields. There is no new git-remote-source field. Disconnecting the GitHub account does not remove the local Git remote.

Git commands run only in the main process with argument arrays (no shell), bounded output and timeouts. File operations accept only paths currently reported by that repository and use literal pathspecs. Mutations are serialized per repository. External diff/text conversion commands and filesystem-monitor hooks are disabled for reads. Embedded HTTP credentials are removed from displayed remote URLs.

Validation: `npm run test:git` exercises real repositories created in a temporary directory and removed after testing; it never commits or stages the Nexspace source repository.
