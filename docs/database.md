# Database lokal

Fondasi SQLite menggunakan `node:sqlite` bawaan runtime Electron, tanpa server
database atau dependency native tambahan. Database hanya diakses dari main process.
Service, repository, dan IPC data belum dibuat.

## Lokasi dan lifecycle

- File: `app.getPath('userData')/database/nexspace.sqlite`.
- Dibuka setelah Electron siap, sebelum jendela utama dibuat.
- Foreign key aktif, journal menggunakan WAL, dan busy timeout 5 detik.
- Koneksi ditutup saat aplikasi keluar.
- Jangan menyalin file database yang sedang aktif sebagai mekanisme backup;
  rancangan backup perlu memperhitungkan WAL.

## Struktur

```text
src/main/db/
├── index.ts                     # koneksi dan lifecycle
├── migrate.ts                   # migration dalam transaksi
└── migrations/
    └── 001-initial.sql          # tabel, index, constraint, dan trigger
```

Migration SQL dibundel ke main process. Versi disimpan melalui `PRAGMA user_version`.
Tambahkan migration berversi berikutnya untuk perubahan schema; jangan mengubah
migration yang sudah digunakan pada database pengguna. Kegagalan migration
di-rollback dan database versi lebih baru ditolak.

## Aturan data

- Tabel: Profile, Project, ProjectMilestone, ProjectTask, ProjectNotes, ProjectCanvas.
- Task wajib mempunyai project; milestone optional dan harus berasal dari project yang sama.
- Menghapus milestone hanya melepaskan milestoneID pada task melalui trigger.
- Menghapus project menghapus milestone, task, notes, dan canvas terkait.
- Menghapus canvas menghapus nodes/edges JSON miliknya, tanpa menghapus task asli.
- Penghapusan database tidak menghapus folder source code yang ditunjuk localdir.
- Enum disimpan sebagai TEXT dengan CHECK. Tanggal memakai string ISO 8601;
  dueDate memakai YYYY-MM-DD dan diisi oleh lapisan aplikasi nantinya.
- Notes berisi JSON rich text. Canvas menyimpan nodes/edges berupa array JSON
  dan viewport berupa objek JSON. Validasi detail node, edge, dan taskID di dalam
  JSON menjadi tanggung jawab lapisan aplikasi berikutnya.
- ID dan timestamp disediakan pemanggil; updatedAt tidak otomatis berubah pada
  setiap UPDATE, kecuali pengosongan milestone oleh trigger.

## Kondisi integrasi

Database dibuat dan dimigrasikan saat aplikasi dijalankan. UI project sudah membaca
SQLite melalui service, IPC, dan preload. Daftar/detail project, statistik Overview,
Roadmap, Kanban, serta Progress Notes membaca data asli. Pembuatan project dan
perubahan status project/task disimpan. Profile dan Settings tetap memakai localStorage.
Data project localStorage lama belum dimigrasikan dan tidak dihapus.

Main memvalidasi input IPC. Notes merender JSON sebagai elemen React, tanpa HTML
mentah. Canvas menampilkan jumlah data tersimpan; editornya belum tersedia.

## Seeder development

Jalankan `npm run dev:seed` untuk membuka aplikasi development dan mengisi database
lokalnya dengan contoh. Seeder hanya aktif pada development dengan flag eksplisit,
bukan pada aplikasi hasil packaging atau startup biasa.

- Personal Website, Reading Tracker, Playground: project tanpa data turunan.
- Get Started: 3 milestone, 6 task (termasuk backlog tanpa milestone), 2 Progress Notes,
  dan 1 canvas dengan 5 node serta 4 arrow berwarna.
- Folder lokal dan tautan eksternal dibiarkan kosong, tanpa path fiktif.
- Canvas mencakup Note Box, Task Box, warna eksplisit/default, serta viewport.
- Data rich text memakai contoh dokumen JSON; format editor final belum dipilih.
- Seluruh insert berada dalam satu transaksi. ID contoh tetap; project contoh
  yang sudah ada dilewati agar perubahan pengguna tidak ditimpa.
- Menjalankan ulang tidak menggandakan contoh yang masih ada. Seeder bukan reset.
- Setelah seeding, UI membaca project dan data turunannya dari SQLite.

Gunakan `npm run test:seed` untuk memeriksa isi, referensi canvas, pengulangan,
pelestarian perubahan pengguna, dan rollback pada konflik data.
Gunakan `npm run test:projects` untuk memeriksa filter, detail, pemisahan project,
pembuatan project, dan penyimpanan status task serta metadata project.

## Pemeriksaan

Jalankan `npm run test:db` untuk menguji schema pada database in-memory: foreign key,
milestone optional, penolakan milestone lintas project, constraint status/JSON,
penghapusan milestone, cascade project, serta task yang tetap ada setelah canvas dihapus.
