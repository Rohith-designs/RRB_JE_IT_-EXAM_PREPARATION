# StudyPro — RRB JE-IT Exam Planner

## Overview
StudyPro is a modern study planner for exam preparation, built with React, Vite, Tailwind CSS, and Supabase. It brings a full dashboard experience with user authentication, study resources, personalized task tracking, notes, calendar planning, and a login streak feature.

## 🚀 Features
- Supabase authentication (Sign up, Sign in, Sign out)
- Protected authenticated dashboard with routing
- Sidebar navigation:
  - Dashboard summary
  - Resource Manager
  - Study Calendar
  - Task Manager
  - Notes
- Login streak maintenance (`profiles.login_streak` updates every login day)
- Real-time toasts notifications
- Responsive UI powered by Shadcn components and Tailwind

## 📁 Repository Structure
- `src/App.tsx` — app root + routing + authentication guard
- `src/pages` — `Index.tsx` (main dashboard navigator), `Auth.tsx` (login/signup), `NotFound.tsx`
- `src/contexts/AuthContext.tsx` — Supabase auth state + login streak update logic
- `src/components/` — UI modules: `Sidebar`, `Dashboard`, `ResourceManager`, `StudyCalendar`, `TaskManager`, `NotesSection`, `SupabaseSetupNotice`
- `src/integrations/supabase/client.ts` — Supabase client initializer
- `src/lib/loginStreak.ts` — login streak update helper
- `supabase/schema.sql` + `supabase/migrations/` — database schema and migrations

## 🛠️ Prerequisites
- Node.js 20+ (recommended)
- Bun / npm / yarn
- Supabase project with:
  - Auth enabled
  - `profiles` table with `id`, `email`, `full_name`, `last_login_date`, `login_streak`, `updated_at`
  - `.env` values in `vite.config.ts` (or CLI env) for `SUPABASE_URL` and `SUPABASE_ANON_KEY`

## ⚙️ Setup (local)
1. Clone:
   `git clone git remote add origin https://github.com/Rohith-designs/RRB_JE_IT_-EXAM_PREPARATION.git`
2. Change directory:
   `cd exam-planner` (or your cloned folder)
3. Install dependencies:
   `bun install` (or `npm install` / `yarn install`)
4. Create env file (or fill in your environment variables):
   - `VITE_SUPABASE_URL=<your-supabase-url>`
   - `VITE_SUPABASE_ANON_KEY=<your-supabase-anon-key>`
5. Run:
   `bun run dev` (or `npm run dev` / `yarn dev`)
6. Open `http://localhost:5173`

## 🔧 Scripts
- `dev` — start Vite dev server
- `build` — create production bundle
- `preview` — preview production build
- `lint` — ESLint check

## 🧩 Supabase Schema
The project uses a `profiles` table, including these fields:
- `id` (UUID, primary key)
- `full_name` (text)
- `login_streak` (integer)
- `last_login_date` (timestamp)
- `updated_at` (timestamp)

Migration file in `supabase/migrations/add_login_streak_to_profiles.sql` adds streak fields.

## 📌 Auth flow
- Unauthenticated users redirected to `/auth`
- New user sign-up also persists `full_name` to Supabase metadata
- Existing users use email + password
- Logout from sidebar

## ✅ What’s special
- Clean multi-section productivity app tailored for exam planners
- Supabase login streak computation in `src/lib/loginStreak.ts`
- dashboard + resource/task/note caloric tracking UI

## 🛠️ Testing & validation
1. Sign up and log in
2. Add tasks/resources/notes in each section
3. Verify calendar items persist
4. Check `profiles` row updates for `login_streak` after daily login

## 📚 Future improvements
- Drag-and-drop schedule planner
- notification reminders and push alerts
- CSV export/import for tasks/notes
- role-based access or multi-user sharing

## 🧾 Credits
- Auth + profile logic integrated via Supabase
- UI components built with Shadcn & Radix
- Real-time feedback via Sonner toast

---

> Developed by Rohith Adaka (Rohith-designs)

