# Doctor On Click — MERN Stack

Converted from the Spring Boot + Thymeleaf + MySQL portal (`doctoronclick-v3`) and static prototype into a full-stack **MongoDB + Express + React + Node.js** application.

## Project Structure

- `server/` — Node.js + Express REST API + Mongoose models + JWT cookie authentication + Free Health Chat endpoint
- `client/` — React 19 + Vite + React Router frontend

## Prerequisites

- Node.js 20+ (`npm.cmd` if PowerShell blocks `npm.ps1`)
- MongoDB running locally (`mongodb://127.0.0.1:27017/doctoronclick`) or a MongoDB Atlas connection string

## Setup

1. Install dependencies:
   ```bash
   npm run install:all
   npm install
   ```

2. Create `server/.env` from `server/.env.example`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/doctoronclick
   JWT_SECRET=your-long-random-secret
   CLIENT_ORIGIN=http://localhost:5173
   NODE_ENV=development
   ```

3. (Optional) Seed sample doctor accounts:
   ```bash
   npm run seed
   ```

4. Run both backend and frontend in development:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000/api`

## Scripts

- `npm run dev` — Start Express API (`:5000`) and Vite React dev server (`:5173`) together
- `npm run build` — Build React production bundle to `client/dist`
- `npm start` — Run Express server (serves `client/dist` when `NODE_ENV=production`)
- `npm test` — Run backend API integration tests (uses `mongodb-memory-server`)
- `npm run seed` — Insert sample doctor accounts into MongoDB
