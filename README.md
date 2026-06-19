# TaskFlow

A simple, fast personal task tracker. Sign up with email and password, then create,
organize, and complete your tasks. Every user only ever sees their own data, enforced
at the database level with Postgres Row Level Security.

TaskFlow is built to run entirely on free tiers: **Supabase free tier** for the
database and auth, and **Vercel free (Hobby) tier** for the frontend.

## Features

- Email + password authentication (Supabase Auth)
- Create, edit, complete, and delete tasks
- Per-task title, description, due date, and priority (low / medium / high)
- Filter by completion status
- Private by default: RLS ensures users can only read and write their own rows
- Automatic profile creation on sign up
- `updated_at` automatically maintained on every task update

## Tech stack

- **Frontend:** React + Vite + Tailwind CSS
- **Routing:** React Router (client-side / SPA)
- **Backend:** Supabase (Postgres + Auth)
- **Hosting:** Vercel (frontend) + Supabase (database/auth)

## Scripts

| Command           | Description                                  |
| ----------------- | -------------------------------------------- |
| `npm run dev`     | Start the Vite dev server (local)            |
| `npm run build`   | Build the production bundle into `dist/`      |
| `npm run preview` | Preview the production build locally          |

## Local setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project (free tier is fine).
2. Choose a strong database password and a region near you.

### 3. Run the database schema

1. In the Supabase dashboard, open **SQL Editor -> New query**.
2. Copy the entire contents of [`supabase/schema.sql`](supabase/schema.sql) and run it.
3. This creates the `profiles` and `tasks` tables, indexes, RLS policies, and the
   triggers that auto-create a profile and keep `updated_at` fresh. The script is
   idempotent, so it is safe to re-run.

### 4. Enable email auth

1. Go to **Authentication -> Providers** and make sure **Email** is enabled.
2. For quick local testing you may disable "Confirm email" under
   **Authentication -> Providers -> Email** (or check your inbox for the
   confirmation link if it stays enabled).

### 5. Configure environment variables

1. Copy the example file:

   ```bash
   cp .env.example .env
   ```

2. Fill in the values from **Project Settings -> API**:

   - `VITE_SUPABASE_URL` = your **Project URL**
   - `VITE_SUPABASE_ANON_KEY` = your **anon / public** API key

   Only the anon (public) key goes in the frontend. Never expose the `service_role` key.

### 6. Run the app

```bash
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

## How RLS keeps data private

Row Level Security is enabled on both `profiles` and `tasks`. The policies compare
`auth.uid()` (the authenticated user's id, derived from their JWT) against the row's
owner column:

- `tasks`: `auth.uid() = user_id`
- `profiles`: `auth.uid() = id`

Because the policies are enforced inside Postgres, even though the frontend uses the
public anon key, a logged-in user can only `SELECT`, `INSERT`, `UPDATE`, or `DELETE`
their own rows. There is no way for one user to read or modify another user's tasks,
regardless of what the client sends.

When a new user signs up, the `handle_new_user` trigger on `auth.users` automatically
inserts a matching row into `profiles`.

## Deploying to Vercel

The repo includes [`vercel.json`](vercel.json), which configures the Vite build and a
SPA rewrite so React Router deep links (e.g. `/tasks/123`) resolve to `index.html`
instead of 404ing.

1. Push the project to a Git provider (GitHub, GitLab, or Bitbucket).
2. In [vercel.com](https://vercel.com), click **Add New -> Project** and import the repo.
3. Vercel auto-detects Vite. Confirm:
   - **Build command:** `npm run build`
   - **Output directory:** `dist`
4. Add environment variables under **Settings -> Environment Variables** (set them for
   Production, Preview, and Development):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Click **Deploy**.
6. After the first deploy, add your Vercel domain to Supabase under
   **Authentication -> URL Configuration -> Site URL / Redirect URLs** so auth
   redirects work in production.

Any future push to the connected branch triggers an automatic redeploy.

## Free-tier notes

- **Supabase free tier** includes Postgres, Auth, and generous request limits suitable
  for personal use. Projects may pause after a period of inactivity; just open the
  dashboard to resume.
- **Vercel Hobby tier** covers static SPA hosting and automatic deploys for personal
  projects at no cost.

Both tiers are more than enough to run TaskFlow for yourself or a small group.
