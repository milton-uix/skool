# Skool — parent app (William Hamilton Merritt Public School, 2026-2027 prototype)

Mobile web app for the two parents of one Grade 3 student. React + TypeScript + Vite, Supabase (database, login, live updates).

## Run it
1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (Supabase > Project Settings > API).
3. `npm run dev`, open the address it prints (use a phone-sized window; the app is 402 px wide).
4. Log in with Student ID `1234` and password `dad` (Blessing) or `mom` (Vime). These are **demo** passwords.

Other commands: `npm run test`, `npm run build`, `npm run lint`.

## Database
`supabase/migrations/` (0001-0008) build and secure the database, `supabase/seed/` loads the demo data (see its README),
`supabase/functions/parent-login/` is the secure login (deploy it with the Supabase tools; it needs no extra secrets).
Every rule (who may do what, percentages, the 15-day limit) lives in the database; the app only shows the answers.

## Notes
- All activity data is fictional except the board calendar dates and verified observances.
- The demo passwords must be replaced before any real use. Turn off public sign-ups in Supabase Auth settings.
- See `docs/WHATS_NEW.md` for what is built and what is still open.
