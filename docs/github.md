# GitHub connection

My GitHub on Home reads the signed-in user's profile and public repositories.
Source Control remains a separate prototype; this integration does not run Git commands.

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

The application requests `read:user`. This version deliberately lists public repositories only and does not request the broad `repo` scope. Private repositories and local Git integration are future work. No account is required for local Nexspace features.

Tokens stay in the main process. The session is encrypted with Electron safeStorage in the application's userData `github/session.enc` file. The renderer receives profile and repository data, never a token. Expired or revoked sessions require signing in again. Disconnect removes the locally saved session; revoke the OAuth grant in GitHub Settings → Applications if you also want to revoke GitHub-side authorization.

API requests run in the main process. They use pagination, timeouts, and error handling; the UI can retry after offline or rate-limit errors. OAuth requests and access tokens are not stored in the project database or localStorage.

Repositories are displayed 12 per page, using GitHub's Link header for next/last-page navigation. Changing pages replaces the list; search filters the current page. When offline or GitHub is unreachable, the last successfully loaded page remains visible for the current app session, navigation is disabled, and the panel offers retry. An online event refreshes the current page automatically. API data is cached in memory and in userData/github/cache, partitioned by the signed-in credential. A fresh offline launch can restore previously cached data. Disconnect clears this cache. Profile and repository pages stay fresh for five minutes; stale data remains visible while revalidating. Manual Refresh bypasses freshness, and REST requests use ETag when available.

References: [GitHub OAuth device flow](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps#device-flow), [OAuth scopes](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps).

## Contribution graph

My GitHub displays a yearly contribution calendar and totals for commits, issues, pull requests, and reviews. The selected calendar year is fetched through GitHub GraphQL in the main process, using the existing login and `read:user` scope. Calendar and summary queries are separate to limit query size. Available years come from GitHub. Calendars are cached per year on disk and in memory (15 minutes for the current year, 24 hours for past years), with an offline indicator and retry handling; a failed request is never displayed as zero contributions. Contribution dates retain GitHub's calendar date without local timezone shifts. Colors follow the active Nexspace palette.

## Renderer separation

`github.tsx` only provides context. `hooks/useGitHubState.ts` handles session, login, repository pagination and refresh. `hooks/useGitHubContributions.ts` handles contribution fetching and cache freshness. Components contain the presentation and interaction with the calendar. API requests and disk caching remain in main-process services.
