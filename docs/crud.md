# CRUD Project, Milestone, dan Task

Semua fungsi berjalan di main process menggunakan Kysely. Renderer memakai API
preload berikut. UI form baru tidak termasuk implementasi ini.

```ts
const api = window.nexspace.projects;
```

## Project

```ts
const project = await api.create({
  name: "My project",
  description: "A local project",
});
const projectID = project.projectID;

await api.list({ search: "my", status: "planning" });
await api.get(projectID);
await api.details(projectID); // termasuk milestone, task, notes, canvas
await api.update(projectID, {
  github: "https://github.com/example/repo",
  localdir: "D:\\Projects\\my-project",
});
await api.update(projectID, { github: null }); // kosongkan tautan
await api.delete(projectID);
```

Patch hanya mengubah field yang dikirim. Field yang tidak dikirim tetap utuh.
ID, createdAt, dan updatedAt tidak dapat diubah lewat input; dibuat oleh service.
Field mutable: name, description, github, figma, notion, localdir, status.

Menghapus project menghapus data turunannya melalui cascade. Folder asli pada
localdir tidak dihapus. `save()` lama tetap tersedia untuk kompatibilitas UI.

## Milestone

```ts
const milestone = await api.milestones.create({
  projectID,
  name: "First release",
});
await api.milestones.list(projectID);
await api.milestones.get(projectID, milestone.milestoneID);
await api.milestones.update(projectID, milestone.milestoneID, {
  name: "Beta release",
  dueDate: "2026-12-20",
  order: 0,
});
await api.milestones.delete(projectID, milestone.milestoneID);
```

Tanpa order, milestone ditambahkan di akhir. Order dimulai dari 0 dan harus berada
dalam rentang daftar. Insert, pindah order, dan delete menata ulang posisi sibling
dalam satu transaksi. Milestone tidak dapat dipindahkan ke project lain melalui patch.
Menghapus milestone mempertahankan task dan mengubah milestoneID-nya menjadi null.

## Task

```ts
const task = await api.tasks.create({
  projectID,
  name: "Build login",
  milestoneID: null,
  status: "todo",
});
await api.tasks.list(projectID, { search: "login", status: "todo" });
await api.tasks.list(projectID, { milestoneID: null }); // hanya tanpa milestone
await api.tasks.get(projectID, task.taskID);
await api.tasks.update(projectID, task.taskID, { status: "doing" });
await api.tasks.update(projectID, task.taskID, {
  milestoneID: milestone.milestoneID,
});
await api.tasks.update(projectID, task.taskID, {
  milestoneID: null,
  dueDate: null,
});
await api.tasks.move(projectID, task.taskID, {
  status: "doing",
  beforeTaskID: null,
});
// beforeTaskID: null = akhir kolom. Isi taskID tujuan untuk menyisipkan sebelumnya.
await api.tasks.delete(projectID, task.taskID);
```

Status: backlog, todo, doing, done. Default task baru adalah todo. Milestone bersifat
opsional dan harus berada dalam project yang sama. Filter milestoneID yang tidak
dikirim berarti semua milestone; null berarti hanya task tanpa milestone.

Task memiliki `order` angka per project/status. Create menambah di akhir kolom
secara default; patch order menyisipkan pada index baru. Mengganti status tanpa
order menambah task ke akhir kolom tujuan. `move()` menyimpan perpindahan secara
atomik dan mengembalikan seluruh task project beserta order terbaru.

Penghapusan task membersihkan Task Box dan arrow terkait pada canvas milik project
itu dalam transaksi yang sama. Canvas lain, Note Box, Progress Notes, dan task lain
tetap dipertahankan. Ini pemeliharaan relasi task, bukan tambahan CRUD canvas.

## Hasil dan error

- Create/update mengembalikan record terbaru dari database.
- Get berdasarkan ID mengembalikan record atau null. List mengembalikan array.
- Update/delete record yang tidak ditemukan menolak Promise dengan error.
- Input divalidasi di service: nama wajib, status valid, tanggal YYYY-MM-DD valid,
  URL http/https atau null, ID, field yang boleh diubah, serta kepemilikan project.
- Gunakan try/catch pada UI dan refresh context setelah mutation:

```ts
try {
  await api.tasks.update(projectID, taskID, { status: "done" });
  await refresh(); // dari useProjectDetails()
} catch (error) {
  // tampilkan pesan error pada UI
}
```

Untuk perubahan daftar Project, panggil refreshProjects dari useWorkspace().
Context belum otomatis berlangganan semua mutation API.

Service berada di `src/main/services/project.service.ts`, `milestone.service.ts`,
dan `task.service.ts`. `validation.ts` dan `relations.ts` menampung aturan bersama.
Kontrak input/response dan API ada di `src/shared/types/project.ts`.

Jalankan `npm run test:crud` untuk pengujian service melalui preload/IPC pada
database in-memory, termasuk PATCH, validasi, urutan, cascade, dan cleanup referensi.
