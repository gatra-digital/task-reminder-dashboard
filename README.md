# Dashboard Catatan Tugas

Dashboard web untuk bot `../task-reminder-bot` (template Minimals v7.3, Next.js 15 + MUI).

## Cara kerja

- **Tidak punya logika data sendiri.** Skema & service di-import langsung dari bot lewat alias
  `@bot/*` → `../task-reminder-bot/src/*` (lihat `tsconfig.json` dan `next.config.ts`).
  Jadi menandai selesai, tugas berulang, dan pengingat selalu konsisten dengan bot.
  Kedua folder harus bersebelahan, dan `npm install` juga harus dijalankan di folder bot.
- **Login**: perintah `/dashboard` di bot → `/auth/telegram?token=...` → cookie sesi bertanda tangan
  HMAC (`src/lib/session.ts`). Setiap halaman dan server action memanggil `requireUser()`.
- Halaman: Beranda, Tugas, Kalender, Proyek (`src/app/dashboard/*`); komponen di `src/sections/app/`;
  aksi server di `src/app/dashboard/actions.ts`.

## Menjalankan

```sh
cp .env.example .env    # isi DATABASE_URL (sama dengan bot) dan SESSION_SECRET
npm install
npm run dev             # http://localhost:8082
```

Di `.env` bot, isi `DASHBOARD_URL` dengan alamat dashboard (lokal: `http://localhost:8082`).

Produksi: `npm run build && npm start` (port 8082) di belakang reverse proxy **HTTPS**.
Cookie sesi bertanda `secure`, jadi tidak tersimpan kalau dashboard diakses lewat http biasa.
