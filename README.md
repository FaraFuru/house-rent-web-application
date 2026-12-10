# HouseHunt — House Rent Web Application (MERN Stack)

**Live Demo (Vercel):** https://househunt-app-virid.vercel.app  
**Live Backend API:** https://househunt-api-eta.vercel.app/api/health  

HouseHunt is a full-stack, zero-brokerage house rental and real estate marketplace built on the **MERN Stack** (MongoDB Atlas, Express.js, React 18, Node.js). It streamlines the real estate journey by connecting tenants, verified property owners, and platform administrators through a transparent, end-to-end digital workflow covering intelligent property discovery, virtual tours, booking & digital lease management, direct tenant–owner messaging, post-move maintenance ticketing, and real-time market analytics.

## Key Capabilities & Innovations

- **Three-Role Governance & RBAC**:
  - **Renter / Tenant**: Advanced multi-criteria property search, **Smart Match Score (%)**, **Market Rent Fairness Analyzer** (`Great Deal` / `Fair Market` / `Premium`), saved searches & favorites, 360° virtual tour launcher, booking & tour scheduling, printable **Digital Rental Agreement** with e-sign, direct owner chat, and post-move maintenance ticketing.
  - **Property Owner**: Admin-verified publishing workflow (`ownerStatus`: `pending` → `granted` / `revoked`), full property CRUD with Multer v2 image uploads + cloud HTTPS CDN image URLs (serverless-safe for Vercel), availability controls, booking confirmation (`pending` → `booked` with atomic inventory sync), tenant inbox, maintenance resolution, and **Recharts Portfolio Analytics** with CSV export.
  - **Admin**: Platform governance console with 1-click Owner approval/revocation, global property & booking oversight, **Immutable Audit Activity Log**, support ticket tracking, and platform-wide analytics with CSV export.
- **Security & Data Integrity**: `bcryptjs` password hashing, JWT Bearer authentication, layered `protect` + `authorize` + `requireApprovedOwner` middleware, authoritative server-side rental & deposit pricing, duplicate booking prevention (HTTP 409), and centralized Express error handling.
- **Engineering Rigor & Verification**: Windows MongoDB Atlas SRV DNS resilience (`Server/config/db.js`), idempotent `Server/seed.js`, **15/15 passing automated API integration tests** (`npm test`), 12/12 verified HTTP 200 property images with local SVG fallback, optimized Vite production build (0 errors, 0 warnings), live Vercel deployment, and GitHub Actions CI (`.github/workflows/ci.yml`).

## Repository Structure

```text
├── Client/                    # React 18 + Vite 6 + Tailwind CSS v4 + Recharts (Deployed on Vercel)
│   ├── public/                # Local SVG fallback assets
│   └── src/
│       ├── api/               # Axios client with JWT interceptor
│       ├── components/        # Navbar, Native <dialog>, PropertyCard, Detail/Lease Modals, Chat, Tickets, Charts
│       ├── context/           # AuthContext (session, favorites, saved searches)
│       ├── pages/             # HomePage, AuthPage, RenterDashboard, OwnerDashboard, AdminDashboard
│       └── utils/             # Currency formatting, Smart Match Engine, CSV exporter
├── Server/                    # Node.js ES Modules + Express MVC + Mongoose (Deployed on Vercel)
│   ├── api/                   # Vercel serverless entry point
│   ├── config/                # MongoDB Atlas connection with caching & SRV DNS fix
│   ├── controllers/           # Auth, Property, Booking, Message, Ticket, Admin, Analytics
│   ├── middleware/            # JWT auth, RBAC, Owner Approval guard, Multer v2 uploads, Error handler
│   ├── models/                # User, Property, Booking, Message, SupportTicket, AuditLog
│   ├── routes/                # Modular REST API routers (26+ endpoints)
│   ├── tests/                 # Automated API integration test suite (15/15 passing)
│   ├── seed.js                # Idempotent MongoDB Atlas seeder
│   └── server.js              # Express application entrypoint
├── docs/                      # Formal Project Documentation & Phase-Wise Templates
├── .github/workflows/ci.yml   # Continuous Integration pipeline
├── deliverables/              # Zaby LMS synced deliverable folders
└── tasks/                     # Zaby LMS Work Breakdown Structure (WBS - 45/45 Done)
```

## Quick Start

### 1. Backend Setup (`Server/`)
```bash
cd Server
npm install
cp .env.example .env   # Configure MONGO_URI and JWT_SECRET
npm run seed           # Populate MongoDB Atlas with verified demo data
npm run dev            # Runs Express API at http://localhost:8000
```

### 2. Frontend Setup (`Client/`)
```bash
cd Client
npm install
npm run dev            # Runs React + Vite app at http://localhost:5173
```

### 3. Automated Testing & Production Build Verification
```bash
cd Server && npm test      # 15/15 automated API integration tests passing
cd Client && npm run build # Production Vite build (0 errors, 0 warnings)
```

## Pre-Seeded 1-Click Demo Accounts (`/auth`)

| Role | Name | Email | Password | Notes |
|---|---|---|---|---|
| **Renter** | Ravi Sharma | `ravi@househunt.com` | `Demo@123` | Active lease, messages, and maintenance ticket |
| **Owner (Approved)** | Pravanshu Verma | `owner@househunt.com` | `Demo@123` | Full listing CRUD, bookings, and portfolio charts |
| **Owner (Pending)** | Meera Nair | `pending.owner@househunt.com` | `Demo@123` | Demonstrates Admin approval gating |
| **Admin** | Abhi Kapoor | `admin@househunt.com` | `Admin@123` | Owner approval, global oversight, audit log & charts |

## Documentation & Deliverables

- [Formal Project Documentation](docs/PROJECT_DOCUMENTATION.md)
- [Phase-Wise Execution Templates (Week 1–5)](docs/PHASE_WISE_TEMPLATES.md)
- [GitHub Actions CI Workflow](.github/workflows/ci.yml)

**Status:** completed  
**Domain:** Real Estate  
**Progress:** 100%

---
*Synced from Zaby LMS Capstone Workspace*
