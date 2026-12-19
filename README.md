# Pratik Kumar Dash — MERN Portfolio (3-Folder Deployment)

Split into 3 independent deployable apps:

```
my-portfolio/
├── backend/     # Express 5 + MongoDB + JWT Auth + Razorpay API
├── frontend/    # Public Portfolio (React 19 + Vite 6 + Tailwind v4)
├── admin/       # Standalone Admin Panel CMS (React 19 + Vite 6 + Tailwind v4)
└── public/      # Shared static assets + hero-bg.jpg + portrait.png + uploads/
```

## Local Development

```bash
npm run install:all   # Installs root, backend, frontend, and admin deps
npm run dev           # Starts all 3 apps together
```

- **Backend API:** `http://localhost:5000`
- **Frontend Portfolio:** `http://localhost:5173`
- **Admin Panel:** `http://localhost:5174`

## Deployment

### 1. `backend/` (Render / Railway / VPS)
- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Environment variables (see `backend/.env.example`):
  `MONGODB_URI`, `CLIENT_ORIGIN`, `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `JWT_SECRET`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`

### 2. `frontend/` (Vercel — e.g. `pratikdash.dev`)
- Root `vercel.json` builds `frontend/` → `frontend/dist` automatically.
- Optional env vars:
  - `VITE_API_URL=https://your-backend-url`
  - `VITE_ADMIN_URL=https://admin.pratikdash.dev`

### 3. `admin/` (Separate Vercel project — e.g. `admin.pratikdash.dev`)
- Root directory: `admin`
- Build command: `npm run build` (`admin/vercel.json` included)
- Env vars:
  - `VITE_API_URL=https://your-backend-url`
  - `VITE_SITE_URL=https://pratikdash.dev`
