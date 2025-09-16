# Multi-Uploader
Multi-server image/video uploader dengan frontend HTML + backend Node.js.
Mendukung: Catbox, Yupra, CloudGood, Uguu, Qu.ax, ZenZXZ, Top4Top.

## Persiapan Termux
pkg update && pkg upgrade
pkg install nodejs git
git clone <repo-url>
cd multi-uploader
npm install
npm start
Buka browser http://localhost:3000

## Deploy ke Vercel
npm i -g vercel
vercel login
vercel
Pilih direktori project, gunakan default settings.
