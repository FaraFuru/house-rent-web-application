# HouseHunt — Phase-Wise Execution Templates (Week 1 – Week 5)

**Project:** HouseHunt — House Rent Web Application (MERN Stack)  
**Domain:** Real Estate  
**Repository:** `https://github.com/FaraFuru/house-rent-web-application`  

---

## Phase 1 (Week 1): Project Setup & Configuration

### Objectives
- Initialize the full-stack MERN monorepo (`Client/` and `Server/`) aligned with the Skill Wallet GitHub repository.
- Configure dependencies, environment variables, Tailwind CSS v4, Vite dev proxy, and code quality standards.
- Finalize functional requirements, user roles (Renter, Owner, Admin), and data flow specifications.

### Deliverables & Tasks Completed
| WBS Task | Key Technical Activities | Verification Status |
|---|---|---|
| **Environment Setup** | Created `Client/` (React 18, Vite 6, `@tailwindcss/vite`, React Router, Axios, Recharts, Lucide, React Hot Toast) and `Server/` (Express ES Modules, Mongoose, JWT, bcryptjs, Multer v2, CORS, dotenv). Configured `.env`, `.env.example`, and standard `.gitignore`. | Completed |
| **Requirements Specification** | Mapped 12 core project objectives, 3-role RBAC rules (including Admin approval gating for Owners), property search criteria, booking lifecycle, direct messaging, post-move maintenance tickets, and domain innovations. | Completed |

### Outcome
Clean monorepo workspace ready for parallel backend and frontend engineering with verified Node.js v24 / npm toolchain and zero exposed secrets.

---

## Phase 2 (Week 2): Backend Development

### Objectives
- Architect the Express.js REST API following the MVC pattern (`config/`, `models/`, `controllers/`, `routes/`, `middleware/`).
- Implement secure JWT authentication, `bcryptjs` password hashing, RBAC guards, and Multer image uploads.
- Build full REST endpoints for Auth, Properties, Bookings, Messaging, Support Tickets, Admin Governance, and Analytics.

### Deliverables & Tasks Completed
| WBS Task | Key Technical Activities | Verification Status |
|---|---|---|
| **User Authentication System** | Built `authController.js` and `authMiddleware.js` (`protect`, `authorize`, `requireApprovedOwner`). Implemented register, login, forgot-password, profile updates, favorite toggles, and saved search presets. | Completed |
| **Property Management APIs** | Built `propertyController.js`, `bookingController.js`, `adminController.js`, and `analyticsController.js` with multi-criteria filtering, authoritative server-side pricing, availability sync, and MongoDB aggregation pipelines. | Completed |
| **Messaging & Communication Service** | Built `messageController.js` & `ticketController.js` enabling property-contextual Tenant–Owner direct messaging threads and post-move maintenance ticketing with status transitions (`Open` → `In Progress` → `Resolved`). | Completed |

### Outcome
26+ modular REST API endpoints secured with centralized error handling (`errorMiddleware.js`) and immutable audit logging (`utils/audit.js`).

---

## Phase 3 (Week 3): Database Development

### Objectives
- Provision and connect MongoDB Atlas cloud database (`project2` on `Cluster0`) with reliable Windows SRV DNS handling.
- Design normalized Mongoose schemas with indexing, validation, and referential integrity.
- Create an idempotent database seed script with realistic real estate listings and verified photography.

### Deliverables & Tasks Completed
| WBS Task | Key Technical Activities | Verification Status |
|---|---|---|
| **Schema Design** | Authored 6 Mongoose models: `User`, `Property` (with text & filter indexes + `neighborhoodInsights`), `Booking` (with unique `agreementCode`), `Message`, `SupportTicket`, and `AuditLog`. | Completed |
| **Database Implementation** | Implemented `Server/config/db.js` with connection promise caching, IPv4 enforcement (`family: 4`), and Windows Atlas SRV DNS fallback (`8.8.8.8`, `1.1.1.1`) for reliable local and serverless connectivity. | Completed |
| **Seed Data Generation** | Built idempotent `Server/seed.js` populating 6 multi-role users, 12 verified properties across Bengaluru/Mumbai/Pune/Hyderabad, 4 bookings, 4 chat messages, 3 maintenance tickets, and 6 audit logs. Verified all 12 Unsplash URLs return HTTP 200. | Completed |

### Outcome
Live MongoDB Atlas `project2` database verified with realistic domain datasets and fast indexed queries.

---

## Phase 4 (Week 4): Frontend Development

### Objectives
- Design a modern, responsive real estate UI using React 18, Tailwind CSS v4, and accessible modern HTML primitives.
- Implement public property exploration with advanced filters, Smart Match Score, Market Fairness badges, and Recharts Market Insights.
- Build dedicated dashboards for Renters, Property Owners, and Administrators.

### Deliverables & Tasks Completed
| WBS Task | Key Technical Activities | Verification Status |
|---|---|---|
| **User Interface Design** | Built dark architectural theme (`index.css`), `Navbar`, reusable native `<dialog>` (`ModalDialog`), container-query responsive `.table-wrapper`, SVG image fallbacks (`property-fallback.svg`), and `AuthPage` with 1-Click Demo Login. | Completed |
| **Core Feature Implementation** | Built `HomePage` with semantic `<search>` filters, Smart Match budget slider, Save Search, `PropertyCard`, `PropertyDetailModal` (photo gallery, 360° tour link, neighborhood scores, move-in cost estimator, booking & chat), and printable `DigitalLeaseModal`. | Completed |
| **User Dashboard Development** | Built `RenterDashboard` (Bookings, Leases, Saved Homes/Searches, Chat, Tickets), `OwnerDashboard` (Recharts Analytics + CSV Export, Property CRUD, Bookings, Chat, Tickets), and `AdminDashboard` (Owner Approval toggles, Global Tables, Audit Log, Recharts + CSV). | Completed |

### Outcome
Full-featured, responsive SPA with seamless role-based routing (`ProtectedRoute`) and real-time Axios API integration.

---

## Phase 5 (Week 5): Project Implementation, QA & Deployment

### Objectives
- Integrate all frontend modules with live backend APIs and MongoDB Atlas.
- Execute comprehensive automated integration testing, media audits, and production build checks.
- Configure CI/CD, deployment adapters, documentation, and clean Skill Wallet deliverables.

### Deliverables & Tasks Completed
| WBS Task | Key Technical Activities | Verification Status |
|---|---|---|
| **System Integration** | Verified end-to-end flows across all 3 roles (Renter booking → Owner confirmation → Property availability sync → Digital lease e-sign → Chat → Support ticket resolution → Admin approval & audit trail). | Completed |
| **Quality Assurance & Testing** | Authored and executed `Server/tests/api.test.js` (`npm test` — 15/15 tests passing), verified all 12 image URLs return HTTP 200, confirmed `Client` `npm run build` compiles with 0 errors and optimized manual chunks, and re-seeded clean demo data. | Completed |
| **Deployment** | Added Vercel serverless configuration (`Server/api/index.js`, `Server/vercel.json`, `Client/vercel.json`), GitHub Actions CI (`.github/workflows/ci.yml`), formal docs, clean GitHub sync, and packaged submission deliverables (ZIP + PDFs). | Completed |

### Outcome
Production-ready MERN Capstone Application fully verified, documented, pushed to GitHub, and packaged for Skill Wallet evaluation.
