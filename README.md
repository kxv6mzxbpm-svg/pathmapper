# PathMapper — AMR Intelligence Platform

Antibiotic resistance heatmap + clinical decision support for Indian hospitals.
Built with React + Vite (frontend) and Node.js serverless functions (backend), backed by Supabase (PostgreSQL).

---

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 18 + Vite |
| API | Node.js Serverless Functions (Vercel) |
| Database | Supabase (PostgreSQL) |
| Charts | Recharts |
| Hosting | Vercel (free tier) |

---

## Local Development

### 1. Clone / unzip the project

```bash
cd pathmapper
npm install
```

### 2. Set up Supabase (free)

1. Go to [supabase.com](https://supabase.com) → New project
2. Once created, go to **SQL Editor** in the left sidebar
3. Open `supabase/migrations/001_init.sql` from this project
4. Paste the entire contents into the SQL editor and click **Run**
5. This creates all tables and populates them with ICMR 2022 base data

### 3. Get your Supabase keys

Go to your Supabase project → **Settings → API**

You need:
- **Project URL** — looks like `https://abcdefgh.supabase.co`
- **service_role key** — under "Project API keys" (NOT the anon key)

### 4. Create your .env.local file

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```
SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key-here
VITE_API_BASE=
```

### 5. Run locally

```bash
npm run dev
```

Open http://localhost:5173

> **Note:** The API routes (`/api/*`) only run as Vercel serverless functions — they won't work with `npm run dev` alone. For local API testing, install the Vercel CLI:
> ```bash
> npm i -g vercel
> vercel dev
> ```
> Then open http://localhost:3000

---

## Deploy to Vercel (Free)

### Step 1 — Push to GitHub

```bash
git init
git add .
git commit -m "PathMapper initial commit"
```

Create a new repo on GitHub, then:

```bash
git remote add origin https://github.com/YOUR_USERNAME/pathmapper.git
git push -u origin main
```

### Step 2 — Import to Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New Project**
2. Import your GitHub repo
3. Framework preset: **Vite**
4. Build command: `npm run build`
5. Output directory: `dist`

### Step 3 — Add Environment Variables in Vercel

In Vercel project → **Settings → Environment Variables**, add:

| Name | Value |
|---|---|
| `SUPABASE_URL` | `https://YOUR_PROJECT_ID.supabase.co` |
| `SUPABASE_SERVICE_KEY` | `your-service-role-key` |
| `VITE_API_BASE` | *(leave empty)* |

Set these for **Production**, **Preview**, and **Development**.

### Step 4 — Deploy

Click **Deploy**. Done. Your app is live.

---

## API Routes

All routes are Vercel serverless functions in the `/api/` folder.

| Method | Route | Description |
|---|---|---|
| `GET` | `/api/heatmap?pathogen=E.+coli` | Blended resistance for one pathogen |
| `GET` | `/api/heatmap` | All pathogens (grouped) |
| `GET` | `/api/pathogens` | List all pathogens |
| `GET` | `/api/antibiotics` | List all antibiotics |
| `GET` | `/api/prescribe?pathogen=X&site=Y` | Ranked recommendations with live resistance % |
| `GET` | `/api/culture` | Last 50 culture entries |
| `POST` | `/api/culture` | Save a new culture entry |
| `GET` | `/api/trends` | Pathogen counts + weekly trends + AB comparison |

### POST /api/culture body format

```json
{
  "patientId": "PT-2024-001",
  "pathogenName": "E. coli",
  "infectionSite": "UTI",
  "ward": "Medicine Ward 2",
  "results": {
    "Ampicillin": "R",
    "Ciprofloxacin": "R",
    "Meropenem": "S",
    "Amikacin": "S"
  }
}
```

---

## Database Schema

```
pathogens          — 6 pathogens (ICMR standard)
antibiotics        — 15 antibiotics with class info
base_resistance    — ICMR 2022 % resistant per pathogen/antibiotic
culture_entries    — Each logged culture report
culture_results    — S/I/R per antibiotic per culture entry
blended_resistance — VIEW: 60/40 blend of local + ICMR base data
```

---

## Resistance Blending Formula

Once local data is entered, the system blends it with ICMR 2022 base rates:

```
weight = min(local_count / 10, 0.6)   ← max 60% local weight at 10+ entries
blended = (local_rate × weight) + (base_rate × (1 - weight))
```

This means the system starts fully ICMR-based and gradually shifts toward local hospital data as more culture reports are logged.
