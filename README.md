# QR Attend (Supabase)
1. In Supabase, open SQL Editor and run supabase.sql once. It only creates new qa_ tables.
2. Create a file named .env (never commit or share it):

       SUPABASE_URL=https://YOUR-PROJECT.supabase.co
       SUPABASE_SECRET_KEY=your secret (or service_role) key
       ADMIN_PASSWORD=choose-a-long-one

3. With Node 22.9+: `npm install`, then `npm start`.

Admin: http://localhost:3000/admin (username `admin`). Scanner: http://localhost:3000/scan
Add scanner names and persons in /admin. Phones need HTTPS for the camera; when hosted, also set NODE_ENV=production.
A scanner name locks to the first device that signs in; "Reset device" frees it.

## Deploy to Vercel
1. Run supabase.sql in Supabase and push this folder to GitHub.
2. In Vercel, add a new project and import the repository.
3. Under Environment Variables add SUPABASE_URL, SUPABASE_SECRET_KEY and ADMIN_PASSWORD, then deploy.
4. Open https://YOUR-APP.vercel.app/admin and /scan.
