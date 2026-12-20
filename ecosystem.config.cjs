// Produksi: npm ci && npm run build && pm2 start ecosystem.config.cjs && pm2 save
// Diakses lewat reverse proxy HTTPS: https://task.gatradigital.id -> 127.0.0.1:7007
module.exports = {
  apps: [
    {
      name: 'task-reminder-dashboard',
      script: 'node_modules/next/dist/bin/next',
      // -H 127.0.0.1: hanya bisa diakses dari server sendiri (lewat nginx), bukan langsung dari internet
      args: 'start -p 7007 -H 127.0.0.1',
      cwd: __dirname, // .env dibaca dari folder ini
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      max_memory_restart: '500M',
      env: {
        NODE_ENV: 'production',
      },
      time: true,
    },
  ],
};
