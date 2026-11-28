# @bbyshaea
Build: `npm run build` → folder `dist`. Env: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY.
Cloudflare Pages: Build command `npm run build`, Output directory `dist`. SPA routing sudah diatur lewat `public/_redirects`.
Admin: buat user admin@bbyshaea.com (password websitebycath) di Supabase > Authentication > Users (centang Auto Confirm). Role admin otomatis lewat trigger di schema.sql.
