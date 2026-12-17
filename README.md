<div align="center">

<img src="images/logo/Logo%20Icon%20Only.svg" alt="Nexspace logo" width="240" />

<h1>Nexspace</h1>

<p><em>My project folders were a mess, and I was too lazy to keep track of em.<br />So I built an app. Started out trying to do less work, ended up with one more project.</em></p>

<p>
  <img src="https://img.shields.io/badge/Windows-Desktop-C0ED82?style=flat-square&amp;labelColor=15191F&amp;color=C0ED82" alt="Windows desktop" />
  <img src="https://img.shields.io/badge/Personal-Offline-C0ED82?style=flat-square&amp;labelColor=15191F&amp;color=C0ED82" alt="Personal offline workspace" />
  <img src="https://img.shields.io/badge/Version-1.0.1-C0ED82?style=flat-square&amp;labelColor=15191F&amp;color=C0ED82" alt="Version 1.0.1" />
</p>

<p>Buka bahasa pilihanmu di bawah · Expand your preferred language below</p>

</div>

---

<details open>
<summary><strong>🇮🇩 Bahasa Indonesia</strong></summary>

Ruang kerja desktop personal untuk mengumpulkan project lokal, merencanakan pekerjaan, dan menyimpan konteks agar mudah melanjutkan pekerjaan. Fitur inti berjalan offline tanpa akun wajib atau server database Nexspace.

## Fitur 1.0.1

- **Home & Projects** — ringkasan workspace, membuat project, pencarian, filter status, dan pintasan untuk melanjutkan pekerjaan.
- **Overview & pengaturan project** — ringkasan progress, aktivitas project, serta perubahan nama, deskripsi, dan status.
- **Tasks, milestone & Planning** — task tersimpan, milestone berurutan, filter milestone, tampilan list atau Kanban, serta drag untuk mengatur urutan dan status task.
- **Progress Notes** — tambah dan edit catatan rich text. Pengingat saat meninggalkan project atau menutup aplikasi membantu mencatat langkah berikutnya; bisa dilewati atau dinonaktifkan.
- **Canvas** — satu canvas per project, Note Box, Task Box, arrow, drag/resize, warna objek yang dapat diedit, dan fullscreen canvas. Pan/zoom serta background disimpan otomatis; perubahan elemen disimpan melalui **Save canvas**.
- **Export canvas** — PNG/JPG untuk seluruh canvas, dengan atau tanpa background. PNG mendukung transparansi; JPG tanpa background memakai putih.
- **Directory** — hubungkan root folder tanpa menyalin source code, jelajahi folder dalam list/grid, cari dalam folder saat ini, dan buka melalui VS Code atau Windows Explorer.
- **Terminal** — panel mengambang dengan tinggi yang bisa diubah, tab CMD/PowerShell, pilihan default shell, minimize, dan close.
- **Source Control** — branch dan remote lokal, perubahan file, diff teks, riwayat commit, stage/unstage, serta commit lokal.
- **My GitHub** — login opsional, profil, grafik kontribusi tahunan, dan repository publik dengan pagination serta cache/fallback offline. Repo yang terhubung menampilkan nama dan tombol **Open project**.
- **Appearance** — sepuluh tema dengan live preview: Forest, Sapphire, Amethyst, Rose, Noir, Sage, Moonstone, Opal, Blossom, dan Porcelain. Perubahan Settings yang belum disimpan memunculkan konfirmasi saat keluar.
- **Backup & Restore** — ekspor workspace ke `.nexspace-backup`, preview sebelum restore, migrasi schema lama yang didukung, dan backup pengaman otomatis sebelum penggantian data.
- **Kontrol desktop** — sidebar project yang dapat dikecilkan, tooltip konsisten, zoom aplikasi, fullscreen F11, dan navigasi keyboard dengan indikator fokus.

## Mulai menggunakan

1. Buka **Projects → New project**, isi nama dan deskripsi, lalu simpan dan buka project.
2. Buka **Directory** dan pilih root folder project lokal. Folder yang sudah ada tetap berada di lokasi asalnya.
3. Buat milestone dan task. Gunakan **Tasks** untuk melihat seluruh pekerjaan, atau **Planning → Roadmap** untuk berganti antara list dan Kanban.
4. Gunakan **Canvas** untuk ide dan hubungan antarelemen, lalu **Save canvas** setelah mengubah isinya.
5. Kerjakan project melalui terminal, VS Code, atau Source Control. Hubungkan GitHub jika ingin melihat profil, kontribusi, dan repo publik.
6. Tulis **Progress Notes** untuk menyimpan posisi terakhir dan rencana berikutnya.
7. Buka **Settings → Data & Backup** untuk menyimpan salinan workspace.

Task menggunakan status `backlog`, `todo`, `doing`, dan `done`. Progress dihitung dari task aktif (`todo`/`doing`/`done`); backlog tidak ikut dihitung. Milestone bersifat opsional bagi task.

## Data dan koneksi

Metadata project, milestone, task, notes, dan canvas disimpan di SQLite lokal. Profil dan preferensi saat ini masih memakai localStorage. Nexspace menyimpan **path folder project**, bukan memindahkan atau mengunggah source code ke layanan Nexspace.

Git lokal tidak membutuhkan login GitHub. **Connect Repo** mengatur remote folder lokal; aksi ini tidak melakukan clone atau mengunduh isi repo. GitHub membutuhkan internet dan hanya menampilkan repo publik pada versi ini. Token login disimpan terenkripsi pada perangkat dan tidak dimasukkan ke backup. Perintah terminal pengguna juga dapat mengakses jaringan.

Backup mencakup database, profil, dan preferensi tersimpan. **Folder kode project dan file eksternal tidak ikut disalin.** Restore mengganti workspace, bukan menggabungkannya; jika path folder berubah, hubungkan ulang melalui Directory. Backup belum dienkripsi dan belum terjadwal otomatis.

Warna kotak kalender kontribusi saat ini menampilkan pola dekoratif **NEED JOB**. Tanggal, total, dan jumlah kontribusi tetap memakai data asli GitHub; pola dikontrol melalui variabel kode, tanpa tombol pengaturan untuk pengguna.

## Batas fitur

- Belum ada clone, fetch, push, pull, atau pengelolaan branch melalui UI. Commit dari Nexspace masih lokal.
- Canvas belum memiliki undo/redo, duplikasi objek, editor label arrow, atau konversi Note Box menjadi task. Note Box masih memakai editor teks sederhana; Progress Notes memakai rich text.
- Tombol integrasi Figma dan Notion masih **Coming soon**.
- Belum ada teamwork, cloud sync, atau daftar repo privat di My GitHub.

## Menjalankan dari source dan membuat installer

Gunakan Windows, Node.js yang sesuai dengan `engines` di `package.json`, dan npm. Git diperlukan untuk Source Control; membuka VS Code memerlukan instalasi VS Code beserta command-nya.

```bash
npm install
npm run dev
```

Versi installer diatur manual dalam `build/config.json`:

```json
{
	"version": "1.0.1"
}
```

```bash
npm run build  # kompilasi aplikasi ke out/, tanpa installer
npm run dist   # build aplikasi dan installer Windows x64
```

Hasil installer: `dist/1.0.1/Nexspace-1.0.1.exe`. Versi tidak naik otomatis; ubah config untuk rilis berikutnya. Lihat [panduan build](docs/build.md) untuk detail packaging.

Dev dan aplikasi terpasang belum dipisahkan secara eksplisit pada lokasi data dan dapat memakai database yang sama di Windows. Simpan backup sebelum memakai data harian untuk percobaan development atau seeder.

## Dokumentasi

- [Database lokal dan relasi](docs/database.md)
- [Service dan API CRUD](docs/crud.md)
- [GitHub, Source Control, dan Connect Repo](docs/github.md)
- [Backup dan restore](docs/backup.md)
- [Build installer](docs/build.md)

Dokumen rancangan produk/planning lama berisi usulan yang belum semuanya diterapkan; jangan menganggapnya sebagai daftar fitur rilis.

<details>
<summary><strong>Catatan versi · 1.0.1</strong></summary>

### 1.0.1

- Mengganti nama tema Lapis menjadi **Sapphire** dan menyesuaikan warna palette.
- Memperbarui referensi versi serta lokasi hasil installer di README.

### 1.0.0 · Rilis pertama

Rilis pertama menyatukan project lokal, planning yang tersimpan, Progress Notes, Canvas dengan export gambar, Directory dan terminal, Git lokal, My GitHub opsional, sepuluh tema, serta backup dan restore workspace.

</details>

</details>

<details>
<summary><strong>🇬🇧 English</strong></summary>

A personal desktop workspace for bringing local projects, plans, and context together, so it is easier to pick up where you left off. Core features work offline without a required account or a Nexspace database server.

## Features in 1.0.1

- **Home & Projects** — workspace summaries, project creation, search, status filters, and shortcuts to resume work.
- **Overview & project settings** — progress summaries, project activity, and editing the project name, description, and status.
- **Tasks, milestones & Planning** — persistent tasks, ordered milestones, milestone filters, list or Kanban views, and drag to update task order and status.
- **Progress Notes** — create and edit rich text notes. An optional reminder when leaving a project or closing the app helps record your next steps; it can be skipped or disabled.
- **Canvas** — one canvas per project, Note Boxes, Task Boxes, arrows, drag/resize, editable object colors, and canvas fullscreen. Pan/zoom and background changes autosave; element changes use **Save canvas**.
- **Canvas export** — export the whole canvas as PNG/JPG with or without a background. PNG supports transparency; JPG without a background uses white.
- **Directory** — connect a root folder without copying source files, browse in list/grid views, search the current folder, and open VS Code or Windows Explorer.
- **Terminal** — a floating, resizable panel with CMD/PowerShell tabs, a default shell setting, minimize, and close.
- **Source Control** — local branch/remotes, file changes, text diffs, commit history, staging/unstaging, and local commits.
- **My GitHub** — optional sign-in, profile, yearly contribution graph, and public repositories with pagination, caching, and an offline fallback. Linked repositories show the project name and **Open project** action.
- **Appearance** — ten themes with live preview: Forest, Sapphire, Amethyst, Rose, Noir, Sage, Moonstone, Opal, Blossom, and Porcelain. Leaving Settings with unsaved changes prompts for confirmation.
- **Backup & Restore** — export a `.nexspace-backup` workspace file, review it before restoring, migrate supported older schemas, and create an automatic safety backup before replacing data.
- **Desktop controls** — a collapsible project sidebar, consistent tooltips, app zoom, F11 fullscreen, and keyboard navigation with visible focus indicators.

## Getting started

1. Open **Projects → New project**, enter a name and description, save, and open the project.
2. Open **Directory** and choose your local project root. Existing folders stay in their original locations.
3. Create milestones and tasks. Use **Tasks** to manage all work, or **Planning → Roadmap** to switch between list and Kanban views.
4. Use **Canvas** to connect ideas, then **Save canvas** after editing its contents.
5. Work through the terminal, VS Code, or Source Control. Connect GitHub to view your profile, contributions, and public repositories.
6. Write **Progress Notes** to record your current progress and next steps.
7. Open **Settings → Data & Backup** to save a workspace copy.

Task statuses are `backlog`, `todo`, `doing`, and `done`. Progress counts active tasks (`todo`/`doing`/`done`); backlog tasks are excluded. A task does not require a milestone.

## Data and connectivity

Project metadata, milestones, tasks, notes, and canvas data are stored in local SQLite. Profiles and preferences currently use localStorage. Nexspace stores **project folder paths**; it does not move or upload your source code to a Nexspace service.

Local Git does not require GitHub sign-in. **Connect Repo** configures a local folder's remote; it does not clone or download the repository. GitHub requires internet access and lists public repositories only in this version. Sign-in tokens are encrypted on the device and excluded from backups. Commands you run in the terminal may also access the network.

Backups include the database, saved profile, and preferences. **Project source folders and external files are not copied.** Restore replaces the workspace rather than merging it; reconnect folders in Directory if their paths change. Backups are not encrypted, and scheduled backups are not available yet.

Contribution calendar colors currently display decorative **NEED JOB** lettering. Dates, totals, and contribution counts still use real GitHub data; the pattern is controlled by a code variable, without a user-facing toggle.

## Current limitations

- No clone, fetch, push, pull, or branch management through the UI. Commits made in Nexspace remain local.
- Canvas does not yet support undo/redo, object duplication, arrow label editing, or converting Note Boxes into tasks. Note Boxes use a simple text editor; Progress Notes use rich text.
- Figma and Notion toolbar integrations are **Coming soon**.
- No teamwork, cloud sync, or private repository listing in My GitHub.

## Run from source and build an installer

Use Windows, a Node.js version matching `engines` in `package.json`, and npm. Source Control requires Git; opening VS Code requires VS Code and its command to be installed.

```bash
npm install
npm run dev
```

Set the installer version manually in `build/config.json`:

```json
{
	"version": "1.0.1"
}
```

```bash
npm run build  # compile the app to out/, without an installer
npm run dist   # build the app and Windows x64 installer
```

Installer output: `dist/1.0.1/Nexspace-1.0.1.exe`. Versions do not increment automatically; update the config for your next release. See the [build guide](docs/build.md) for packaging details.

Development and installed builds do not yet explicitly separate their data locations and may share the same database on Windows. Back up your daily workspace before using it for development experiments or seeding.

## Documentation

- [Local database and relationships](docs/database.md)
- [CRUD services and API](docs/crud.md)
- [GitHub, Source Control, and Connect Repo](docs/github.md)
- [Backup and restore](docs/backup.md)
- [Installer build](docs/build.md)

Older product/planning documents include proposals that have not all been implemented; they are not a release feature list.

<details>
<summary><strong>Release notes · 1.0.1</strong></summary>

### 1.0.1

- Renamed the Lapis theme to **Sapphire** and adjusted its palette colors.
- Updated version references and installer output paths in the README.

### 1.0.0 · First release

The first release brings together local projects, persistent planning, Progress Notes, Canvas with image export, Directory and terminals, local Git, optional My GitHub, ten themes, and workspace backup and restore.

</details>

</details>
