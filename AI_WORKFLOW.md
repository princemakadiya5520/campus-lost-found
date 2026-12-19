# AI Tools & Prompt Engineering Workflow

This document captures how AI-assisted engineering was applied while building and verifying the **Campus Lost & Found Portal** across all four evaluation areas: prompt engineering, code generation, debugging, and verification.

---

## 1. Prompt Engineering

### Comparing a Weak Prompt vs. a Structured Prompt

**Before (vague):**
> create a lost and found website in react express mongodb with search and delete

**After (clear role, context, constraints, and expected output):**
> **Role**: Full-stack MERN engineer.
> **Context**: Build a Campus Lost & Found portal for college students to report lost/found items, search by item name, and remove returned items.
> **Stack**: React (Vite), Express, MongoDB with Mongoose.
> **Requirements**:
> 1. Form with `itemName`, `description`, `location`, `date`, and `type` (`lost` / `found`) plus inline validation and success/error banners.
> 2. REST API: `GET /api/items?search=&type=`, `GET /api/items/:id`, `POST /api/items`, `DELETE /api/items/:id`, and `GET /api/health`.
> 3. Mongoose schema with trimming, length bounds, enum validation, future-date rejection, and indexes.
> 4. Display reports in card or table view with item name, type, location, date, and a confirmation modal before deleting.
> 5. Include production deployment config (`render.yaml`, `client/vercel.json`, `.env.example`, and MongoDB Atlas instructions).
> **Expected Output**: Modular project structure, runnable scripts, and automated tests for validation/error handling.

---

## 2. AI-Assisted Code Generation

| Layer | Files Generated | Key Design Decisions |
| --- | --- | --- |
| **MongoDB / Mongoose** | `server/src/models/Item.js`, `server/src/seed.js` | Enforced `enum: ['lost', 'found']`, `trim`, `minlength`/`maxlength`, safe future-date check (+24h UTC buffer), and indexes on `itemName` and `{ type, date, createdAt }`. |
| **Express REST API** | `server/src/routes/items.js`, `server/src/utils/validators.js`, `server/src/middleware/errorHandler.js`, `server/src/index.js` | Separated route handlers, pure validator helpers, and centralized JSON error mapping. Added MongoDB aggregation for `total` / `lost` / `found` counts. |
| **React Frontend** | `client/src/App.jsx`, `client/src/api/itemsApi.js`, `client/src/components/*.jsx`, `client/src/index.css` | Split UI into focused components (`Header`, `ReportForm`, `SearchFilterBar`, `ItemCard`, `ItemList`, `ConfirmModal`, `AlertBanner`) with accessible labels, keyboard `Escape` modal dismissal, and responsive CSS. |
| **Deployment** | `render.yaml`, `client/vercel.json`, `README.md` | Enabled single-service Render deployment (Express serves `client/dist`) as well as split Vercel + Render hosting. |

---

## 3. AI-Based Debugging & Problem Solving

Real issues identified and resolved during development:

1. **PowerShell execution policy blocking `npm`**
   - *Symptom*: `npm : File C:\Program Files\nodejs\npm.ps1 cannot be loaded because running scripts is disabled on this system.`
   - *Root Cause*: Windows PowerShell defaults to blocking unsigned `.ps1` shim scripts.
   - *Fix*: Used `npm.cmd` (or Command Prompt / Git Bash) and documented the note in `README.md`.

2. **CORS rejection returning HTTP `500` instead of `403`**
   - *Symptom*: In `server/src/index.js`, `callback(new Error(...))` passed an error without a `.status` property to `errorHandler`, which defaulted to `500 Internal Server Error`.
   - *Fix*: Assigned `corsError.status = 403` before invoking `callback(corsError)` so unauthorized origins receive a proper `403`.

3. **Regex injection / crash risk in MongoDB search**
   - *Issue*: Directly passing user search text into `{ $regex: req.query.search, $options: 'i' }` crashes on unclosed brackets like `(` or `[` and risks ReDoS.
   - *Fix*: Extracted `escapeRegex()` into `server/src/utils/validators.js` and applied it alongside a 100-char cap and `typeof search === 'string'` check (preventing HTTP parameter-pollution crashes when arrays are sent).

4. **Timezone day-shift and rollover dates (`2026-02-31`)**
   - *Issue*: Passing `YYYY-MM-DD` directly to `new Date()` can shift the displayed date backward in negative UTC offsets, and JS silently rolls `2026-02-31` into March.
   - *Fix*: Built `parseReportDate()` to parse `YYYY-MM-DD` strictly at `12:00:00Z` and reject calendar rollovers.

5. **Stale search/filter race condition in React**
   - *Issue*: Rapidly changing search text or filter tabs could cause an older, slower `fetchItems()` response to overwrite newer results.
   - *Fix*: Added `AbortController` support in `client/src/api/itemsApi.js` and managed the active request via `activeRequestRef` in `client/src/App.jsx`, cleanly ignoring `AbortError`.

6. **Offline environment blocking `npm install`**
   - *Symptom*: `npm.cmd install` stalled silently without creating `node_modules`.
   - *Diagnosis*: Checked connectivity and ran a timed Node `fetch()` against `https://registry.npmjs.org/express/latest`, revealing `ENOTFOUND registry.npmjs.org` (offline / no DNS in the build environment).
   - *Action*: Stopped hung installs, verified local MongoDB port `127.0.0.1:27017` is reachable, verified JS syntax and imports across the whole project, and added zero-dependency unit tests using Node's built-in `node:test`.

---

## 4. AI Output Verification & Improvement

### Automated Checks Completed Locally
- **Syntax checks (`node --check`)**: Passed for all 5 backend files in `server/src/` and plain JS modules in `client/src/` (`itemsApi.js`, `date.js`).
- **Import integrity check**: Verified every relative `import` path resolves to an existing file in both `server/` and `client/src/`.
- **Local MongoDB check**: Confirmed `127.0.0.1:27017` is running and accepting TCP connections.
- **Unit tests (`node --test` in `server/`)**: **7/7 passed**:
  1. `escapeRegex` safely escapes regex metacharacters.
  2. `parseReportDate` parses `YYYY-MM-DD` at UTC noon.
  3. `parseReportDate` rejects rollover (`2026-02-31`), invalid months (`2026-13-01`), empty, and non-date values.
  4. `errorHandler` maps Mongoose `ValidationError` to HTTP `400` with per-field errors.
  5. `errorHandler` maps `CastError` (`ObjectId`) to HTTP `400`.
  6. `errorHandler` preserves custom `err.status` (e.g., CORS `403`).
  7. `notFoundHandler` returns HTTP `404` JSON.

### Remaining Verification Once Online
Because `registry.npmjs.org` was unreachable during generation, run these commands once internet access is available:
```bash
npm.cmd run install:all
npm.cmd --prefix server run seed
npm.cmd run build
npm.cmd start
```
Then test in a browser at `http://localhost:5000`:
- Submit a form with empty fields and verify inline validation errors appear.
- Submit a valid Lost item and a valid Found item and verify success banners and header counters update.
- Search by partial item name (including characters like `(` or `[`) and toggle Cards vs. Table view.
- Filter by `All`, `Lost`, and `Found`.
- Click **Remove Report**, cancel with `Escape`, then confirm deletion and verify it disappears after page refresh.
