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

## Canvas fullscreen

The view toolbar enters element fullscreen for the canvas, hiding the sidebar, title bar and application panels while keeping the canvas toolbars available. Escape, F11 or Exit canvas fullscreen returns to the previous view. F11 in this mode exits the canvas instead of toggling the Electron window fullscreen. If the window was already fullscreen, it remains fullscreen after exiting canvas fullscreen.

Entering/leaving fullscreen does not save element changes or trigger the unsaved-changes dialog. Navigation or window close with unsaved elements still uses Save/Discard/Stay. Element fullscreen exits before those body-portalled dialogs are shown.

## Export canvas

The toolbar's **Export** action saves the entire current board as PNG or JPG through a native save dialog, including changes that have not been saved to the project yet. Toolbars, grid, handles and selection controls are excluded. Export does not change the stored canvas or its viewport.

Enable **With background** to use the current canvas background. Disable it for transparent PNG; JPG uses white because it cannot store transparency. Large boards are scaled down to keep the bitmap within 8192 pixels per side and 16 megapixels. Export also works in canvas fullscreen.

After building, run `scripts/check-canvas-export-ui.cjs` with Electron for rendering and image validation tests.
