# Nexspace — Dokumen Pengembangan Produk

Tanggal pembaruan: 1 Desember 2026
Status: Draft v0.1 untuk dasar pengembangan  
Platform awal yang diusulkan: Windows desktop  
Pengguna awal: individu yang mengelola project pribadi atau pekerjaan freelance

Dokumen ini menggabungkan keputusan diskusi produk dengan usulan scope MVP.
Bagian yang disebut **usulan** belum menjadi keputusan final. Daftar fitur di sini
adalah rancangan produk, bukan pernyataan bahwa semuanya sudah diimplementasikan.

## 1. Ringkasan produk

Nexspace adalah workspace desktop untuk membawa sebuah project dari ide,
perencanaan, pelaksanaan, hingga pemeriksaan hasil. Pengguna dapat menulis
catatan, memetakan ide di Canvas, mengubah ide menjadi task, memantau progress,
dan menyetujui penyelesaian project secara sadar.

Nexspace ditujukan untuk penggunaan personal secara offline pada satu perangkat.
Tujuan utamanya adalah mengumpulkan project lokal yang tersebar di berbagai
folder dalam satu lingkungan kerja, lalu menghubungkan planning dengan file,
Git lokal, dan terminal. Penggunaan inti tidak memerlukan akun atau internet.

Tidak ada backend server atau database jarak jauh milik Nexspace. Metadata dan
planning disimpan di perangkat pengguna; source code tetap di folder asal.
Integrasi GitHub bersifat opsional untuk melihat informasi repository dan aktivitas
kontribusi menurut bulan/tahun. Teamwork merupakan kemungkinan jangka panjang,
bukan scope implementasi sekarang.

Nilai utama: **ide, pekerjaan, dan keputusan selesai berada dalam konteks project
yang sama**. Project dengan checklist 100% tetap perlu review sebelum Finished.

## 2. Masalah yang ingin diselesaikan

1. Catatan, diagram, dan todo tersebar sehingga konteks project sulit diikuti.
2. Ide baru bercampur dengan pekerjaan yang sudah disepakati, membuat scope dan progress tidak jelas.
3. Task harus dicatat ulang di beberapa tempat dan statusnya bisa berbeda.
4. Semua checklist selesai belum tentu berarti hasil project sudah diperiksa.
5. Developer perlu berpindah antara perencanaan, repository, dan terminal.

Pengumpulan folder project lokal dan akses melalui Directory menjadi bagian inti
arah produk. Implementasi file explorer, terminal, dan planning dilakukan bertahap.

## 3. Target pengguna dan kebutuhan

| Pengguna           | Situasi                          | Kebutuhan utama                                                     |
| ------------------ | -------------------------------- | ------------------------------------------------------------------- |
| Developer individu | Membangun side project           | Scope jelas, task terhubung dengan rencana, review sebelum release. |
| Freelancer         | Mengelola deliverable project    | Catatan kebutuhan, milestone, progress, dan pemeriksaan hasil.      |
| Pembelajar / maker | Mengubah ide menjadi hasil nyata | Menulis bebas, memecah ide menjadi pekerjaan, melihat perkembangan. |

Pengguna MVP bekerja sendiri pada satu perangkat. Dalam MVP, pengguna sendiri
yang memberi persetujuan; belum ada reviewer dengan akun atau hak akses terpisah.

## 4. Tujuan dan batas produk

### Tujuan MVP

- Pengguna dapat menyelesaikan satu siklus: buat project → rencanakan → kerjakan → review → Finished.
- Catatan dan task dapat dihubungkan secara visual tanpa menduplikasi task.
- Progress transparan dan otomatis mengikuti pekerjaan dalam scope.
- Data tersedia setelah aplikasi ditutup dan dibuka kembali, tanpa akun online.
- Pengguna dapat menghubungkan root folder project lokal tanpa menyalin source code.
- Fitur inti tetap berjalan tanpa GitHub, internet, atau layanan Nexspace.

### Di luar MVP

- Kolaborasi realtime, komentar tim, assignment, dan approval multiuser.
- Sinkronisasi cloud dan akses lintas perangkat; belum ada rencana implementasi saat ini.
- Editor desain seperti Figma, drawing tools lengkap, dan pengolah dokumen selengkap Notion.
- AI assistant, plugin marketplace, dan otomasi kompleks.
- Git write operations, login GitHub, dan terminal bawaan; masuk roadmap lanjutan.

## 5. Kondisi implementasi saat ini

Ditinjau dari source repository saat dokumen ini dibuat:

| Area                      | Kondisi                                                                                                                                                                                                                                           |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Desktop foundation        | Electron, React, TypeScript, electron-vite, dan Chakra UI tersedia.                                                                                                                                                                               |
| Navigasi                  | Mock Home, Projects, Settings, dan Profile melalui HashRouter.                                                                                                                                                                                    |
| Project detail            | Sidebar kontekstual, Overview dengan statistik SQLite, Planning, Progress Notes, dan Directory. Canvas menampilkan jumlah data tersimpan; Directory masih kerangka.                                                                               |
| Project                   | Daftar, pencarian/filter, pembuatan project, dan preview status sederhana.                                                                                                                                                                        |
| Penyimpanan               | Project dan data turunan membaca SQLite melalui service/IPC/preload. Pembuatan dan perubahan status project/task tersimpan. Profile dan preferensi masih localStorage; data project lama belum dimigrasikan. Lihat [database lokal](database.md). |
| Tema                      | Warna aplikasi terpusat di `src/shared/palette.ts`.                                                                                                                                                                                               |
| Lifecycle                 | Mock masih memakai Planning, In progress, dan Completed. Belum memakai aturan lifecycle baru.                                                                                                                                                     |
| Planning / Tasks / Canvas | Roadmap/Kanban membaca milestone dan task SQLite; status task tersimpan. Progress Notes membaca catatan per project. Canvas editor belum tersedia.                                                                                                |
| Integrasi sistem          | Preload mengekspos informasi runtime, kontrol window, dan status fullscreen. Belum ada layanan Directory, Git, terminal, atau persistence project melalui IPC.                                                                                    |

## 6. Struktur pengalaman pengguna

```text
Nexspace
├── Home
│   └── Project terakhir, ringkasan progress, dan pintasan
├── Projects
│   └── Project detail
│       ├── Overview
│       │   └── Tujuan, ringkasan progress, dan aksi status/review
│       ├── Planning
│       │   ├── Roadmap
│       │   ├── Kanban
│       │   └── Canvas
│       └── Directory
│           ├── Root folder dan daftar file/folder
│           ├── Buka di VS Code / Explorer
│           ├── Terminal per project [rencana]
│           └── Status Git lokal [rencana]
├── Settings
└── Profile lokal
```

Overview project adalah ringkasan; Docs adalah tempat penjelasan yang lebih panjang.
Backlog dan pekerjaan dalam scope dapat dibedakan di Tasks, bukan dibuat sebagai
dua database task terpisah.

Di dalam project, sidebar utama berubah menjadi navigasi project dengan tombol
Kembali ke semua project. Roadmap, Kanban, dan Canvas adalah submenu Planning,
bukan tab berlapis. Setiap bagian mempunyai route sendiri; tampilan Planning
saat ini dipilih melalui parameter `view`. Docs dan List tetap usulan lanjutan.

### Directory dan folder lokal

- Simpan `directoryPath` root folder pada metadata project, bukan salinan file.
- Import existing: pilih folder, isi/konfirmasi nama, lalu hubungkan ke project.
- Create new: pilih lokasi kerja, buat project melalui terminal, lalu hubungkan folder hasilnya.
- Baca isi folder saat dibuka; folder besar seperti `node_modules`, `.git`, dan hasil build dapat disembunyikan dari tampilan.
- Folder dipindah atau tidak tersedia: tampilkan status dan aksi pilih ulang lokasi tanpa menghapus planning.
- File explorer berbentuk tree/list; grid opsional jika dibutuhkan nanti.
- Terminal menggunakan root folder sebagai working directory dan tetap terikat pada project asal ketika navigasi berubah.
- Buka di VS Code adalah aksi lokal; sediakan pesan jika editor/perintah `code` tidak tersedia.
- Isi folder bukan bagian otomatis dari backup metadata Nexspace. Backup planning tidak berarti backup source code.

## 7. Scope MVP yang diusulkan

### 7.1 Project dan overview

- Buat project dengan nama dan deskripsi; nama wajib, deskripsi opsional.
- Buka dan edit project; tampilkan status, progress, serta jumlah task.
- Arsipkan project tanpa menghapus isinya. Penghapusan permanen bukan prioritas MVP.
- Home memberi pintasan ke project yang baru dibuka dan project menunggu review.

### 7.2 Docs sederhana

- Dokumen per project dengan judul dan editor blok dasar: paragraf, heading, list, dan checklist catatan.
- Dapat dipakai untuk kebutuhan, scope, referensi, dan keputusan.
- Checklist catatan tidak dihitung sebagai progress project.
- Usulan batas MVP: dokumen satu tingkat; subhalaman dan editor kompleks menyusul.

### 7.3 Tasks dan Backlog

- Buat, edit, dan hapus task dengan judul, deskripsi, prioritas, serta milestone opsional.
- Status task: Todo, Doing, Done.
- Status task: Backlog → Todo → Doing → Done. Tidak ada field scope terpisah.
- List dan Board/Kanban membaca data task yang sama; board memiliki kolom Todo → Doing → Done.
- Checkbox dicentang berarti Done; pembatalan centang mengembalikan task ke Todo.
- Pengguna dapat memindahkan task antarstatus. Backlog belum dihitung dalam progress.
- Deadline opsional dapat menyusul jika menghambat penyelesaian MVP.

### 7.4 Roadmap sederhana

- Buat dan urutkan milestone, misalnya Setup → MVP → Testing → Release.
- Kaitkan task dengan milestone.
- Penyelesaian milestone diturunkan dari task aktif (Todo/Doing/Done) yang terkait, bukan checklist duplikat.
- Milestone tanpa task tidak dianggap selesai otomatis.
- Kalender, Gantt chart, dan dependency antar-milestone berada di luar MVP.

### 7.5 Canvas

Nama fitur: **Canvas**. Setiap project memiliki satu canvas pada MVP.

| Komponen | Isi / perilaku                                    | Pengaruh ke progress                                          |
| -------- | ------------------------------------------------- | ------------------------------------------------------------- |
| Note Box | Teks bebas untuk ide dan catatan; tanpa checkbox. | Tidak ada.                                                    |
| Task Box | Referensi task asli, judul, checkbox, dan status. | Mengikuti task aslinya jika berstatus Todo, Doing, atau Done. |
| Arrow    | Garis berarah penghubung box; label opsional.     | Tidak ada.                                                    |

Interaksi minimum:

- Tambah, edit, geser, dan hapus Note Box.
- Buat task baru atau tautkan task yang sudah ada sebagai Task Box.
- Hubungkan box menggunakan Arrow; hapus koneksi yang tidak diperlukan.
- Pan dan zoom; simpan posisi box dan viewport.
- Aksi **Jadikan task** pada Note Box membuat task dan mengganti box tersebut menjadi Task Box.
- Saat konversi, pilih status Backlog atau Todo; usulan default adalah Backlog.
- Usulan konversi: baris pertama menjadi judul task, seluruh catatan dipertahankan dalam deskripsi.

Arrow pada MVP hanya menunjukkan hubungan visual. Arrow A → B tidak mengunci B
atau membuat dependency eksekusi. Penghapusan Task Box hanya menghapus tampilannya
dari canvas, bukan task asli. Penghapusan box juga membersihkan arrow terkait.

### 7.6 Progress dan persetujuan selesai

- Progress dihitung otomatis dari task aktif (Todo/Doing/Done).
- Semua task selesai membawa project aktif ke Ready for Review, bukan Finished.
- Aksi **Approve & finish** wajib dilakukan manual.
- Pengguna bisa membuka kembali project yang sudah selesai.
- Menambah pekerjaan belum selesai ke scope atau membatalkan task selesai dapat mengembalikan project ke In Progress.

### 7.7 Penyimpanan dan pemulihan

- Usulan MVP: file JSON berversi per project di direktori data aplikasi Electron.
- Membuka aplikasi tidak membutuhkan koneksi internet.
- Autosave dengan indikator Menyimpan, Tersimpan, atau Gagal menyimpan.
- Penulisan melalui main process: validasi → tulis file sementara di direktori yang sama → ganti file utama.
- Pertahankan salinan terakhir yang valid untuk pemulihan; jangan menimpa data rusak dengan project kosong.
- Ekspor/impor bundle project membantu backup dan pemindahan manual antarperangkat.
- localStorage saat ini tetap dianggap penyimpanan mock, bukan target penyimpanan permanen.

## 8. Use case utama

| ID    | Use case                       | Alur utama                                                                         | Hasil yang diharapkan                                                                           |
| ----- | ------------------------------ | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| UC-01 | Membuat project                | Isi nama → buat project → buka Planning.                                           | Project baru berstatus Planning, progress 0%.                                                   |
| UC-02 | Mengumpulkan ide               | Tulis Docs dan tambahkan Note Box; hubungkan dengan Arrow.                         | Ide tersimpan tanpa mengubah progress.                                                          |
| UC-03 | Mengubah ide menjadi pekerjaan | Pilih Note Box → Jadikan task → pilih status awal.                                 | Satu task baru dan satu Task Box yang merujuk task tersebut.                                    |
| UC-04 | Menetapkan rencana             | Pilih task dari Backlog → Todo → kaitkan milestone.                                | Scope dan jumlah pekerjaan jelas.                                                               |
| UC-05 | Mulai bekerja                  | Ubah project Planning → In Progress; kerjakan task.                                | Progress mengikuti task aktif (Todo/Doing/Done) yang Done.                                      |
| UC-06 | Memakai tampilan berbeda       | Selesaikan task melalui Canvas, List, atau Board.                                  | Semua tampilan menampilkan task dan progress yang sama.                                         |
| UC-07 | Mereview hasil                 | Semua task selesai → Ready for Review → periksa hasil → Approve & finish.          | Project Finished setelah persetujuan manual.                                                    |
| UC-08 | Menemukan revisi               | Batalkan checklist atau tambahkan task aktif (Todo/Doing/Done) yang belum selesai. | Progress turun, project kembali In Progress.                                                    |
| UC-09 | Menyimpan ide setelah selesai  | Tambah Note Box atau task Backlog.                                                 | Project tetap Finished karena scope belum berubah.                                              |
| UC-10 | Melanjutkan sesi               | Tutup aplikasi → buka lagi → pilih project.                                        | Dokumen, task, status, dan posisi canvas dipulihkan.                                            |
| UC-11 | Menghapus representasi task    | Hapus Task Box dari Canvas.                                                        | Task tetap ada di Tasks; progress tidak berubah.                                                |
| UC-12 | Menangani kegagalan simpan     | Operasi penyimpanan gagal.                                                         | Perubahan tidak diam-diam dianggap tersimpan; pengguna dapat mencoba lagi atau mengekspor data. |

## 9. Aturan domain

### 9.1 Progress

```text
total = jumlah task dengan status todo, doing, atau done
done  = jumlah task dengan status done
progress = total == 0 ? 0 : done / total × 100
ready = total > 0 && done == total
```

Task berbobot sama pada MVP. Task Backlog, Note Box, Docs, dan Arrow tidak masuk
perhitungan. Jika satu task ditautkan beberapa kali di canvas, task tetap dihitung
satu kali berdasarkan ID aslinya.

Angka tampilan boleh dibulatkan, tetapi nilai belum selesai tidak ditampilkan 100%
(batasi ke 99% sampai `ready` benar). Kelayakan review harus berdasarkan jumlah
task, bukan persentase tampilan.

### 9.2 Lifecycle project

| Status           | Nilai penyimpanan  | Arti                                               |
| ---------------- | ------------------ | -------------------------------------------------- |
| Planning         | `planning`         | Menyusun rencana dan scope.                        |
| In Progress      | `in_progress`      | Pelaksanaan pekerjaan.                             |
| Ready for Review | `ready_for_review` | Seluruh task dalam scope selesai; belum disetujui. |
| Finished         | `finished`         | Sudah disetujui manual.                            |

Aturan utama mengikuti [catatan lifecycle](project-planning.md):

- Planning ↔ In Progress dapat diubah manual; planning tetap dapat diedit.
- In Progress otomatis menjadi Ready for Review ketika `ready` benar.
- Hanya Ready for Review yang dapat menjadi Finished melalui persetujuan manual.
- Finished dapat dikembalikan ke Ready for Review lewat Reopen review.
- Ready for Review / Finished kembali In Progress ketika perubahan task membuat `ready` salah.
- Tanpa task aktif (Todo/Doing/Done), progress 0% dan project tidak memenuhi syarat review.

Usulan untuk kasus tepi yang belum disepakati secara eksplisit:

- Project yang sengaja berada di Planning tetap Planning walaupun semua task telah dicentang. Saat pengguna memilih mulai bekerja dan `ready` benar, langsung masuk Ready for Review.
- Setelah kembali ke Planning, status tidak langsung dipaksa keluar hanya karena perubahan catatan; evaluasi aturan dilakukan saat pengguna mulai bekerja lagi.
- Task Committed terakhir dihapus atau dipindah ke Backlog: progress menjadi 0%; Ready for Review / Finished kembali In Progress.
- Mengubah judul, catatan, posisi box, atau menambah Backlog tidak membuka kembali project.
- Menghapus task asli harus memberi tahu bahwa tautan Task Box akan ikut dihapus di seluruh canvas project.
- Setelah pekerjaan dibuka kembali, persetujuan sebelumnya tidak berlaku untuk penyelesaian berikutnya; perlu Approve & finish ulang.

Usulan scope MVP tidak mencakup alur menolak review dengan akun reviewer terpisah.
Revisi dicatat sebagai task baru atau task yang dibuka kembali.

## 10. Model data konseptual

ID berupa string unik; waktu disimpan sebagai ISO 8601 UTC. Ini kontrak domain
yang diusulkan, bukan pengganti tipe source yang sudah ada secara otomatis.

| Entitas          | Field utama                                                                             |
| ---------------- | --------------------------------------------------------------------------------------- |
| Project          | id, name, description, status, archivedAt, createdAt, updatedAt, approvedAt.            |
| Task             | id, projectId, milestoneId, title, description, status, priority, createdAt, updatedAt. |
| PlanningDocument | id, projectId, title, content, createdAt, updatedAt.                                    |
| Milestone        | id, projectId, title, description, order.                                               |
| ProjectCanvas    | id, projectId, title, nodes, edges, viewport, schemaVersion, updatedAt.                 |

```ts
type TaskStatus = "backlog" | "todo" | "doing" | "done";
type ProjectStatus =
  "planning" | "in_progress" | "ready_for_review" | "finished";

type CanvasNode = {
  id: string;
  position: { x: number; y: number };
  width?: number;
  height?: number;
} & (
  | { type: "note"; data: { text: string } }
  | { type: "task"; data: { taskId: string } }
);

type CanvasEdge = {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string | null;
  targetHandle?: string | null;
  label?: string;
};

type ProjectCanvas = {
  id: string;
  projectId: string;
  title: string;
  nodes: CanvasNode[];
  edges: CanvasEdge[];
  viewport: { x: number; y: number; zoom: number };
  schemaVersion: number;
  updatedAt: string;
};
```

Canvas disimpan sebagai JSON, bukan screenshot. Task Box tidak menyimpan salinan
judul atau checkbox; semuanya dibaca melalui `taskId`. Posisi canvas tidak
menentukan urutan milestone atau prioritas task.

Dokumen menyimpan JSON editor yang formatnya dipilih saat implementasi Docs.
Jangan mengunci format editor sebelum library diputuskan. Bundle project mencakup
Project, Tasks, Documents, Milestones, dan Canvas, dengan `schemaVersion` tingkat
bundle untuk migrasi. Progress dihitung saat dibaca, tidak disimpan sebagai angka
independen.

## 11. Arsitektur pengembangan

### Operasi offline, penyimpanan, dan jaringan

- Tidak ada akun Nexspace, backend server, database jarak jauh, upload project otomatis, atau telemetry yang direncanakan untuk penggunaan personal saat ini.
- Metadata project, path folder, planning, preferensi, serta profil tetap lokal. Penyimpanan saat ini menggunakan localStorage; JSON berversi dan backup lokal masih rancangan berikutnya.
- Path root adalah referensi lokasi, bukan izin untuk membaca atau mengirim seluruh file ke layanan online.
- Status working tree, branch, dan riwayat commit repository dapat diperoleh lewat Git lokal tanpa login GitHub.
- Login GitHub hanya opsional untuk informasi dari GitHub, termasuk aktivitas kontribusi bulanan/tahunan. Statistik kontribusi GitHub dibedakan dari hitungan commit repository lokal.
- Saat integrasi GitHub digunakan, autentikasi dan pembacaan API tetap mengirim request ke GitHub. Tidak ada perantara backend Nexspace dan tidak ada upload file/planning otomatis.
- Token integrasi, jika fitur dibuat, disimpan menggunakan penyimpanan kredensial sistem; tidak dimasukkan ke localStorage renderer, log, atau bundle ekspor project.
- Terminal menjalankan perintah pengguna. Perintah seperti install dependency, clone, fetch, atau push dapat mengakses jaringan; offline adalah kemampuan fitur inti, bukan pemblokiran jaringan shell.
- GitHub terputus atau belum login tidak menghalangi akses project, planning, Directory, dan Git lokal.

### Batas proses

```text
Renderer / React
  Halaman Planning, custom node, List, Board, dan progress
        ↕ API preload yang spesifik dan bertipe
Main / Electron
  Validasi domain, layanan project, penyimpanan lokal
        ↕
JSON project + backup lokal
```

- `src/shared/`: tipe domain, enum, kontrak IPC, dan palette.
- `src/main/services/`: layanan project dan persistence; kemudian Git dan terminal.
- `src/main/ipc/`: handler terbatas untuk operasi yang diekspos.
- `src/preload/`: bridge tanpa memberi akses Node.js langsung ke renderer.
- `src/renderer/src/features/planning/`: Docs, Roadmap, Tasks, dan Canvas.
- Satu store task digunakan seluruh tampilan. Perubahan task, hasil perhitungan progress, dan status project disimpan sebagai satu perubahan konsisten.
- Main memvalidasi persetujuan dan transisi status; tombol yang disabled di UI bukan satu-satunya pemeriksaan.

Pilihan library untuk Canvas yang diusulkan adalah `@xyflow/react` dengan custom
NoteNode dan TaskNode. Chakra UI menangani kontrol; seluruh warna mengikuti
`src/shared/palette.ts`. Tidak perlu library whiteboard penuh untuk tiga komponen
canvas awal. Dependency Canvas belum terpasang pada kondisi source yang ditinjau.

## 12. Kriteria penerimaan MVP

MVP dianggap siap diuji pengguna ketika seluruh skenario berikut terpenuhi:

- Project baru berada di Planning dengan progress 0%.
- Menambah Docs, Note Box, Arrow, dan task Backlog tidak mengubah progress.
- Dua task aktif (Todo/Doing/Done) dengan satu Done menghasilkan 50%, tanpa bergantung tampilan yang digunakan.
- Perubahan task dari Canvas langsung konsisten di List, Board, Roadmap, dan Overview.
- Konversi Note Box membuat tepat satu task, mempertahankan teks, dan tidak menduplikasi task setelah reload.
- Dua Task Box yang merujuk task yang sama tidak menambah total pekerjaan.
- Semua task aktif (Todo/Doing/Done) Done pada project In Progress menghasilkan Ready for Review.
- Finished tidak dapat dipilih langsung dari Planning atau In Progress.
- Persetujuan manual dari Ready for Review menghasilkan Finished.
- Task belum selesai ditambahkan ke scope Finished menyebabkan In Progress dan progress baru.
- Reopen review mengembalikan Finished ke Ready for Review tanpa mengubah checklist.
- Menghapus Task Box tidak menghapus task; menghapus task asli membersihkan referensinya secara konsisten.
- Menutup dan membuka aplikasi memulihkan data, posisi canvas, koneksi, dan zoom.
- Kegagalan simpan ditampilkan; file valid sebelumnya tetap dapat dipulihkan.
- Ekspor kemudian impor memulihkan isi bundle dan memvalidasi versi serta referensi ID.
- Seluruh operasi inti dapat dilakukan dengan keyboard, termasuk penyelesaian task dan penghapusan node.

## 13. Roadmap implementasi

Urutan berbasis dependensi; belum ada komitmen tanggal rilis.

| Tahap                   | Hasil                                                                        | Syarat keluar                                                                    |
| ----------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| A — Domain & storage    | Enum baru, task store, aturan progress/transisi, API preload, JSON berversi. | Penyimpanan dan transisi teruji; migrasi data mock ditentukan.                   |
| B — Planning inti       | Project detail, Docs sederhana, task List, Backlog/Todo, dan review.         | Satu project bisa melewati siklus sampai Finished.                               |
| C — Tampilan kerja      | Kanban dan milestone sederhana.                                              | Semua tampilan memakai task yang sama tanpa perbedaan progress.                  |
| D — Canvas              | Note Box, Task Box, Arrow, konversi task, pan/zoom, persistence.             | Task tersinkron dan canvas pulih setelah restart.                                |
| E — MVP beta            | Backup/restore, ekspor/impor, aksesibilitas, empty/error states.             | Seluruh kriteria penerimaan MVP terpenuhi.                                       |
| F — Git lokal           | Pilih repository, branch aktif, status file, dan diff read-only.             | Planning dapat dikaitkan dengan folder repository tanpa mengubah Git.            |
| G — Developer workspace | Staging/commit, terminal per project, lalu integrasi GitHub.                 | Setiap operasi mempunyai lifecycle, autentikasi, dan error handling yang sesuai. |

Directory dikembangkan bertahap: import root folder dan daftar file, buka editor,
kemudian terminal serta Git lokal. Integrasi GitHub terpisah dan opsional.
Urutan tabel bukan persyaratan bahwa akses folder harus menunggu seluruh fitur planning selesai.

Terminal dan GitHub adalah dua fitur terpisah. Status Git lokal tidak membutuhkan
login GitHub. Terminal bukan syarat penggunaan fitur Planning.

## 14. Validasi produk dan indikator keberhasilan

Usulan validasi awal: uji pada 3–5 pengguna individu dengan satu project nyata per
pengguna. Angka ini rencana pengujian, bukan hasil atau bukti permintaan pasar.

Amati apakah pengguna dapat:

1. Membuat project, menulis ide, dan menetapkan scope tanpa bantuan langsung.
2. Memahami perbedaan Note Box, task Backlog, dan task aktif (Todo/Doing/Done).
3. Melanjutkan pekerjaan dari Canvas atau Tasks tanpa mencatat ulang.
4. Menjelaskan mengapa 100% belum berarti Finished.
5. Menutup aplikasi dan melanjutkan tanpa kehilangan data.

Indikator yang dapat dicatat secara manual selama sesi:

- Keberhasilan menyelesaikan alur project sampai approval.
- Waktu sampai pengguna membuat task pertama dalam scope.
- Jumlah kebingungan tentang scope, status, dan penghapusan node/task.
- Ketidakkonsistenan data dan kegagalan save/restore yang ditemukan.
- Apakah pengguna kembali memakai project yang sama pada sesi berikutnya.

Belum ada target konversi atau retensi numerik. Tetapkan setelah baseline uji awal;
telemetry otomatis dan pengiriman isi project bukan kebutuhan MVP.

### Kemungkinan jangka panjang: teamwork

Teamwork boleh dieksplorasi setelah pengalaman personal offline matang. Belum ada
keputusan tentang akun, server, sinkronisasi, hosting, atau model kolaborasi.
Implementasi sekarang tidak menambahkan infrastruktur tersebut. Jika arah ini
diambil nanti, rancangan baru harus menjelaskan data apa yang dibagikan, izin
anggota, konflik perubahan, dan perilaku offline. Pemakaian personal tetap tidak
bergantung pada aktivasi teamwork.

## 15. Risiko dan mitigasi

| Risiko                                                                       | Mitigasi                                                                                                                                                                                      |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Scope terlalu luas karena Docs, Kanban, Canvas, Git, dan terminal sekaligus. | Selesaikan tahapan A–E; developer tools menyusul.                                                                                                                                             |
| Progress membingungkan ketika ide baru muncul.                               | Pisahkan Backlog/Todo dan jelaskan dampak sebelum memasukkan task ke scope.                                                                                                                   |
| Task berbeda di beberapa tampilan.                                           | Satu data task; canvas hanya menyimpan taskId.                                                                                                                                                |
| Data hilang atau rusak.                                                      | Autosave, validasi versi, atomic replacement, backup valid terakhir, dan ekspor.                                                                                                              |
| Canvas sulit dipakai dengan keyboard atau layar kecil.                       | Sediakan aksi node yang dapat diakses dan tampilan List sebagai jalur kerja lengkap.                                                                                                          |
| Performa menurun pada canvas besar.                                          | Uji jumlah node realistis sebelum menetapkan batas; hindari menyalin seluruh state saat mengedit satu node.                                                                                   |
| Migrasi mock menganggap Completed sudah disetujui.                           | Usulan: petakan ke Ready for Review hanya jika task hasil migrasi valid dan seluruhnya selesai; jika bukti task tidak ada, tampilkan alur peninjauan migrasi, jangan mengklaim approval lama. |

## 16. Keputusan yang masih terbuka

- Persetujuan scope MVP: apakah Board dan Roadmap wajib pada rilis pertama atau menyusul setelah Canvas?
- Library editor Docs dan format JSON kontennya.
- Konfirmasi satu canvas per project untuk MVP; multi-canvas menjadi pengembangan berikutnya.
- Detail migrasi project mock yang belum memiliki task dan masih berstatus Completed.
- Perilaku perubahan deskripsi substantif pada task Done: tetap selesai atau meminta buka ulang secara eksplisit?
- Batas ukuran dokumen, panjang catatan, dan jumlah node setelah uji performa.
- Lokasi dan retensi backup lokal serta perilaku penutupan aplikasi saat ada save yang belum selesai.

## 17. Langkah pengembangan berikutnya

Mulai dari **tahap A: model domain, lifecycle, dan penyimpanan**, lalu implementasikan
Tasks dalam bentuk List. Setelah task dan progress konsisten, Canvas dan Kanban
dapat menjadi tampilan tambahan atas data yang sama.

Referensi keputusan sebelumnya: [Project planning dan lifecycle status](project-planning.md).
