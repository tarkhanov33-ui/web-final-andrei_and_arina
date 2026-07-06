# 📍 GeoQuest LifeSaver: LoRa Defibrillator Mesh Network

A community-powered mesh network application that routes volunteers to cardiac emergencies using LoRa-enabled defibrillators. Designed for remote areas with no cellular/Wi-Fi coverage.

---

## 🛠️ Prerequisites
* **Node.js** (v18+)
* **Docker Desktop** (running)

---

## 🚀 Quick Start (Windows)
Double-click `start.bat` in the project root. This launcher will:
1. Start PostgreSQL & MongoDB containers.
2. Initialize environment files.
3. Install dependencies, run Prisma migrations, and seed data.
4. Launch both frontend (`http://localhost:3000`) and backend (`http://localhost:4000`).

---

## 💻 Quick Start (Docker - macOS / Linux)
```bash
# 1. Start databases
docker compose up -d

# 2. Setup & start backend
cd backend
cp .env.example .env
npm install
npm run prisma:migrate
npm run seed
npm run dev

# 3. Setup & start frontend (in another terminal)
cd ../frontend
cp .env.local.example .env.local
npm install
npm run dev
```

---

## 🔑 Adding OpenRouteService API Key
To enable real road routing (instead of offline grid-Dijkstra):
1. Register for a free key at [OpenRouteService](https://openrouteservice.org/dev/#/signup).
2. Open **`backend/.env`** and paste your key:
   ```env
   ORS_API_KEY="your_api_key_here"
   ```
3. Restart the backend.

---

## 🔑 Credentials
* **Admin Login:** `micha`
* **Admin Password:** `1234`

---

## ✨ Features & Architecture
* **Frontend:** Next.js (App Router, Tailwind CSS, Hebrew/RTL default).
* **Backend:** Express + TypeScript with JWT silent rotation (Access Token in memory, Refresh Token in HttpOnly cookie).
* **Polyglot Persistence:** PostgreSQL (users + devices via Prisma) & MongoDB (dynamic telemetry `2dsphere` index + editable marketing content).

---

## ⚠️ Known Gaps & Trade-offs
For defense preparation, note these documented details (details in [docs/KNOWN_BUGS.md](file:///c:/Users/User/Claude/Projects/web-final/geoquest-lifesaver/docs/KNOWN_BUGS.md)):
1. **Session Restore:** Recovers access token but not full profile on hard reload (needs a `GET /api/auth/me` endpoint in production).
2. **Admin Loading Flicker:** Briefly flashes "Admin access required" during async token refresh.
3. **Stateless Logout:** Clears refresh cookie but doesn't immediately blacklist access token (active up to 15 min).
4. **Zero Candidates:** Mock SOS might return 0 candidates if the generated incident falls outside the search radius (`SIM_RADIUS_METERS`).
5. **ORS Fallback:** Routes fall back to offline grid-Dijkstra routing if the external OpenRouteService API key is missing or invalid.
6. **Concurrent Edits:** Last-write-wins strategy for marketing content (no optimistic locking).

