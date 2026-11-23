# Nexspace

Rancangan fitur: [Project planning dan lifecycle status](docs/project-planning.md).

Aplikasi desktop dengan Electron, React, TypeScript, dan Chakra UI v3.

## Mulai

Gunakan Node.js 22.12+ atau 24 LTS dan npm.

```sh
npm install
npm run dev
```

## Perintah

- `npm run dev` — jalankan Electron dengan hot reload.
- `npm run typecheck` — periksa TypeScript.
- `npm run build` — periksa tipe dan build ke `out/`.
- `npm start` — buka hasil build di Electron.
- `npm run dist` — build installer Windows ke `dist/`.

## Struktur

- `src/main/` — lifecycle dan jendela Electron.
- `src/preload/` — API terbatas melalui context bridge.
- `src/renderer/src/` — antarmuka React dan Chakra UI.

Renderer memakai context isolation dan sandbox, tanpa akses Node.js langsung.
Mock antarmuka menyediakan empat halaman dengan `HashRouter`:

- `/#/` — Home, ringkasan dan pintasan project.
- `/#/projects` — daftar, pencarian, filter, pembuatan project, dan preview status.
- `/#/settings` — preferensi tampilan compact dan contoh pengaturan notifikasi.
- `/#/profile` — profil lokal yang dapat diedit.

Halaman berada di `src/renderer/src/features/<fitur>/pages/`, layout bersama di
`components/layout/`, dan daftar route di `app/router.tsx`.
Data contoh dan perubahan disimpan dalam localStorage dengan prefix `nexspace.mock.`.
Notifikasi masih berupa preferensi mock. Belum ada akun online, sinkronisasi, atau pengelolaan file project.
Edit kode di `src/`; folder `out/` dibuat ulang setiap build.

## Warna

Semua warna aplikasi didefinisikan di `src/shared/palette.ts`, termasuk background
jendela Electron. Ubah nilai di file ini untuk menyesuaikan palet.

- CSS memakai `var(--nexspace-accent)`, `var(--nexspace-surface)`, dan variabel lainnya.
- Komponen Chakra bisa mengimpor `colors` dari `src/shared/palette.ts`, misalnya `bg={colors.surface}`.
- `src/renderer/src/theme/index.ts` mendaftarkan CSS variables secara global,
  menghubungkannya ke semantic tokens Chakra, dan mengatur warna tombol serta focus ring.

Gunakan nama berdasarkan fungsi seperti `textMuted`, `border`, dan `accent` agar
perubahan palet konsisten di semua halaman.
