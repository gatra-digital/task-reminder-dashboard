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

## Deploy (VPS, pm2)

URL produksi: **https://task.gatradigital.id** → pm2 di `127.0.0.1:7007`.

```sh
# folder bot & dashboard harus bersebelahan; keduanya butuh npm ci
cd task-reminder-bot && npm ci && npm run build && cd ..
cd task-reminder-dashboard
cp .env.example .env              # isi DATABASE_URL & SESSION_SECRET (openssl rand -base64 48)
npm ci && npm run build
pm2 start ecosystem.config.cjs && pm2 save
```

Di `.env` bot isi `DASHBOARD_URL=https://task.gatradigital.id`, lalu `pm2 restart task-reminder-bot`.

Contoh nginx (sertifikat dari `certbot --nginx -d task.gatradigital.id`):

```nginx
server {
    server_name task.gatradigital.id;
    location / {
        proxy_pass http://127.0.0.1:7007;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    listen 443 ssl; # dikelola certbot
}
```

Wajib **HTTPS**: cookie sesi bertanda `secure`, jadi tidak tersimpan kalau diakses lewat http biasa.

Update: `git pull` (di kedua folder) → `npm ci && npm run build` → `pm2 restart task-reminder-dashboard`.
Ubah service bot = build ulang dashboard juga.
