<div align="center">

<img src="images/logo/Logo%20Icon%20Only.svg" alt="Nexspace logo" width="240" />

<h1>Nexspace</h1>

<p><em>My project folders were a mess, and I was too lazy to keep track of em.<br />So I built an app. Started out trying to do less work, ended up with one more project.</em></p>


<p>
  <img src="https://img.shields.io/badge/Windows-Desktop-C0ED82?style=flat-square&amp;labelColor=15191F&amp;color=C0ED82" alt="Windows desktop" />
  <img src="https://img.shields.io/badge/Personal-Offline-C0ED82?style=flat-square&amp;labelColor=15191F&amp;color=C0ED82" alt="Personal offline workspace" />
  <img src="https://img.shields.io/badge/Status-In%20development-C0ED82?style=flat-square&amp;labelColor=15191F&amp;color=C0ED82" alt="In development" />
</p>

<p>Buka bahasa pilihanmu di bawah · Expand your preferred language below</p>

</div>

---

<details open>
<summary><strong>🇮🇩 Bahasa Indonesia</strong></summary>

Ruang kerja desktop personal untuk mengumpulkan project lokal, merencanakan pekerjaan, dan mengikuti perkembangannya dalam satu tempat. Dirancang untuk penggunaan offline tanpa akun wajib atau layanan penyimpanan Nexspace.

## Fitur saat ini

- **Home** — ringkasan project dan pintasan untuk melanjutkan pekerjaan.
- **Projects** — membuat, mencari, memfilter, dan membuka project.
- **Navigasi project** — Overview, Planning, dan Directory dalam sidebar khusus project.
- **Roadmap & Kanban** — contoh interaktif untuk melihat milestone, mengubah status task, dan mengikuti progress.
- **Settings** — pilihan palette Midnight, preview warna utama, dan tampilan ringkas.
- **Profile** — nama dan informasi profil yang disimpan di perangkat.
- **Kontrol jendela** — minimize, maximize, close, dan fullscreen melalui tombol atau F11.
- **Navigasi keyboard** — Tab dan Shift+Tab dengan indikator fokus.

## Mulai menggunakan

1. Buka **Projects**, lalu pilih **New project**.
2. Isi nama dan deskripsi project, lalu simpan.
3. Klik kartu project, lalu pilih **Open Project**.
4. Buka **Planning → Roadmap** atau **Kanban** di sidebar project.
5. Pilih milestone, centang task, atau ubah status untuk mencoba contoh planning.
6. Pilih **Semua project** untuk kembali ke daftar project.

Milestone menunjukkan target yang ingin dicapai. Kanban menunjukkan status pengerjaan task yang sama.

## Batas fitur saat ini

Nexspace masih dalam pengembangan. Data project, profil, dan preferensi disimpan secara lokal di perangkat.

Roadmap dan Kanban menggunakan **task contoh**. Perubahannya sementara, direset saat keluar dari Planning, dan tidak mengubah progress project asli. Overview, Directory, dan Canvas belum memiliki isi. Akses folder, terminal, dan integrasi Git belum tersedia.

## Rencana berikutnya

- **Directory** — hubungkan root folder tanpa menyalin file, jelajahi folder, dan buka project di VS Code.
- **Terminal per project** — jalankan perintah dari folder project yang sesuai.
- **Planning** — task tersimpan, backlog, catatan, dan Canvas yang menghubungkan ide dengan pekerjaan.
- **Progress dan review** — ikuti perkembangan dan konfirmasi penyelesaian setelah hasil diperiksa.
- **Backup dan pemulihan** — ekspor serta pulihkan data pengelolaan project.
- **Git lokal** — lihat branch, perubahan file, dan riwayat repository tanpa login GitHub.
- **GitHub opsional** — lihat informasi repository dan aktivitas kontribusi bulanan atau tahunan.

Fitur di atas masih berupa rencana. Teamwork dapat dipertimbangkan nanti, setelah pengalaman personal offline matang.

## Data dan koneksi

Tidak ada backend database Nexspace atau pengiriman otomatis file project, planning, maupun telemetry yang direncanakan. Source code akan tetap di folder asal; Directory nantinya menyimpan referensi lokasi folder.

Integrasi GitHub nantinya memerlukan koneksi dan request ke GitHub. Perintah terminal pengguna juga dapat menggunakan internet. Fitur inti tetap ditujukan untuk penggunaan offline.

## Dokumentasi

Baca [arah pengembangan produk](docs/product-development.md) dan [aturan planning serta status project](docs/project-planning.md). Dokumen pengembangan tersedia dalam Bahasa Indonesia.

---

<details>
<summary><strong>Changelog · Dalam pengembangan</strong></summary>

### 30 November 2026

- Menambahkan sidebar project dengan Overview, Planning, dan Directory.
- Memindahkan contoh Roadmap dan Kanban ke navigasi Planning.
- Menambahkan pilihan palette Midnight dan preview enam warna utama di Settings.
- Menambahkan logo aplikasi dan ikon jendela.
- Menambahkan kontrol jendela dan fullscreen dengan F11.
- Title bar tetap terlihat saat halaman digulir dan tersembunyi otomatis dalam fullscreen; arahkan pointer ke tepi atas untuk menampilkannya.
- Mencegah seleksi teks antarmuka serta link dan gambar terseret; input teks dan navigasi keyboard tetap tersedia.

### 29 November 2026

- Menambahkan contoh Roadmap dengan milestone dan tampilan Kanban.
- Checklist dan pilihan status memperbarui progress task contoh pada kedua tampilan.
- Menambahkan filter milestone, task tanpa milestone, dan tombol reset contoh.
- Memperbaiki pergeseran halaman saat scrollbar muncul atau hilang.
- Menyesuaikan ukuran dan warna scrollbar dengan tampilan aplikasi.

### 23 November 2026

- Menambahkan halaman Home, Projects, Settings, dan Profile.
- Menambahkan pencarian dan pembuatan project, pengaturan profil, serta preferensi lokal.
- Menampilkan warna yang konsisten di seluruh aplikasi.

</details>

</details>

<details>
<summary><strong>🇬🇧 English</strong></summary>

A personal desktop workspace for bringing local projects, plans, and progress together. Designed for offline use without a required account or Nexspace storage service.

## Available now

- **Home** — project summaries and shortcuts to resume your work.
- **Projects** — create, search, filter, and open projects.
- **Project navigation** — Overview, Planning, and Directory in a project sidebar.
- **Roadmap & Kanban** — interactive examples for exploring milestones, updating task status, and following progress.
- **Settings** — the Midnight palette, a preview of its main colors, and a compact layout option.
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

</details>
