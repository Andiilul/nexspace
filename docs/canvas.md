# Canvas dasar

Canvas berada di **Project → Planning → Canvas**. React Flow mengurus graph,
pan/zoom, seleksi, resize, dan koneksi; komponen node dan toolbar memakai props Chakra.
Stylesheet bawaan React Flow diimpor untuk kebutuhan internal library, tanpa file
CSS kustom untuk canvas.

## Struktur

```text
src/shared/types/canvas.ts                  # dokumen dan validasi
src/main/services/canvas.service.ts         # penyimpanan SQLite
src/renderer/src/features/projects/
├── canvas/
│   ├── canvas-model.ts                     # konversi JSON ↔ React Flow
│   └── CanvasNodeView.tsx                  # Note Box / Task Box
└── pages/ProjectCanvasPage.tsx              # canvas dan toolbar dasar
```

## Yang tersedia

- Membuka canvas seeder, memilih canvas, dan membuat canvas baru.
- Note Box dengan editor teks sederhana. Penyimpanan tetap JSON dokumen.
- Task Box merujuk task project yang sudah ada, tanpa menduplikasi task.
- Drag node, resize node terpilih, pan, zoom, dan fit view melalui Controls.
- Menghubungkan handle kanan ke handle kiri untuk membuat arrow.
- Memilih warna node/arrow melalui kontrol Color setelah elemen dipilih.
- Menghapus node/arrow terpilih dengan Delete atau Backspace. Menghapus node
  juga membersihkan arrow terkait; task asli tidak dihapus.
- **Save canvas** menyimpan nama, posisi, ukuran, isi note, warna, arrow, serta viewport.
  Simpan sebelum meninggalkan halaman atau memilih canvas lain; belum ada autosave.
- Project baru yang belum punya canvas menyediakan aksi New canvas. Canvas baru
  baru masuk database setelah Save canvas.

## Batas setup

Editor note saat ini berupa teks biasa, bukan toolbar rich text. Mengedit note
mengubah isinya menjadi paragraf teks sederhana. Format editor rich text dapat
ditambahkan nanti tanpa mengubah kolom database.

Belum ada undo/redo canvas, editor label arrow, hapus/duplikasi seluruh canvas,
konversi note menjadi task, atau drag-and-drop task dari sidebar. UI di luar Canvas
tetap dapat dikembangkan terpisah.

Main memvalidasi versi dokumen, ID unik node/edge, posisi/ukuran, viewport, warna,
endpoint arrow, serta memastikan task dan canvas berasal dari project yang sama.
Dokumen tidak valid tidak disimpan. `null` pada warna mengikuti palette.

Jalankan `npm run test:canvas` untuk pengujian penyimpanan dan validasi.
