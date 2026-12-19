# Pratik Kumar Dash — MERN Stack Portfolio

Modern dark crimson developer portfolio built with the **MERN stack** (MongoDB, Express.js, React, Node.js).

## Project Structure

```
my-portfolio/
├── public/        # Preserved original assets + hero-bg.jpg + transparent portrait.png
├── client/        # React 19 + Vite 6 + Tailwind CSS v4 + Framer Motion
├── server/        # Express 5 + Mongoose (MongoDB) REST API
└── package.json   # Root scripts to install, run, and build both apps
```

## Setup

1. Install dependencies:
   ```bash
   npm run install:all
   ```

2. Configure backend environment (optional if running with fallback data):
   Copy `server/.env.example` to `server/.env` and set your `MONGODB_URI`.

3. Seed MongoDB (once connected):
   ```bash
   npm run seed
   ```

4. Start client + server together:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`
   - Health check: `http://localhost:5000/api/health`

## Production Build

```bash
npm run build
npm run start
```
The Express server serves the built React app from `client/dist`.

## API Endpoints

- `GET /api/health` — API and MongoDB connection status
- `GET /api/projects` — List projects (from MongoDB, or fallback seed data if offline)
- `POST /api/projects` — Create a project (requires connected MongoDB)
- `GET /api/certifications` — List certifications
- `POST /api/contact` — Validate and persist contact form inquiries
