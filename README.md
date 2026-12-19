# Pratik Kumar Dash — MERN Stack Portfolio & Admin CMS

Modern dark crimson developer portfolio built with the **MERN stack** (MongoDB, Express.js, React, Node.js), featuring a server-backed **Admin Panel (`/admin`)** to control every element on the site.

## Project Structure

```
my-portfolio/
├── public/        # Preserved original assets + hero-bg.jpg + portrait.png + uploads/
├── client/        # React 19 + Vite 6 + Tailwind CSS v4 + Framer Motion + /admin CMS UI
├── server/        # Express 5 + Mongoose (MongoDB) REST API + JWT/scrypt Admin Auth
└── vercel.json    # Builds client/dist for Vercel hosting
```

## Setup

1. Install dependencies:
   ```bash
   npm run install:all
   ```

2. Configure backend environment:
   Copy `server/.env.example` to `server/.env` and set:
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://...   # or local mongodb://127.0.0.1:27017/pratik_portfolio
   CLIENT_ORIGIN=http://localhost:5173,https://pratikdash.dev
   ADMIN_NAME=Pratik Kumar Dash
   ADMIN_EMAIL=pratikdash9938@gmail.com
   ADMIN_PASSWORD=your-strong-password
   JWT_SECRET=a-long-random-secret-key-at-least-16-chars
   RAZORPAY_KEY_ID=rzp_test_your_key_id
   RAZORPAY_KEY_SECRET=your_razorpay_key_secret
   ```

3. Seed MongoDB (creates `SiteConfig`, `Project`, `Certification`, and `AdminUser`):
   ```bash
   npm run seed
   ```

4. Run locally:
   ```bash
   npm run dev
   ```
   - Portfolio: `http://localhost:5173`
   - Admin Panel: `http://localhost:5173/admin`
   - API Server: `http://localhost:5000`

## Connecting Vercel Frontend (`pratikdash.dev`) to Backend

Deploy `server/` (e.g., on Render or Railway) with the env vars above, then set `VITE_API_URL` in your Vercel project settings to your deployed server URL so `pratikdash.dev` and `pratikdash.dev/admin` communicate directly with your backend.

## API Endpoints

### Public
- `GET /api/health` — API and MongoDB status
- `GET /api/site` — Full site configuration, projects, and certifications
- `GET /api/projects` / `GET /api/certifications` — Individual lists
- `POST /api/contact` — Submit inquiry to MongoDB
- `GET /api/coffee/config` — Public Razorpay configuration status
- `POST /api/coffee/create-order` — Create a Razorpay order (INR)
- `POST /api/coffee/verify` — Verify Razorpay HMAC-SHA256 payment signature

### Auth & Admin (Bearer Token, `role: "admin"`)
- `POST /api/auth/login` — Sign in and receive JWT token
- `GET /api/auth/me` — Verify active admin session
- `GET /api/admin/overview` — Dashboard counts & DB status
- `GET / PUT /api/admin/site` — Read/update Navbar, Hero, Work, About, Section Headings, Contact & Footer
- `GET / POST / PUT /:id / DELETE /:id /api/admin/projects`
- `GET / POST / PUT /:id / DELETE /:id /api/admin/certifications`
- `GET / DELETE /:id /api/admin/messages`
- `GET / DELETE /:id /api/admin/supports` — View & manage Razorpay coffee supporters
- `GET /api/admin/assets` & `POST /api/admin/upload` — Media library & image upload
