# HouseHunt — House Rent Web Application
## Formal Project Documentation

**Project Title:** HouseHunt — Zero-Brokerage House Rent & Real Estate Web Application  
**Domain:** Real Estate & Property Technology (PropTech)  
**Technology Stack:** MongoDB Atlas, Express.js (ES Modules), React 18 (Vite), Node.js, Tailwind CSS v4, Recharts  
**Repository:** `https://github.com/FaraFuru/house-rent-web-application`  

---

## 1. Executive Summary & Problem Statement

Finding a reliable rental property is traditionally fragmented, opaque, and costly. Tenants face outdated listings, high brokerage commissions (often equal to one month's rent), hidden locality pricing, and disjointed post-move communication. Meanwhile, property owners lack a centralized platform to publish verified listings, evaluate booking inquiries, issue digital rental summaries, and resolve maintenance requests efficiently.

**HouseHunt** solves these pain points through a secure, full-stack MERN digital marketplace with three structured user roles (**Renter**, **Property Owner**, and **Admin**). It eliminates broker intermediaries while delivering data-driven transparency: real-time market rent fairness badges, personalized Smart Match scoring, 360° virtual tours, direct tenant–owner messaging, printable e-signable digital rental agreements, post-move maintenance ticketing, and interactive Recharts market analytics.

---

## 2. Project Objectives & Learning Outcomes Alignment

| Objective | Implementation in HouseHunt |
|---|---|
| End-to-end rental workflow | Discovery → Smart Match → Tour/Booking → Owner Approval → Digital Lease → Direct Chat → Maintenance Ticket |
| Full-stack MERN architecture | Modular `Client/` (React 18 + Vite + Tailwind CSS v4) and `Server/` (Express MVC + Mongoose ODM) |
| Responsive, accessible UI | Native `<dialog>` modals, semantic `<search>`, container-query responsive tables, WCAG focus indicators |
| RESTful API design | 7 modular Express routers exposing 26+ JSON & multipart endpoints with centralized error handling |
| Cloud NoSQL database design | 6 normalized MongoDB Atlas collections (`users`, `properties`, `bookings`, `messages`, `supporttickets`, `auditlogs`) |
| Authentication & RBAC | `bcryptjs` password hashing, JWT Bearer auth, role guards (`authorize`), and Owner approval gate (`requireApprovedOwner`) |
| Advanced search & filtering | Full-text query, city, property type, ad type, furnishing, rent ceiling, bedrooms, multi-amenity tags, sorting, and Saved Searches |
| Listing, booking & messaging | Owner CRUD + Multer upload, automatic property availability sync on booking confirmation, threaded Tenant–Owner chat |
| Validation & security | Authoritative server-side rent/deposit calculation, duplicate booking guard (HTTP 409), Mongoose schema validation |
| Performance & scalability | Indexed MongoDB queries, cached serverless-ready connection pool, Vite manual-chunk code splitting |
| Deployment & CI/CD | Vercel serverless adapter (`Server/api/index.js`, `vercel.json`), `.env.example`, GitHub Actions workflow (`.github/workflows/ci.yml`) |
| Quality assurance | 15 automated end-to-end API integration tests (`npm test`), HTTP 200 image audit, 0-error production build |

---

## 3. System Requirements

### 3.1 Software Requirements
- **Runtime:** Node.js v18+ (verified on Node.js v24.16.0) & npm v9+
- **Frontend:** React 18.3, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), React Router DOM v6, Axios, Recharts, Lucide React, React Hot Toast
- **Backend:** Express.js v4.21, Mongoose v8.10, JSON Web Token (`jsonwebtoken`), `bcryptjs`, Multer v2, CORS, dotenv
- **Database:** MongoDB Atlas Cloud Cluster (`project2` database)
- **Tooling:** Git, GitHub Actions CI, Visual Studio Code, modern Chromium/Firefox/Safari browser

### 3.2 Hardware Requirements
- **Processor:** Dual-core / Intel Core i5 (8th Gen+) or AMD Ryzen 5+
- **Memory (RAM):** 8 GB minimum (16 GB recommended for concurrent Vite + Node + browser sessions)
- **Storage:** 1 GB available disk space for repository, dependencies, and build artifacts
- **Network:** Broadband internet connection for MongoDB Atlas cloud cluster and external photography CDN

---

## 4. Technical Architecture (MERN + MVC)

HouseHunt implements a clean client–server REST architecture adhering strictly to **Model–View–Controller (MVC)** separation on the backend and component-driven state management on the frontend:

```text
+-----------------------------------------------------------------------+
|                    CLIENT (React 18 + Vite + Tailwind v4)             |
|  Explore & Market Insights | Auth (1-Click Demo) | Role Dashboards    |
|  Context API (AuthContext) | Axios JWT Interceptor | Recharts         |
+-----------------------------------+-----------------------------------+
                                    | HTTPS / JSON REST + Multipart
                                    v
+-----------------------------------------------------------------------+
|               SERVER (Node.js ES Modules + Express.js MVC)            |
|  Middleware: CORS -> JSON -> DB Guard -> protect -> authorize/Owner   |
|  Routes: /auth /properties /bookings /messages /tickets /admin /ana.. |
|  Controllers: Business Logic, Pricing Authority, Audit Trail Logging  |
|  Models: Mongoose ODM Schemas + Pre-Save bcrypt Hooks + Indexes       |
+-----------------------------------+-----------------------------------+
                                    | Mongoose Driver (IPv4 + SRV DNS)
                                    v
+-----------------------------------------------------------------------+
|                    DATABASE (MongoDB Atlas — project2)                |
|  users | properties | bookings | messages | supporttickets | auditlogs|
+-----------------------------------------------------------------------+
```

### 4.1 Layered Responsibilities
1. **Model Layer (`Server/models/`)**: Defines schema structure, validation constraints, text & compound indexes, foreign key `ObjectId` references, and password hashing pre-save hooks.
2. **Controller Layer (`Server/controllers/`)**: Orchestrates validation, authoritative server-side rental pricing, availability state synchronization, MongoDB aggregation pipelines for analytics, and immutable audit logging.
3. **Routing Layer (`Server/routes/`)**: Maps REST HTTP verbs (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) to controllers behind fine-grained authentication and authorization middleware.
4. **Presentation Layer (`Client/src/`)**: Implements role-aware navigation, native `<dialog>` overlays, container-query responsive tables, Recharts data visualizations, and accessible forms.

---

## 5. Database Schema & Entity-Relationship Design

### 5.1 Collections Overview
1. **`users`**: Stores all platform identities (`renter`, `owner`, `admin`), hashed credentials, `ownerStatus` (`n/a`, `pending`, `granted`, `revoked`), `savedProperties` (`ObjectId[]`), and embedded `savedSearches`.
2. **`properties`**: Stores listing metadata (`ownerId`, `title`, `description`, `address`, `city`, `locality`, `propertyType`, `adType`, `furnishing`, `bedrooms`, `bathrooms`, `areaSqFt`, `rentAmount`, `depositAmount`, `amenities`, `images`, `virtualTourUrl`, `neighborhoodInsights`, `isAvailable`, `status`, `viewsCount`). Indexed with full-text search across title, address, city, locality, and description.
3. **`bookings`**: Links `propertyId`, `ownerId`, and `tenantId` with `bookingType` (`Rental Booking` | `Site Visit` | `Video Tour`), `moveInDate`, `leaseMonths`, server-computed `monthlyRent`, `depositAmount`, `totalInitialPayment`, lifecycle `status` (`pending` | `booked` | `completed` | `cancelled` | `rejected`), `agreementSigned`, and unique `agreementCode`.
4. **`messages`**: Stores direct Tenant ↔ Owner communication threads keyed by `propertyId`, `senderId`, and `receiverId` with read tracking.
5. **`supporttickets`**: Captures post-move maintenance requests (`category`, `priority`, `subject`, `description`, `status`: `Open` | `In Progress` | `Resolved`, `resolutionNote`) tied to tenant, owner, property, and booking.
6. **`auditlogs`**: Immutable governance ledger capturing `actorId`, `actorName`, `actorRole`, `action`, `entityType`, `entityId`, `details`, and timestamp.

### 5.2 Key Entity Relationships
- **User (Owner) 1 : N Property** — One approved owner can publish and manage multiple property listings.
- **User (Tenant) 1 : N Booking** — A tenant can schedule tours or submit bookings across multiple properties.
- **Property 1 : N Booking** — Each booking references one property; confirming a `Rental Booking` synchronizes property availability to `Booked`.
- **User ↔ Message ↔ Property** — Tenants and owners converse directly inside property-contextual threads.
- **User (Tenant) 1 : N SupportTicket** — Tenants log post-move issues resolved by the property owner or admin.

---

## 6. RESTful API Specification

| Module | Method & Endpoint | Access | Description |
|---|---|---|---|
| **Health** | `GET /api/health` | Public | API health & uptime verification |
| **Auth** | `POST /api/auth/register` | Public | Register Renter or Owner (Owner defaults to `pending`) |
| **Auth** | `POST /api/auth/login` | Public | Authenticate & issue 7-day JWT Bearer token |
| **Auth** | `POST /api/auth/forgot-password` | Public | Reset password securely with bcrypt hashing |
| **Auth** | `GET /api/auth/me` | Protected | Fetch active user profile & populated saved homes |
| **Auth** | `POST /api/auth/saved-properties/:propertyId` | Protected | Toggle favorite/shortlisted property |
| **Auth** | `POST /api/auth/saved-searches` | Protected | Persist custom search filter preset |
| **Auth** | `DELETE /api/auth/saved-searches/:searchId` | Protected | Delete a saved search preset |
| **Properties** | `GET /api/properties` | Public | Advanced filtered search + Market Fairness scoring |
| **Properties** | `GET /api/properties/:id` | Public | Property detail + atomic `viewsCount` increment |
| **Properties** | `GET /api/properties/owner/mine` | Owner/Admin | Fetch listings owned by authenticated user |
| **Properties** | `POST /api/properties` | Approved Owner/Admin | Create property with Multer file upload or URLs |
| **Properties** | `PUT /api/properties/:id` | Approved Owner/Admin | Update property details, rent, or availability |
| **Properties** | `DELETE /api/properties/:id` | Approved Owner/Admin | Remove property listing & record audit entry |
| **Bookings** | `POST /api/bookings` | Protected | Submit booking/tour with authoritative pricing & duplicate guard |
| **Bookings** | `GET /api/bookings/my` | Protected | Tenant booking history & digital lease codes |
| **Bookings** | `GET /api/bookings/owner` | Owner/Admin | Incoming bookings across owner's properties |
| **Bookings** | `PATCH /api/bookings/:id/status` | Owner/Tenant/Admin | Confirm/reject/cancel booking + sync property availability |
| **Bookings** | `PATCH /api/bookings/:id/sign` | Tenant/Admin | Digitally e-sign the rental agreement |
| **Messages** | `GET /api/messages` | Protected | Retrieve property-grouped Tenant–Owner chat messages |
| **Messages** | `POST /api/messages` | Protected | Send a direct message to owner or tenant |
| **Tickets** | `GET /api/tickets` | Protected | Role-scoped post-move maintenance tickets |
| **Tickets** | `POST /api/tickets` | Protected | Create categorized maintenance ticket |
| **Tickets** | `PATCH /api/tickets/:id/status` | Owner/Admin | Dispatch technician (`In Progress`) or mark `Resolved` |
| **Analytics** | `GET /api/analytics/market` | Public | MongoDB aggregation: avg rent by city & inventory mix |
| **Analytics** | `GET /api/analytics/dashboard` | Owner/Admin | KPIs, occupancy rate, 6-month revenue trend & booking funnel |
| **Admin** | `GET /api/admin/users` | Admin | Full user directory |
| **Admin** | `PATCH /api/admin/users/:id/owner-status` | Admin | Grant or revoke Owner publishing approval |
| **Admin** | `GET /api/admin/properties` | Admin | Global property oversight |
| **Admin** | `GET /api/admin/bookings` | Admin | Global booking oversight |
| **Admin** | `GET /api/admin/audit-logs` | Admin | View immutable platform governance audit log |

---

## 7. Domain Innovations & Value-Add Engineering

1. **Smart Match Score (%) & Market Rent Fairness Analyzer**:
   - Every property automatically compares its monthly rent against its neighborhood benchmark average (`neighborhoodInsights.avgAreaRent`) to display a transparent **Great Deal**, **Fair Market**, or **Premium** badge along with percentage variance and **Zero-Brokerage Savings**.
   - Renters can activate the **Smart Match Budget** slider on the Explore page to score every listing from 25% to 100% based on budget fit, furnishing preference, bedrooms, and amenity overlap.
2. **End-to-End Post-Booking Digital Lifecycle**:
   - **Printable & E-Signable Digital Rental Agreement**: Generates a formatted lease summary (`agreementCode`, landlord/tenant blocks, rent/deposit breakdown, zero-brokerage clause) that tenants can e-sign online and print/save as PDF.
   - **Direct Tenant–Owner Messaging**: Context-aware property threads eliminating third-party brokers.
   - **Post-Move Maintenance Ticketing**: Mirrors real-world tenancy operations (`Plumbing`, `Electrical`, `Appliance`, `Security`, `Lease / Billing`) from tenant submission to owner resolution.
3. **Interactive Market Intelligence, Governance Audit Trail & CSV Export**:
   - MongoDB aggregation pipelines feed Recharts visualizations (`AreaChart`, `BarChart`, `PieChart`) on the public Market Insights section, Owner Studio, and Admin Console.
   - One-click CSV export for city analytics and bookings plus an immutable Admin Audit Log tracking every approval, listing mutation, and lease signature.

---

## 8. Testing & Verification Matrix

Automated verification was executed via `Server/tests/api.test.js` (`npm test`) against live MongoDB Atlas `project2`, supplemented by media HTTP verification and Vite production bundling.

| Test ID | Verification Scenario | Expected Result | Actual Result |
|---|---|---|---|
| T-01 | `GET /api/health` | HTTP 200 `{ status: "healthy" }` | **PASS** |
| T-02 | `GET /api/properties` | ≥12 seeded listings with `marketFairness` | **PASS** |
| T-03 | Multi-filter query (`city`, `furnishing`, `maxRent`) | Strictly matching Bengaluru furnished listings ≤₹40k | **PASS** |
| T-04 | `GET /api/analytics/market` | Aggregated `rentByCity` & `byType` arrays | **PASS** |
| T-05 | `POST /api/auth/login` (4 roles) | Valid JWT tokens for Renter, Approved Owner, Pending Owner, Admin | **PASS** |
| T-06 | Pending Owner `POST /api/properties` | Blocked with HTTP 403 until Admin approves | **PASS** |
| T-07 | Renter accessing Admin & Analytics routes | Blocked with HTTP 403 RBAC guard | **PASS** |
| T-08 | Admin `PATCH /owner-status` grant & restore | Updates `ownerStatus` & logs audit entry | **PASS** |
| T-09 | Approved Owner Property Create & Update | HTTP 201 create, HTTP 200 rent update persisted | **PASS** |
| T-10 | Booking creation + Duplicate booking guard | Authoritative `totalInitialPayment`, duplicate rejected HTTP 409 | **PASS** |
| T-11 | Confirm Booking + E-Sign Digital Agreement | Property auto-syncs to `Booked` (`isAvailable: false`); `agreementSigned: true` | **PASS** |
| T-12 | Tenant–Owner Direct Messaging | HTTP 201 send + thread retrieval for Owner | **PASS** |
| T-13 | Maintenance Ticket Create & Owner Resolution | Ticket created `Open` and updated to `Resolved` | **PASS** |
| T-14 | Owner Analytics & Admin Audit Logs | Structured KPIs, charts, and ≥5 audit records returned | **PASS** |
| T-15 | Property Cleanup (`DELETE /api/properties/:id`) | HTTP 200 cleanly removes test record | **PASS** |
| T-16 | Seeded Image URL Audit (12 Unsplash photos) | All 12 remote images return HTTP 200 + local SVG fallback | **PASS** |
| T-17 | Frontend Production Build (`Client`: `npm run build`) | Clean Vite bundle with 0 errors and optimized code-split chunks | **PASS** |

---

## 9. Engineering Challenges Overcome

1. **Windows Node.js MongoDB Atlas SRV DNS Resolution**: Standard Windows ISP DNS resolvers frequently fail `querySrv ECONNREFUSED` when resolving `mongodb+srv://` cluster URIs. We resolved this in `Server/config/db.js` by explicitly setting public DNS resolvers (`8.8.8.8`, `1.1.1.1`) outside Vercel runtimes, enforcing IPv4 (`family: 4`), and caching the connection promise for serverless reuse.
2. **Owner Approval Governance Without Blocking Demos**: Enforcing strict Admin approval (`ownerStatus === 'granted'`) for newly registered owners satisfies real-world anti-spam governance while preserving frictionless demos via pre-seeded approved (`owner@househunt.com`) and pending (`pending.owner@househunt.com`) accounts.
3. **Atomic Availability Sync Between Bookings & Properties**: When an owner confirms a `Rental Booking`, the backend atomically marks the property `Booked` (`isAvailable: false`), and automatically re-opens availability when cancelled or reverted only if no other confirmed booking exists for that unit.
4. **Accessible Native Overlays & Responsive Tables**: Rather than fragile third-party modal overlays, we implemented native `<dialog>` (`showModal()`, scroll-chaining containment via `overscroll-behavior: contain`, light-dismiss fallback) and CSS `@container` responsive tables that convert cleanly into labeled cards on mobile viewports.
5. **Frontend Bundle Size Optimization**: Splitting heavy visualization libraries (`recharts`, `lucide-react`, and core React vendor libraries) via Vite `rollupOptions.output.manualChunks` eliminated monolithic bundle bloat and ensured fast initial page loads.
