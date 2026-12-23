# QR Attendance System (Supabase + Vercel)

This project contains two portals on one deployment:

- `/` — Participant Portal: self-registration, QR generation/download, and private attendance history.
- `/staff` — Staff & Admin Portal: shared username/password login. Staff can scan QR codes. Admins can also manage participants, staff accounts, attendance records, exports, and activity logs.

## 1. Supabase setup

1. Open your Supabase project → SQL Editor.
2. Run the updated `supabase.sql` file.
3. Keep the existing `qa_` attendance tables. The SQL adds `qa_users`, `qa_participant_accounts`, and any missing participant columns; it does not drop existing attendance data.
4. In Supabase Project Settings → API, copy the Project URL and the **Secret/service-role key**. Never put this key in browser JavaScript or commit it to GitHub.

## 2. Environment variables

Set these in Vercel → Project → Settings → Environment Variables:

- `SUPABASE_URL` — your Supabase project URL
- `SUPABASE_SECRET_KEY` — Supabase secret/service-role key (server-side only)
- `ADMIN_USERNAME` — initial administrator username (example: `admin`)
- `ADMIN_PASSWORD` — initial administrator password (use a long unique password)

The initial administrator account is created automatically when the app starts. Existing deployments using `ADMIN_PASSWORD` should also set `ADMIN_USERNAME` or use `admin`.

## 3. Deploy to Vercel

1. Upload/push this project folder to GitHub.
2. Import the repository in Vercel.
3. Add the environment variables above.
4. Deploy. The supplied `vercel.json` routes requests through `api/index.js`.
5. Open `/` for participants and `/staff` for staff/admins.

For local development, use Node.js 22.9 or newer, run `npm install`, set the same variables in `.env`, then run `npm start`.

## Roles

- `staff`: can sign in and use the QR scanner. Cannot open administrative APIs.
- `admin`: can use the scanner and all management pages/APIs.
- Only admins can create staff/admin accounts. Passwords are stored as salted scrypt hashes.
- Participants register with email/password. Their QR code and attendance history are available only after participant login.

## Important security notes

- Use a strong `ADMIN_PASSWORD`; do not share the Supabase secret/service-role key.
- Enable HTTPS in production (Vercel provides it). Camera access requires HTTPS.
- Participant self-registration is public. If registration should be restricted to an event, add an invitation code or approval workflow before publishing the link.
- Back up your Supabase database before applying schema changes to a live system.

## Events
Run `events.sql` once after `supabase.sql`. Staff and admins create events under Events, pick one on the scanner, and print the results.
