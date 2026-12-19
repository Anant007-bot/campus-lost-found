# Campus Lost & Found

Post a lost or found item once; every new report is scored against open reports on the other side, and likely matches show up under **My matches**. Owners prove ownership with a private detail; an admin approves the handover.

- `backend/`: FastAPI + SQLAlchemy + attribute matcher. The API is served under `/api`.
- `frontend/`: React + Vite
- `api/index.py` + `vercel.json`: Vercel deploy

## Run locally

```
cd backend && pip install -r requirements.txt && ADMIN_PASSWORD=pick-one uvicorn app.main:site --reload
cd frontend && npm install && npm run dev          # http://localhost:5173
```

Locally it uses a SQLite file (`backend/lostfound.db`).

## Deploy free: Vercel + Supabase (no card)

1. **Database.** Any Supabase project works, including one you already use: the app keeps its tables in its own `lostfound` schema (override with `DB_SCHEMA`), separate from `public`. Open the project, **Connect** → **Transaction pooler**, and copy the URI (port 6543). Replace `[YOUR-PASSWORD]` in it with that project's database password.
2. **Site + API.** In Vercel: **Add New → Project**, import this GitHub repo. Leave the framework preset and root directory as they are (`vercel.json` sets the build).
3. Before deploying, add **Environment Variables**:
   - `DATABASE_URL` = the Supabase URI from step 1
   - `ADMIN_PASSWORD` = the password for the Admin page
4. **Deploy.** The app is at the `.vercel.app` URL. Tables are created on the first request.

Notes:
- Supabase pauses a free project after a week with no activity; restore it from the Supabase dashboard.
- Admin is switched off until `ADMIN_PASSWORD` is set.

## Other hosts

`Dockerfile` (port 7860) and `render.yaml` run everything as one service (`uvicorn app.main:site`) on any Docker host or on Render. Both hosts now ask for a paid plan or a card.
