# CivicFix — Agile Sprint Plan

**Project:** CivicFix — Smart Civic Complaint Management System (Bengaluru)  
**Course:** B.Tech Backend Development — CIA 3 Assessment  
**Duration:** 3 Sprints (6 Weeks / Iterative Delivery)

---

## Sprint 1: Architecture, Database Design & Authentication
**Goal:** Establish project repository, MongoDB schemas, security middleware, and role-based authentication.

| Task ID | Task Description | Owner Role | Status |
| :--- | :--- | :--- | :--- |
| S1-01 | Initialize `backend/` and `frontend/` MERN project scaffolding & `.gitignore` | Lead Developer | Completed |
| S1-02 | Design Mongoose schemas (`User`, `Complaint`, `Notification`) with indexes & validation | DB Architect | Completed |
| S1-03 | Implement `bcryptjs` password hashing & JWT token utilities | Backend Dev | Completed |
| S1-04 | Build `protect` & `authorizeRoles` RBAC middleware, `helmet`, `cors`, rate limiting | Security / Backend | Completed |
| S1-05 | Implement `/api/auth/register`, `/login`, `/me`, `/profile`, `/forgot-password` | Backend Dev | Completed |

**Sprint 1 Deliverable:** Verified authentication APIs and secure user model with hashed credentials.

---

## Sprint 2: Core Complaint CRUD, Official & Admin APIs, Seeding & Testing
**Goal:** Build complete complaint lifecycle APIs, notification triggers, seed data, and integration tests.

| Task ID | Task Description | Owner Role | Status |
| :--- | :--- | :--- | :--- |
| S2-01 | Implement Multer file upload middleware + optional Cloudinary integration & local fallback | Backend Dev | Completed |
| S2-02 | Build Citizen Complaint CRUD (`POST`, `GET`, `PUT`, `DELETE`) with `Pending` edit/delete guard | Backend Dev | Completed |
| S2-03 | Build Official dashboard, task filtering, and status update endpoints (`/api/official/*`) | Backend Dev | Completed |
| S2-04 | Build Admin console APIs (`/api/admin/*`): analytics, assignment, priority, user/official mgmt | Backend Dev | Completed |
| S2-05 | Build Notification service & endpoints (`/api/notifications/*`) | Backend Dev | Completed |
| S2-06 | Create Bengaluru seed script (`utils/seed.js`) with 1 Admin, 2 Officials, 3 Citizens, 12 Complaints | DB Architect | Completed |
| S2-07 | Write & execute 16-case Supertest + MongoMemoryServer integration suite (`npm test`) | QA Engineer | Completed |

**Sprint 2 Deliverable:** 100% passing backend REST API suite with MongoDB integration.

---

## Sprint 3: Frontend UI/UX, Integration, Verification & Deployment Prep
**Goal:** Build responsive React + Tailwind dashboards, connect real backend APIs, and prepare deployment docs.

| Task ID | Task Description | Owner Role | Status |
| :--- | :--- | :--- | :--- |
| S3-01 | Configure Axios client, AuthContext, ProtectedRoute, and responsive `DashboardLayout` | Frontend Dev | Completed |
| S3-02 | Build Public Landing Page (`/`), Public Complaint Tracker (`/track`), and Auth pages | UI/UX & Frontend | Completed |
| S3-03 | Build Citizen Dashboard, My Complaints, Submit/Edit Complaint Form, and Profile | Frontend Dev | Completed |
| S3-04 | Build Official Dashboard and Assigned Task Status Update Modal | Frontend Dev | Completed |
| S3-05 | Build Admin Dashboard (Recharts analytics), Assignment Console, User Mgmt, CSV Reports | Frontend Dev | Completed |
| S3-06 | Run `vite build`, verify production bundle, and write `TEST_REPORT.md` & `README.md` | QA & Docs | Completed |

**Sprint 3 Deliverable:** Production-ready full-stack MERN application ready for Render + Vercel deployment.

