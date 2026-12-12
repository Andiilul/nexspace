# Database lokal

Fondasi SQLite menggunakan `node:sqlite` bawaan runtime Electron, tanpa server
database atau dependency native tambahan. Database hanya diakses dari main process.
Service project dan canvas memakai Kysely sebagai query builder bertipe. UI
mengakses service melalui IPC dan preload, bukan langsung membuka koneksi database.

## Lokasi dan lifecycle

- File: `app.getPath('userData')/database/nexspace.sqlite`.
- Dibuka setelah Electron siap, sebelum jendela utama dibuat.
- Foreign key aktif, journal menggunakan WAL, dan busy timeout 5 detik.
- Saat aplikasi keluar, antrean query ditunggu, Kysely dihentikan, lalu koneksi native ditutup.
- Jangan menyalin file database yang sedang aktif sebagai mekanisme backup;
  rancangan backup perlu memperhitungkan WAL.

## Struktur

```text
src/main/db/
├── index.ts                     # koneksi dan lifecycle
├── migrate.ts                   # migration dalam transaksi
├── query.ts                     # Kysely + adapter node:sqlite
├── schema.ts                    # tipe tabel untuk query builder
└── migrations/
    ├── 001-initial.sql          # schema awal
    ├── 002-task-status.sql      # Backlog sebagai status, hapus scope
    ├── 003-milestone-order.sql  # urutan milestone per project
    └── 004-task-order.sql       # urutan task per project/status
```

Migration SQL dibundel ke main process. Versi disimpan melalui `PRAGMA user_version`.
Tambahkan migration berversi berikutnya untuk perubahan schema; jangan mengubah
migration yang sudah digunakan pada database pengguna. Kegagalan migration
di-rollback dan database versi lebih baru ditolak.

## Query dengan Kysely

`getQueryDatabase()` menyediakan instance `Kysely<DatabaseSchema>` pada main
process. Adapter kecil pada `query.ts` menjembatani `SqliteDialect` dengan
`node:sqlite` yang sudah ada, sehingga tidak membutuhkan `better-sqlite3` atau
database baru. Semua service bersifat async; tunggu hasilnya dengan `await`.

```ts
const project = await getQueryDatabase()
  .selectFrom("Project")
  .selectAll()
  .where("projectID", "=", projectID)
  .executeTakeFirst();
```

Insert/update, upsert, transaksi project/canvas, dan status task memakai builder.
Migration, PRAGMA, dan seeder tetap memakai SQL/native connection untuk inisialisasi.
Jangan mengakses koneksi native secara bersamaan dengan transaksi Kysely; gunakan
service saat aplikasi sudah berjalan. Tipe pada `schema.ts` harus disesuaikan jika
migration berikutnya mengubah tabel.

`npm run test:projects` juga menguji adapter (parameter, transaksi, rollback,
query bersamaan, dan streaming); `npm run test:canvas` menguji upsert/RETURNING
dan validasi canvas melalui Kysely.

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

CRUD Project, Milestone, dan Task sudah tersedia melalui service Kysely dan API
preload. Lihat [contoh CRUD](crud.md) untuk pemakaian, aturan penghapusan, dan refresh context.

Database dibuat dan dimigrasikan saat aplikasi dijalankan. UI project sudah membaca
SQLite melalui service, IPC, dan preload. Daftar/detail project, statistik Overview,
Roadmap, Kanban, serta Progress Notes membaca data asli. Pembuatan project dan
perubahan status project/task disimpan. Profile dan Settings tetap memakai localStorage.
Data project localStorage lama belum dimigrasikan dan tidak dihapus.

Main memvalidasi input IPC. Notes merender JSON sebagai elemen React, tanpa HTML
mentah. Canvas memiliki editor dasar dan penyimpanan manual; lihat [Canvas dasar](canvas.md).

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

### Urutan task dan Kanban

`ProjectTask.order` berupa integer non-negatif, terpisah dari status. Contoh
`status=done, order=0` berarti posisi pertama di kolom Done, bukan string `done-0`.
Migration 004 mengisi urutan data lama berdasarkan createdAt/taskID per project
dan status. Service menjaga urutan mulai dari 0 setelah insert, pindah, atau delete.

Kanban memakai ProjectTaskCard dan drag handle dnd-kit. Drop dalam kolom menata
ulang posisi; drop ke kolom lain juga mengubah status. Penyimpanan otomatis pada
drop, dengan tampilan optimistis dan pemulihan posisi sebelumnya jika gagal.
Filter milestone hanya menyaring tampilan; referensi neighbor menjaga task yang
tersembunyi tetap pada urutan relatifnya. Drop di luar kolom membatalkan perpindahan.

`npm run test:task-order` memeriksa reorder, perubahan status, rollback, pemisahan
project, insert bersamaan, task tersembunyi, serta persistence setelah database dibuka ulang.

### Perubahan schema: status task dan urutan milestone

- Migration 002 mengganti status task menjadi `backlog`, `todo`, `doing`, `done`
  dan menghapus field `scope`. Migration 001 dipertahankan sebagai riwayat.
- Data lama `scope=backlog` dan `status=todo` menjadi `status=backlog`.
  Semua Doing dan Done tetap dipertahankan, terlepas dari scope lama.
- Progress project dan milestone menghitung Done / (Todo + Doing + Done).
  Task Backlog tetap dapat memiliki milestone dan terlihat di Kanban/Roadmap,
  tetapi belum masuk perhitungan progress.
- Migration 003 menambahkan `ProjectMilestone.order`: integer non-negatif,
  dimulai dari 0 per project. Data lama diurutkan menurut createdAt dan milestoneID.
- Service membaca milestone berdasarkan order, lalu createdAt dan milestoneID
  sebagai penentu jika order sama. UI pengubahan urutan belum dibuat.
- Migration berjalan otomatis ketika aplikasi dibuka. Tidak perlu reset/seeding ulang.
- `npm run test:migrations` memeriksa pemetaan data lama, pelestarian relasi,
  urutan per project, pengulangan migration, trigger, cascade, dan guard versi.

Jalankan `npm run test:db` untuk menguji schema pada database in-memory: foreign key,
milestone optional, penolakan milestone lintas project, constraint status/JSON,
penghapusan milestone, cascade project, serta task yang tetap ada setelah canvas dihapus.
