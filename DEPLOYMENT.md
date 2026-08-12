# Deploying Mini ERP/CRM

This is a 3-piece deploy: a Postgres database, the Node/Express backend, and the
React (Vite) frontend. A free-tier setup looks like this:

- **Database:** [Neon](https://neon.tech) or [Supabase](https://supabase.com) (free Postgres)
- **Backend:** [Render](https://render.com) (free Node web service)
- **Frontend:** [Vercel](https://vercel.com) or [Netlify](https://netlify.com)

You can swap any of these for your preferred host — the steps are the same shape
everywhere (set env vars, point build command at the right folder).

## 0. Before you deploy — read this

- `node_modules` folders were removed from this package on purpose. Never ship
  `node_modules` — it's platform-specific (this project's zip only had Windows
  binaries for a couple of native tools, which silently breaks builds on Linux
  deploy hosts). Every host below runs its own `npm install`.
- The API is now protected with JWT auth. Every `/api/*` route except
  `/api/auth/register` and `/api/auth/login` requires a valid token. The
  **first person to register becomes an admin**; everyone after is a regular
  user (there's no permission difference between the two yet — it's just
  recorded on the account for future use). Register your own account first
  thing after deploying, before sharing the URL with anyone.
- Rotate the database password in `backend/.env` before reusing it anywhere
  public — it's a local dev file, but treat any password that's touched a
  chat/zip as burned.

## 1. Create the database

1. Create a free Postgres instance on Neon or Supabase.
2. Copy the connection string it gives you (looks like
   `postgres://user:password@host:5432/dbname?sslmode=require`).
3. Run the schema against it:
   ```bash
   psql "<your-connection-string>" -f backend/schema.sql
   ```
   (No `psql` installed? Neon and Supabase both have a SQL editor in their
   web dashboard — paste the contents of `backend/schema.sql` there instead.)

## 2. Deploy the backend (Render)

1. Push this project to a GitHub repo (see step 4 below if you haven't yet).
2. On Render: **New → Web Service** → connect the repo.
3. Settings:
   - **Root directory:** `backend`
   - **Build command:** `npm install && npm run build`
   - **Start command:** `npm start`
4. Add environment variables (Render dashboard → Environment):
   - `DATABASE_URL` = the connection string from step 1
   - `DB_SSL` = `true`
   - `JWT_SECRET` = any long random string
   - `CORS_ORIGIN` = leave blank for now, come back and set it after step 3
5. Deploy. Once live, note the URL Render gives you, e.g.
   `https://mini-erp-backend.onrender.com`. Visit it — you should see
   `{"message":"Mini ERP Backend is running!"}`.

## 3. Deploy the frontend (Vercel)

1. On Vercel: **New Project** → import the same repo.
2. Settings:
   - **Root directory:** `frontend`
   - **Build command:** `npm run build` (default is fine)
   - **Output directory:** `dist` (default is fine)
3. Add environment variable:
   - `VITE_API_URL` = your Render backend URL from step 2 (no trailing slash)
4. Deploy. Note the URL Vercel gives you, e.g. `https://mini-erp.vercel.app`.

## 4. Lock down CORS

Go back to Render → your backend service → Environment, and set:
- `CORS_ORIGIN` = your Vercel URL from step 3

Redeploy the backend so it only accepts requests from your actual frontend.

## 5. Push to GitHub (if you haven't)

```bash
cd mini-erp-crm
git add .
git commit -m "Prepare for deployment"
git remote add origin <your-empty-github-repo-url>
git push -u origin master
```

## Local development (unchanged)

```bash
# backend
cd backend
npm install
cp .env.example .env   # fill in local DB creds
npm run dev

# frontend, in a second terminal
cd frontend
npm install
npm run dev
```

Open the frontend URL, click **Register**, and create your first account —
it becomes the admin automatically.
