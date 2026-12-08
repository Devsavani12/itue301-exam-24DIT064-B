# SwiftParcel — Courier Booking & Tracking System (ITUE301 · Set A)

A full-stack parcel booking, tracking, and hub management platform built with **React (Vite)**, **Express.js**, and **MongoDB (Mongoose)** for the ITUE301 Open-Book Practical Examination.

---

## Project Structure

```text
itue301-exam-24DIT064-B/
├── backend/
│   ├── config/          # MongoDB connection & node-cache instance
│   ├── events/          # Custom Node.js EventEmitter (parcelEvents.js)
│   ├── listeners/       # Async SMS notification listener (notificationListener.js)
│   ├── middleware/      # requestLogger, authGuard, authorize, validateParcel, notFound, errorHandler
│   ├── models/          # Mongoose schemas: Customer, Hub, Parcel
│   ├── routes/          # /api/v1/auth, /api/v1/hubs, /api/v1/parcels
│   ├── utils/           # Server-side charge calculation
│   ├── .env.example     # Backend environment template
│   ├── seed.js          # Seeds 4 hubs (1 non-operational) + default agent user
│   └── server.js        # Express entry point
├── frontend/
│   ├── src/
│   │   ├── api/         # Fetch API client reading VITE_API_URL
│   │   ├── components/  # NavBar, ParcelCard, ProtectedRoute
│   │   ├── context/     # AuthContext (customer, token, role, login, logout)
│   │   ├── pages/       # LoginPage, BookParcelPage, MyParcelsPage, AgentPanel (lazy)
│   │   └── utils/       # Derived charge helper
│   ├── .env.example     # Frontend environment template
│   └── package.json
└── README.md
```

---

## MongoDB Setup Steps

1. Start a local MongoDB instance on `mongodb://127.0.0.1:27017` (or use a MongoDB Atlas connection string).
2. Configure `backend/.env` using `backend/.env.example`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=your_super_secret_jwt_key
   ```
3. Seed initial hubs (3 operational + 1 non-operational) and a default delivery agent (`agent@swiftparcel.in` / `Agent@123`):
   ```bash
   cd backend
   npm run seed
   ```
   *(Alternatively, register a user via `/api/v1/auth/register` and promote them directly in `mongosh`:)*
   ```javascript
   db.customers.updateOne({ email: "agent@swiftparcel.in" }, { $set: { role: "agent" } })
   ```

---

## Run Instructions

### Backend
```bash
cd backend
npm install
cp .env.example .env   # Update MONGO_URI and JWT_SECRET as needed
npm start              # Runs: node server.js
```
The API listens on `http://localhost:5000` with endpoints mounted under `/api/v1/`.

### Frontend
```bash
cd frontend
npm install
cp .env.example .env   # Ensure VITE_API_URL=http://localhost:5000/api/v1
npm run dev            # Starts Vite dev server
npm run build          # Builds production bundle into dist/
```

---

## Task 2: Lazy Loading Bundle-Size Measurement

`AgentPanel` is loaded dynamically via `React.lazy(() => import('./pages/AgentPanel'))` and wrapped in `<Suspense fallback={...}>` inside `frontend/src/App.jsx`.

| Build Variant | Main JS Bundle (`index-*.js`) | Separate `AgentPanel` Chunk | Notes |
| --- | --- | --- | --- |
| Before `React.lazy` (eager import) | `182.62 kB` (`58.40 kB` gzip) | None (bundled in main chunk) | 44 modules transformed |
| After `React.lazy` + `Suspense` | `181.16 kB` (`58.32 kB` gzip) | `2.84 kB` (`1.18 kB` gzip) | 45 modules; `AgentPanel` downloads only when `/agent` is visited |

---

## Task 3: Richardson Maturity Model Assessment

This API reaches **Level 2 (HTTP Verbs & Status Codes)** of the Richardson Maturity Model. It models distinct resource URIs (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and uses semantic HTTP methods (`GET`, `POST`, `PATCH`) with accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without embedding HATEOAS hypermedia links required for Level 3.

---

## Task 5: Cache Performance Evidence (`GET /api/v1/hubs`)

Measured server-side response times from `requestLogger` for 3 cache `MISS` requests (after cache clear/invalidation) and 3 cache `HIT` requests (served from `node-cache` within the 60s TTL):

| Request # | Cache `MISS` (ms) | Cache `HIT` (ms) |
| --- | --- | --- |
| 1 | 17.83 | 0.71 |
| 2 | 3.97 | 1.30 |
| 3 | 3.40 | 0.73 |
| **Average** | **8.40 ms** | **0.91 ms** |

**Interpretation:** Serving `GET /api/v1/hubs` from `node-cache` (`HIT`) is roughly **9× faster** on average (`0.91 ms` vs. `8.40 ms`) because it reads directly from process memory and avoids MongoDB network round-trips and query execution.

*(When testing in Postman, verify `X-Cache: MISS` on the first `GET /api/v1/hubs`, `X-Cache: HIT` on subsequent calls, and `X-Cache: MISS` again after `PATCH /api/v1/hubs/:id` invalidates the `hubs:all` key.)*

---

## Task 5: Multi-Instance Scaling Analysis

Running 3 backend instances behind a load balancer breaks both in-memory `node-cache` and the in-process `EventEmitter` because each instance maintains isolated process memory, violating stateless service design. An agent calling `PATCH /api/v1/hubs/:id` on Instance 1 only invalidates Instance 1's `node-cache`, leaving Instances 2 and 3 serving stale hub availability for up to 60 seconds, while an `EventEmitter` notification queued in memory is lost if that specific instance crashes or restarts before the 2-second delay completes. To make the API stateless and horizontally scalable, replace `node-cache` with a shared distributed cache such as **Redis** (so cache reads and invalidations are consistent across all instances) and replace the in-process `EventEmitter` with a durable external message broker/queue such as **BullMQ (Redis)** or **RabbitMQ** handled by decoupled worker processes.
