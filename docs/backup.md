# Workspace backup and restore

Use **Settings → Data & Backup** to export or restore a `.nexspace-backup` file.
The file is a ZIP archive containing:

```text
manifest.json       # format version, database version, app version, timestamp, database checksum
workspace.sqlite    # consistent SQLite snapshot, including committed WAL data
workspace.json      # saved local profile and preferences
```

Projects, milestones, tasks, progress notes, canvas objects/viewports/backgrounds,
and archived canvas data are included. Only saved data is exported. The current
profile/preferences still live in browser storage, so only their two explicit keys
are included; unrelated browser storage is never copied.

Project source folders, external files, GitHub tokens/cache and terminal sessions
are excluded. Local directory paths remain references. Use Directory's folder
picker to reconnect a missing path on another device. There are currently no
managed avatar/image files to bundle; external image paths are references too.
Backups are not encrypted. Store them somewhere appropriate for their contents.

## Compatibility and restore

The app validates ZIP contents, unpacked size, manifest/checksum, SQLite integrity,
foreign keys, and schema compatibility. A backup from an older supported database
schema is migrated in a temporary database and tested against the current trusted
schema. A newer database or unknown backup format is rejected with an update prompt.
The app version is informational; compatibility depends on format/schema versions.
Archives are limited to 128 MiB compressed and unpacked.

After previewing the file's date, app version and entity counts, the user confirms
replacement. Nexspace creates a safety backup at
`<userData>/backups/before-restore-<timestamp>-<id>.nexspace-backup` before replacing
anything. If this fails, restore stops. Data is then copied into the current trusted
schema in one SQLite transaction. A failure rolls back the changes. Source triggers
and arbitrary archive paths are not installed. Restores replace data rather than
merging it. Original backup files are never modified.

After success, terminal sessions close and the dialog shows the safety backup path.
**Reload Nexspace** applies the restored profile/preferences and reloads the UI.
The current device's GitHub login is untouched; logging in is necessary on a new
device. To undo a restore, select the automatic safety backup through the same UI.

This implementation provides manual exports and a safety backup before restore;
it does not schedule periodic backups or remove older safety copies automatically.

## Code and checks

- `src/main/services/backup.service.ts`: archive, snapshot, validation, migration and atomic data replacement.
- `src/main/ipc/backup.ipc.ts`: native file pickers, preview ownership, operation serialization and safety backups.
- `src/renderer/src/features/settings/components/BackupSettings.tsx`: Settings controls and restore confirmation.
- `src/shared/types/backup.ts`: typed preload API and archive metadata.

Run `npm run test:backup`, `npm run test:migrations` and `npm run build`.
