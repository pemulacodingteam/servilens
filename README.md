# Servilens

Indeks transparansi layanan publik: ketentuan resmi dibandingkan dengan pengalaman warga.
Karya Tim Pemula Coding untuk Web Application Competition Techcomfest 2027 (Sub-Tema 1).

Stack: Next.js (App Router), TypeScript, Tailwind CSS v4, Supabase, Zod, Cloudflare via OpenNext.

## Perintah

```bash
npm run dev           # pengembangan lokal
npm run verify:quick  # format check, typecheck, lint, tes
npm run verify        # verify:quick + production build
npm run preview       # build lalu jalankan di runtime Workers lokal
```

Deploy utama lewat CI (GitHub Actions ke Cloudflare Workers), langkahnya di `docs/OPERATIONS.md`. `npm run deploy` hanya cadangan manual. Salin `.env.example` ke `.env.local` untuk pengembangan lokal.

Folder `design/` berisi referensi desain (DNA visual) dan tidak ikut build.

Dokumentasi proyek ada di `docs/` (mulai dari `docs/README.md`).
