# Build installer

Set the release version in `build/config.json`:

```json
{
  "version": "0.1.0"
}
```

Run `npm run dist` on Windows. The configured version is used for the packaged
application, installer metadata, installer filename, and output directory.
The source `package.json` is not rewritten and the version is not auto-incremented.

```text
dist/
└── 0.1.0/
    ├── Nexspace-0.1.0.exe
    ├── build-status.json
    ├── engine/
    └── .wizard/
```

Use the top-level `Nexspace-<version>.exe` to install. The other files are build
artifacts. Change the version in the config before building a new release to
keep each release in its own folder. `npm run build` only compiles the app to
`out/`; `npm run dist` also produces the custom installer.
