# Nexspace

Ruang kerja desktop untuk mengumpulkan ide, merencanakan project, dan mengikuti perkembangan pekerjaan dalam satu tempat.

## Apa yang bisa kamu lakukan?

- **Home** — melihat ringkasan project dan melanjutkan pekerjaan.
- **Projects** — membuat, mencari, dan membuka project.
- **Roadmap & Milestone** — mencoba pengelompokan pekerjaan berdasarkan target yang ingin dicapai.
- **Kanban Board** — melihat task dalam kolom Todo, Doing, dan Done.
- **Settings** — menyesuaikan kepadatan tampilan dan menyimpan preferensi.
- **Profile** — mengatur nama dan informasi profil lokal.

## Mulai menggunakan

1. Buka **Projects**, lalu pilih **New project**.
2. Isi nama dan deskripsi project, lalu simpan.
3. Klik kartu project untuk membuka ringkasannya.
4. Pilih **Buka mock Milestone & Kanban** untuk mencoba contoh planning.
5. Pilih milestone, centang task, atau ubah statusnya. Beralih ke Kanban untuk melihat pekerjaan yang sama berdasarkan status.

**Milestone menjawab “target apa yang ingin dicapai?”, sedangkan Kanban menjawab “pekerjaannya sudah sampai mana?”.**

## Status pengembangan

Nexspace masih dalam tahap pengembangan awal. Halaman project, profil, dan preferensi menggunakan penyimpanan lokal di perangkat.

Roadmap dan Kanban saat ini berupa **mock interaktif** dengan task contoh. Perubahannya direset saat keluar halaman dan belum mengubah progress project asli.

## Arah pengembangan

- **Planning Docs** untuk kebutuhan, catatan, dan keputusan project.
- **Tasks & Backlog** untuk memisahkan ide pekerjaan dari pekerjaan yang sudah masuk scope.
- **Canvas** dengan Note Box, Task Box, dan Arrow untuk menghubungkan ide dengan pekerjaan.
- **Progress otomatis dan review**: Planning → In Progress → Ready for Review → Finished. Progress 100% tetap memerlukan persetujuan sebelum Finished.
- **Penyimpanan, backup, dan pemulihan** data project.
- **Git dan terminal bawaan** untuk melanjutkan pekerjaan dari workspace yang sama.
- **Project Links** untuk menyimpan pintasan Figma, Notion, dan referensi lainnya.

Fitur dalam daftar ini merupakan rencana dan akan dikembangkan bertahap.

## Tentang produk

Untuk melihat arah produk lebih lanjut, baca [rencana pengembangan Nexspace](docs/product-development.md) dan [aturan planning serta status project](docs/project-planning.md).

---

<details>
<summary><strong>Changelog · v0.1 — Dalam pengembangan</strong></summary>

### 29-11-2026

- Menambahkan mock Roadmap/Milestone dan Kanban yang dapat dibuka dari kartu project.
- Task contoh dapat diperbarui melalui checklist atau pilihan status; progress milestone dan tampilan Kanban mengikuti data yang sama.
- Menambahkan filter milestone pada Kanban, contoh task tanpa milestone, dan tombol reset contoh.
- Memperbaiki pergeseran lebar halaman saat scrollbar muncul atau hilang.
- Memperbarui scrollbar menjadi lebih tipis dengan warna yang mengikuti tema aplikasi.
- Menyederhanakan README agar berfokus pada penggunaan aplikasi dan menambahkan changelog yang dapat dibuka/tutup.

### 28-11-2026

- Menyusun dokumen pengembangan produk: tujuan, target pengguna, use case, scope MVP, dan roadmap.
- Merancang Canvas dengan Note Box, Task Box, dan Arrow, termasuk hubungan task dengan progress.
- Membahas pemisahan Backlog dan pekerjaan dalam scope serta prioritas pengembangan fitur.

### 23-11-2026

- Memulai fondasi aplikasi Nexspace; tercatat pada commit awal repository.
- Membuat tampilan awal Home, Projects, Settings, dan Profile beserta navigasinya.
- Menambahkan mock pencarian dan pembuatan project, edit profil, serta preferensi lokal.
- Memusatkan palet warna aplikasi agar tampilan konsisten.
- Mencatat rancangan lifecycle Planning, In Progress, Ready for Review, dan Finished dengan persetujuan manual.

</details>
