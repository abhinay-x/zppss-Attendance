# Attendance Frontend (Standalone)

A minimal React + Vite app for marking attendance, talking to Supabase and a Netlify Function for bulk upserts.

## Setup
1. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
2. Install dependencies: `npm install`
3. Run dev server: `npm run dev`

## Notes
- The page fetches classes, sections, and students from Supabase.
- Create or load an attendance record for a given date/class/section, then bulk save via `/.netlify/functions/attendance-bulk`.
- To run the Netlify Function locally, run `netlify dev` from the `attendance-backend/` directory (or configure a monorepo dev setup).
