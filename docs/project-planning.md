# Project planning dan lifecycle status

Catatan keputusan fitur — 23 November 2026.
Dokumen ini mencatat rancangan; fitur belum diimplementasikan.

Scope MVP, use case, Canvas, dan roadmap pengembangan dirangkum dalam
[Dokumen Pengembangan Produk](product-development.md). Perhitungan todo di bawah
mengacu pada task yang sudah masuk scope (Committed), bukan Backlog atau checklist catatan.

## Planning dan progress

Setiap project memiliki planning berisi kebutuhan, roadmap, dan todo list dengan
checklist. Planning tetap dapat diedit ketika project sedang dikerjakan.

Progress dihitung dari jumlah todo yang dicentang dibanding total todo.
Project tanpa todo dianggap memiliki progress 0%.
Kondisi selesai harus diperiksa dari seluruh checklist, bukan persentase tampilan
yang dibulatkan.

## Status

| Label | Nilai enum | Makna |
| --- | --- | --- |
| Planning | `planning` | Menyusun kebutuhan, todo, dan roadmap. |
| In Progress | `in_progress` | Sedang dikerjakan; tampilkan persentase progress. |
| Ready for Review | `ready_for_review` | Semua todo selesai (100%), menunggu pemeriksaan dan persetujuan. |
| Finished | `finished` | Sudah diperiksa dan disetujui secara manual. |

```ts
export enum ProjectStatus {
  Planning = 'planning',
  InProgress = 'in_progress',
  ReadyForReview = 'ready_for_review',
  Finished = 'finished',
}
```

## Aturan transisi

1. **Planning ↔ In Progress** dapat diubah manual. Planning dan todo tetap bisa diedit.
2. **In Progress → Ready for Review** otomatis ketika seluruh todo selesai dan progress mencapai 100%.
3. **Ready for Review → Finished** hanya melalui persetujuan manual, dengan aksi **Approve & finish**. Progress 100% tidak otomatis membuat project Finished.
4. **Finished → Ready for Review** dapat dilakukan manual melalui aksi **Reopen review**.
5. Dari **Ready for Review maupun Finished**, jika penambahan todo belum selesai atau pembatalan checklist menyebabkan progress turun dari 100%, status otomatis kembali ke **In Progress**.
6. **Ready for Review** hanya valid jika progress 100%. **Finished** hanya dapat dicapai dari Ready for Review.

## Catatan implementasi berikutnya

- Satukan enum dan aturan transisi agar daftar project, detail project, dan progress bar konsisten.
- Simpan todo dan status bersama agar perubahan checklist langsung memperbarui progress dan status.
- Sesuaikan status mock yang masih menggunakan `Completed` dengan lifecycle ini ketika fitur diimplementasikan.
