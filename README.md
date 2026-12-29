# NakhonFit v2 — Fitness Discovery, Trial Booking & Operations Platform

[![CI](https://img.shields.io/badge/CI-GitHub%20Actions-2088FF?logo=githubactions&logoColor=white)](.github/workflows/ci.yml)
[![Next.js 15](https://img.shields.io/badge/Next.js-15%20App%20Router-000000?logo=nextdotjs)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7%20%2B%20Mongoose-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Auth.js v5](https://img.shields.io/badge/Auth.js-v5%20RBAC-6C47FF)](https://authjs.dev/)

> **Live Demo:** [https://web-app-project-fitness.vercel.app/](https://web-app-project-fitness.vercel.app/)

NakhonFit v2 re-architects a static student gym-listing project into a **production-oriented, full-stack fitness discovery and operations platform** for Nakhon Pathom, Thailand. It features multi-language support (**EN / TH / CN**), geospatial **2dsphere** gym search, interactive **Leaflet** maps, side-by-side gym comparison, QR-backed trial pass booking, a **Partner Portal** for gym owners, an **Admin Moderation & Analytics Console**, and interactive **OpenAPI** documentation.

---

## Resume Highlights

- **Full-Stack TypeScript Architecture:** Built with **Next.js 15 (App Router)**, **React 19**, **Tailwind CSS v4**, and strict **Zod** validation across both client forms and REST API route handlers.
- **NoSQL Hybrid Schema & Geospatial Search:** Designed a **MongoDB + Mongoose** data layer combining embedded localized documents (`th`/`en`/`cn`), membership plans, and GeoJSON `Point` coordinates with a **`2dsphere` index** powering **`$geoNear`** ascending-distance queries and **Aggregation Pipelines** for rating recalculation and analytics.
- **Defense-in-Depth Auth & RBAC:** Implemented **Auth.js v5** (Credentials with `bcryptjs` + optional Google OAuth), Edge middleware route guards, role-based access control (`USER`, `GYM_OWNER`, `ADMIN`), ownership assertions (`assertGymOwnership`), and explicit booking state-machine enforcement.
- **Zero-Friction Local Dev & CI/CD:** Auto-spawns **`mongodb-memory-server`** with idempotent seeding when `MONGODB_URI` is unset locally; ships with **Vitest** unit/integration suites, multi-stage **Docker Compose**, **GitHub Actions CI**, and modern **Vercel** security headers.

---

## System Architecture

```mermaid
flowchart LR
    Client["Browser / Mobile Client<br/>(EN · TH · CN)"] --> MW["Next.js Edge Middleware<br/>(Auth.js v5 Session Guard)"]
    MW --> UI["Next.js 15 App Router Pages<br/>(Public · Account · Partner · Admin)"]
    MW --> API["REST Route Handlers<br/>(/api/** + /api/openapi.json)"]
    API --> Val["Zod Validation<br/>& RBAC / Ownership Guards"]
    Val --> Svc["Domain Services<br/>(Rate Limit · Serializers · QR · Upload)"]
    Svc --> DB["MongoDB 7 + Mongoose<br/>(2dsphere · Compound Indexes · Aggregations)"]
    Svc --> Blob["Image Storage<br/>(Vercel Blob / local /public/uploads)"]
    DB -. "Local Dev / CI Fallback" .-> MMS["mongodb-memory-server<br/>(Idempotent Seed Data)"]
```

---

## Why NoSQL (MongoDB) — Hybrid Schema Design

NakhonFit v2 intentionally chooses **MongoDB** over a purely normalized relational schema because gym listings are naturally **read-heavy, deeply structured, and multilingual**:

| Strategy | Collection / Field | Rationale |
| :--- | :--- | :--- |
| **Embedding** | `Gym.name`, `description`, `address`, `priceLabel` (`{ th, en, cn }`) | Fetches all 3 locales in a single document read without multi-table translation joins. |
| **Embedding** | `Gym.plans[]`, `Gym.amenities[]`, `Gym.openingHours` | Bounded per-gym arrays always rendered together on detail & comparison views. |
| **Referencing** | `Review`, `Favorite`, `TrialBooking` → `gymId` / `userId` | Unbounded, high-write collections that would cause document bloat and write contention if embedded. |
| **Geospatial (`2dsphere`)** | `Gym.location` (GeoJSON `[lng, lat]`) | Native spherical distance filtering and sorting via `$geoNear` without external search infrastructure. |
| **Compound Indexes** | `{ status: 1, startingPrice: 1 }`, `{ status: 1, ratingAvg: -1 }`, `{ gymId: 1, status: 1 }`, `{ userId: 1, createdAt: -1 }` | Keeps catalog filtering, sorting, and owner/member dashboards fast. |
| **Unique Indexes** | `Review { gymId, userId }`, `Favorite { userId, gymId }`, `TrialBooking.bookingCode`, `Gym.slug`, `User.email` | Database-level integrity guaranteeing one review per user per gym and unique QR pass codes (`NF-XXXXXX`). |
| **Aggregation Pipelines** | `recalculateGymRating()` & Analytics routes | Server-side `$match` + `$group` computes exact `ratingAvg` / `reviewsCount`, daily booking trends, district metrics, and top gyms. |

---

## Role Matrix & Booking State Machine

### Access Control Matrix

| Capability | Guest | `USER` (Member) | `GYM_OWNER` (Partner) | `ADMIN` |
| :--- | :---: | :---: | :---: | :---: |
| Browse, search, filter, compare & map approved gyms | ✅ | ✅ | ✅ | ✅ |
| Submit trial pass booking (receives `NF-XXXXXX` QR pass) | ✅ | ✅ | ✅ | ✅ |
| Save favorites & write/edit/delete own reviews | ❌ | ✅ | ✅ | ✅ |
| View personal bookings & profile (`/account`) | ❌ | ✅ | ✅ | ✅ |
| Create/manage own gym listings (`/partner`) | ❌ | ❌ | ✅ (own only) | ✅ (all) |
| Confirm/cancel bookings & QR check-in (`/partner`) | ❌ | ❌ | ✅ (own gyms) | ✅ (all) |
| Approve/reject pending gyms, manage roles & platform analytics (`/admin`) | ❌ | ❌ | ❌ | ✅ |

> Self-registration (`POST /api/auth/register`) strictly accepts `USER` or `GYM_OWNER` and rejects `ADMIN` at both Zod schema and handler levels.

### Trial Booking State Machine

Enforced server-side by `ALLOWED_BOOKING_TRANSITIONS` and `canTransitionBookingStatus(from, to)` in `src/lib/validators/booking.ts`:

```mermaid
stateDiagram-v2
    [*] --> PENDING: Create trial booking (Guest or Member)
    PENDING --> CONFIRMED: Partner / Admin confirms
    PENDING --> CANCELLED: Member / Partner / Admin cancels
    CONFIRMED --> CHECKED_IN: QR / code check-in (NF-XXXXXX)
    CONFIRMED --> CANCELLED: Member / Partner / Admin cancels
    CHECKED_IN --> [*]
    CANCELLED --> [*]
```

---

## v1 → v2 Security Hardening

| Area | Legacy v1 | NakhonFit v2 |
| :--- | :--- | :--- |
| **Credentials & Secrets** | Hardcoded API keys / secrets in repo | Strictly env-driven (`.env.example`); secret scan clean |
| **Authentication** | None / ad-hoc client state | Auth.js v5 JWT sessions + `bcryptjs` password hashing (`select: false`) |
| **Authorization (RBAC)** | No role or ownership checks | Edge middleware + `requireAuth()`, `requireRole()`, `assertGymOwnership()` |
| **Privilege Escalation** | Unvalidated payloads | `registerSchema` blocks `ADMIN`; explicit field allow-lists via Zod |
| **Input & URL Safety** | Unvalidated strings / paths | Strict Zod schemas, `safeImageUrlSchema` blocks `javascript:` URLs, `NF-XXXXXX` regex |
| **Error Handling** | Raw errors leaked to client | Centralized `handleApiError()` maps Zod → `400`, Auth → `401/403`, Mongo `11000` → `409`, unknown → generic `500` |
| **HTTP Security Headers** | Missing | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin` |

---

## Demo Accounts

When seeded (automatically via `mongodb-memory-server` in local dev, or `npm run seed` / `AUTO_SEED=true` with MongoDB):

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| `USER` (Member) | `user@nakhonfit.demo` | `Demo@1234` | Favorites, reviews, personal trial passes (`/account`) |
| `GYM_OWNER` (Partner) | `owner@nakhonfit.demo` | `Demo@1234` | Owns seeded gyms 1–3, confirms bookings & QR check-in (`/partner`) |
| `ADMIN` | `admin@nakhonfit.demo` | `Demo@1234` | Moderates pending gyms, manages users & analytics (`/admin`) |

Seed data includes **5 users**, **17 gyms** (16 real Nakhon Pathom `APPROVED` listings + 1 `PENDING` demo gym for admin moderation), **12 reviews**, **3 favorites**, and **14 trial bookings** spread across the last 14 days.

---

## Quickstart & Deployment

### 1. Local Development (Zero-Config In-Memory DB)

```bash
cp .env.example .env.local
# Set a strong AUTH_SECRET (e.g. openssl rand -base64 32)
npm install
npm run dev
```

With `MONGODB_URI` empty (and `USE_IN_MEMORY_DB=true`), the app automatically launches `mongodb-memory-server` and runs `seedDatabase()` once on first connection.

To seed an external MongoDB instance manually:

```bash
MONGODB_URI=mongodb://localhost:27017/nakhonfit npm run seed
```

### 2. Docker Compose (App + MongoDB 7)

```bash
export AUTH_SECRET=$(openssl rand -base64 32)
docker compose up --build
```

- App: `http://localhost:3000`
- MongoDB 7: `localhost:27017` (persisted in named volume `mongo_data` with healthcheck)

### 3. Vercel + MongoDB Atlas

1. Create a free cluster on **MongoDB Atlas** and allow Vercel network access.
2. Import the repository into **Vercel** (Next.js preset is configured via [`vercel.json`](vercel.json) with security headers).
3. Set environment variables in Vercel Project Settings:
   - `MONGODB_URI` — your Atlas connection string
   - `USE_IN_MEMORY_DB` — `false`
   - `AUTH_SECRET` — generated via `npx auth secret`
   - `AUTH_TRUST_HOST` — `true`
   - `NEXT_PUBLIC_APP_URL` — your production domain
   - _(Optional)_ `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` for Google OAuth
   - _(Optional)_ `BLOB_READ_WRITE_TOKEN` for Vercel Blob image uploads
4. Run `MONGODB_URI="<atlas-uri>" npm run seed` once to populate the initial catalog and demo accounts.

---

## API Documentation

- **Interactive Explorer:** `/api-docs`
- **OpenAPI JSON Spec:** `/api/openapi.json`

Key route groups cover auth (`/api/auth/**`), gym discovery & geospatial search (`/api/gyms`), reviews, favorites, trial bookings & QR check-in, image uploads, partner/admin analytics, and admin moderation.

---

## Testing & CI

Vitest suites live in `src/tests/` and run with Node environment (`vitest.config.ts`):

- [`src/tests/validators.test.ts`](src/tests/validators.test.ts) — Zod validation rules (`registerSchema` blocks `ADMIN`, gym coordinates & localized strings, review bounds, booking payloads, `checkInBookingSchema`, and `canTransitionBookingStatus`).
- [`src/tests/rbac.test.ts`](src/tests/rbac.test.ts) — `AuthError`, `assertGymOwnership`, and `handleApiError` HTTP status mappings (`400`, `401`, `403`, `409`, `500`).
- [`src/tests/db-flows.test.ts`](src/tests/db-flows.test.ts) — Real Mongoose + `mongodb-memory-server` integration tests: idempotent `seedDatabase()`, `2dsphere` `$geoNear` ascending ordering, unique `Review` + `recalculateGymRating()`, guest `TrialBooking` (`userId: null`) + unique `bookingCode` + status persistence, and unique `Favorite`.

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # ESLint (Next.js config)
npm test            # vitest run
npm run build       # Production Next.js build
```

GitHub Actions ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) executes all four checks on every push and pull request to `main` and `feat/*` using Node 22.

> **Note:** On npm v12+, if `esbuild` install scripts are blocked in a restricted environment, run `node node_modules/esbuild/install.js` before `npm test`. If running offline without a cached MongoDB binary, `db-flows.test.ts` gracefully skips with a console warning instead of failing unit tests.

---

## สรุปภาษาไทย (Thai Summary)

**NakhonFit v2** คือแพลตฟอร์มค้นหา เปรียบเทียบ และจองทดลองเล่นฟิตเนสในจังหวัดนครปฐมแบบ Full-Stack ที่พัฒนาต่อยอดจากโปรเจกต์เดิมให้พร้อมใช้งานจริงระดับโปรดักชันและพอร์ตโฟลิโอ:

- **สถาปัตยกรรม:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4 และ MongoDB 7 + Mongoose
- **ฟีเจอร์หลัก:** รองรับ 3 ภาษา (**ไทย / อังกฤษ / จีน**), ค้นหาฟิตเนสใกล้ฉันด้วย **MongoDB `2dsphere` (`$geoNear`)**, แผนที่ **Leaflet**, เปรียบเทียบแพ็กเกจ, จองทดลองเล่นพร้อม **QR Pass (`NF-XXXXXX`)**, พอร์ทัลเจ้าของยิม (`/partner`), ระบบแอดมินตรวจสอบยิมและวิเคราะห์ข้อมูล (`/admin`) พร้อมหน้า **API Docs (`/api-docs`)**
- **ความปลอดภัยและคุณภาพ:** ยืนยันตัวตนด้วย Auth.js v5 (`USER` / `GYM_OWNER` / `ADMIN`), ตรวจสอบข้อมูลด้วย Zod, ควบคุม State Machine ของการจอง, มีชุดทดสอบ **Vitest**, **Docker Compose**, **GitHub Actions CI** และคอนฟิก **Vercel** พร้อม Security Headers
