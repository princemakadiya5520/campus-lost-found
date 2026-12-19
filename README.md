# Campus Lost & Found Portal

A full-stack college **Lost & Found Portal** built with **React (Vite)**, **Express**, and **MongoDB (Mongoose)**. Students can report lost or found items, search and filter reports by item name and type, switch between card and table views, and remove reports once an item is returned.

## Features

- **Report Form (`lost` / `found`)**: Item name, description, location, date, and report type with inline client-side validation and server-side Mongoose validation.
- **MongoDB Persistence**: Mongoose schema with trimming, length constraints, enum check (`lost` / `found`), date validation, timestamps, and indexes.
- **Live Search & Filtering**: Search reports by item name (case-insensitive, regex-escaped on the server to prevent crashes or ReDoS) and filter by `All`, `Lost`, or `Found`.
- **Card & Table Views**: Toggle cleanly between responsive cards and a structured table showing item name, type, location, and date.
- **Safe Delete Workflow**: Confirmation modal before removing a returned or obsolete report from MongoDB.
- **Clear Feedback**: Accessible success/error alert banners and empty/loading/error states.
- **Production-Ready Deployment**: Express serves the built React app (`client/dist`) in single-service deployments, plus `render.yaml` and `client/vercel.json` for split hosting.

## Project Structure

```text
campus-lost-found/
├── package.json              # Root scripts (install, build, start)
├── render.yaml               # Render Blueprint config (single-service deploy)
├── README.md
├── AI_WORKFLOW.md            # Prompt engineering, AI codegen, debugging & verification log
├── server/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── index.js          # Express server, CORS, static SPA fallback, MongoDB connect
│       ├── seed.js           # Optional sample campus items seeder
│       ├── models/Item.js    # Mongoose schema & validation
│       ├── routes/items.js   # REST API routes
│       └── middleware/errorHandler.js
└── client/
    ├── index.html
    ├── package.json
    ├── vite.config.js        # Dev proxy (/api -> http://localhost:5000)
    ├── vercel.json           # SPA rewrite rules if deployed separately on Vercel
    └── src/
        ├── App.jsx
        ├── index.css
        ├── api/itemsApi.js
        ├── utils/date.js
        └── components/
            ├── Header.jsx
            ├── AlertBanner.jsx
            ├── ReportForm.jsx
            ├── SearchFilterBar.jsx
            ├── ItemCard.jsx
            ├── ItemList.jsx
            └── ConfirmModal.jsx
```

## REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Server and MongoDB connection health check |
| `GET` | `/api/items?search=&type=` | Fetch all reports (optional `search` by item name and `type=lost\|found`) plus counts |
| `GET` | `/api/items/:id` | Fetch a single report by MongoDB ID |
| `POST` | `/api/items` | Create a new lost or found item report |
| `DELETE` | `/api/items/:id` | Delete a report when returned or no longer needed |

### Example `POST /api/items` Payload

```json
{
  "itemName": "Blue Hydro Flask Bottle",
  "description": "32oz matte navy bottle with a mountain sticker near the bottom.",
  "location": "Central Library, 2nd Floor",
  "date": "2026-12-17",
  "type": "lost"
}
```

## Local Setup

### Prerequisites
- Node.js 18+ (tested with Node 24)
- MongoDB running locally (`mongodb://127.0.0.1:27017`) **or** a MongoDB Atlas connection string

### 1. Install dependencies
```bash
npm run install:all
```

### 2. Configure environment variables
Copy `server/.env.example` to `server/.env` and update `MONGODB_URI` if needed:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/campus_lost_found
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

### 3. (Optional) Seed sample campus reports
```bash
npm --prefix server run seed
```

### 4. Run in development
Start the backend and frontend in two terminals:
```bash
# Terminal 1
npm run dev:server

# Terminal 2
npm run dev:client
```
Open `http://localhost:5173`. Vite proxies `/api/*` requests to `http://localhost:5000`.

### 5. Build and run in production mode locally
```bash
npm run build
npm start
```
Express serves both the API and the built React frontend on `http://localhost:5000`.

## Deploying Online

### Step 1: Create a Free MongoDB Atlas Database
1. Sign up at [MongoDB Atlas](https://www.mongodb.com/atlas) and create a free **M0** cluster.
2. Under **Database Access**, create a database user with a username and password.
3. Under **Network Access**, allow access from your host (or `0.0.0.0/0` for cloud hosts with dynamic IPs).
4. Copy the connection string:
   ```text
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/campus_lost_found?retryWrites=true&w=majority
   ```

### Step 2 (Option A — Easiest): Single-Service Deploy on Render
This repository includes [`render.yaml`](./render.yaml) so Express serves both the REST API and the React build from one URL.
1. Push this project to a GitHub repository.
2. Go to [Render](https://render.com) → **New +** → **Blueprint** (or **Web Service**).
3. Select the repository. Render reads `render.yaml` automatically:
   - **Build Command**: `npm run install:all && npm run build`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
4. Set environment variable:
   - `MONGODB_URI` = your MongoDB Atlas connection string
   - Leave `CLIENT_ORIGIN` empty (same-origin) or set to your deployed URL.
5. Deploy and open the live `https://*.onrender.com` URL.

### Step 2 (Option B — Split Hosting): Backend on Render + Frontend on Vercel
1. Deploy `server/` on Render (Root Directory: `server`, Build: `npm install`, Start: `npm start`, env `MONGODB_URI`).
2. Import the repo in [Vercel](https://vercel.com) with Root Directory: `client` (uses `client/vercel.json`).
3. Set Vercel env var `VITE_API_URL` = your Render backend URL (e.g., `https://campus-lost-found-api.onrender.com`).
4. Set Render env var `CLIENT_ORIGIN` = your Vercel frontend URL (e.g., `https://campus-lost-found.vercel.app`).

> **Note for Windows PowerShell**: If script execution is disabled (`npm.ps1 cannot be loaded`), run `npm.cmd` instead of `npm`.
