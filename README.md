# CivicFix — Smart Civic Complaint Management System (Bengaluru)

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application built for **Backend Development (CIA 3)** to streamline civic grievance reporting, official task resolution, and municipal administration across Bengaluru, Karnataka.

---

## 1. Project Introduction

**CivicFix** is a centralized, role-based civic issue management platform connecting Bengaluru residents, municipal field officials, and civic administrators. Citizens can report public infrastructure issues with photo evidence and ward/PIN code metadata, track real-time status timelines, and receive updates when authorities act on their complaints.

## 2. Problem Statement

Residents of rapidly growing urban centers like Bengaluru face recurring civic problems—waterlogged potholes, missed solid-waste collection, Cauvery water contamination, choked stormwater drains, non-functional streetlights, and lake pollution. Traditional complaint channels suffer from:
- Lack of structured categorization and ward/PIN routing.
- Zero visibility into complaint ownership or repair progress.
- Fragmented tracking without audit trails or status timelines.
- Weak accountability and limited analytics for municipal supervisors.

## 3. Proposed Solution

CivicFix introduces a unified three-role digital portal backed by a secure REST API and MongoDB database:
- **Public Transparency:** Any resident can track a complaint by its unique ID (`CFX-YYYY-XXXX`) and view live status progression.
- **Role-Based Workflows:** Separate authenticated portals for **Citizens**, **Officials**, and **Administrators**, strictly enforced on the backend via JWT + RBAC middleware.
- **Audit-Ready Status Timeline:** Every status change records the actor, role, remarks, and timestamp in `statusHistory`.
- **Actionable Analytics:** Administrators monitor category distribution, monthly resolution trends, and pending backlogs via interactive charts.

## 4. Project Objectives

1. Provide an intuitive, mobile-responsive interface for Bengaluru citizens to submit and track civic grievances.
2. Enforce secure authentication (`bcryptjs` + JWT) and strict backend role-based access control.
3. Enable full CRUD lifecycle on complaints with ownership and status guards (citizens may edit/delete only while `Pending`).
4. Equip municipal officials with filtered task queues and progress/resolution note workflows.
5. Deliver an administrative command center with official onboarding, complaint assignment, priority triage, user management, CSV export, and analytics.

## 5. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18 (Vite), Tailwind CSS, React Router DOM, Axios, Lucide React, Recharts, React Hot Toast |
| **Backend** | Node.js, Express.js, Mongoose ODM, Express Validator |
| **Database** | MongoDB Atlas (with `mongodb-memory-server` for isolated automated testing) |
| **Security** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`, `express-rate-limit` |
| **Media Upload** | `multer` with optional Cloudinary integration and local `/uploads` fallback |

## 6. User Roles

1. **Citizen (`citizen`)**: Registers/logs in, submits complaints with image evidence, tracks full status timelines, edits/deletes `Pending` complaints, receives notifications, and updates personal profile.
2. **Official (`official`)**: Logs into assigned desk, filters tasks by category/location/status, inspects evidence, updates status (`Assigned`, `In Progress`, `Resolved`, `Rejected`), and logs resolution notes. Restricted strictly to assigned complaints.
3. **Administrator (`admin`)**: Views platform-wide analytics, manages all users and roles, creates/removes official accounts, assigns complaints to officials, updates priorities/statuses, moderates inappropriate complaints, and exports reports.

## 7. System Architecture

```text
+-------------------+        HTTPS / REST (JSON + JWT)       +------------------------+
|  React + Vite UI  |  <---------------------------------->  |   Express.js Backend   |
|  (Vercel Deploy)  |                                        |    (Render Deploy)     |
+-------------------+                                        +-----------+------------+
                                                                         |
                                      +----------------------------------+----------------------------------+
                                      |                                                                     |
                                      v                                                                     v
                        +---------------------------+                                         +---------------------------+
                        |   MongoDB Atlas Cluster   |                                         | Cloudinary / Local /uploads|
                        | (Users, Complaints, Notifs)|                                         |   (Evidence Image Store)  |
                        +---------------------------+                                         +---------------------------+
```

### Project Folder Structure

```text
bbcia3/
├── backend/
│   ├── config/          # DB connection, Cloudinary config, civic constants
│   ├── controllers/     # Auth, Complaint, Admin, Official, Notification handlers
│   ├── middleware/      # JWT protect, authorizeRoles, multer, rate limiter, error handler
│   ├── models/          # Mongoose schemas (User, Complaint, Notification)
│   ├── routes/          # Express route definitions + express-validator rules
│   ├── services/        # Notification & image upload services
│   ├── tests/           # Automated Supertest + MongoMemoryServer test suite
│   ├── utils/           # ApiError, generateToken, generateComplaintId, seed.js
│   ├── app.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/  # Navbar, NotificationBell, Badges, Timeline, Modal, ProtectedRoute
│   │   ├── context/     # AuthContext
│   │   ├── layouts/     # DashboardLayout
│   │   ├── pages/       # Landing, Track, Auth, Citizen/*, Official/*, Admin/*
│   │   ├── services/    # Axios API client & error extractor
│   │   ├── utils/       # Constants, formatters, URL helpers
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vercel.json
│   ├── package.json
│   └── .env.example
├── API_DOCUMENTATION.md
├── SPRINT_PLAN.md
├── DAILY_WORKLOG_TEMPLATE.md
├── TEST_REPORT.md
└── README.md
```

## 8. Database Schema

### `User`
- `name` (String, required)
- `email` (String, unique, lowercase, indexed)
- `password` (String, hashed via `bcryptjs`, `select: false`)
- `phone` (String, required)
- `role` (Enum: `citizen`, `official`, `admin`, default `citizen`)
- `address`, `department`, `ward` (Strings)
- `createdAt`, `updatedAt` (Timestamps)

### `Complaint`
- `complaintId` (String, unique, e.g., `CFX-2026-0001`)
- `title`, `description` (Strings, required)
- `category` (Enum of 9 Bengaluru civic categories)
- `image` (String URL/path)
- `location` (String), `pincode` (6-digit validated String)
- `citizen` (ObjectId ref `User`, required)
- `assignedTo` (ObjectId ref `User`, nullable)
- `priority` (Enum: `Low`, `Medium`, `High`, `Critical`)
- `status` (Enum: `Pending`, `Assigned`, `In Progress`, `Resolved`, `Rejected`)
- `statusHistory` (Array of `{ status, note, updatedBy, updatedByName, updatedByRole, timestamp }`)
- `resolutionNotes` (String)
- `createdAt`, `updatedAt` (Timestamps + compound & text indexes)

### `Notification`
- `user` (ObjectId ref `User`, required)
- `title`, `message`, `complaintId` (Strings)
- `complaintRef` (ObjectId ref `Complaint`)
- `isRead` (Boolean, default `false`)
- `createdAt`, `updatedAt` (Timestamps)

## 9. API Documentation

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for full request/response schemas. Key endpoints:
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile`, `POST /api/auth/forgot-password`
- **Complaints:** `GET /api/complaints/public-stats`, `GET /api/complaints/track/:complaintId`, `POST /api/complaints`, `GET /api/complaints`, `GET /api/complaints/:id`, `PUT /api/complaints/:id`, `DELETE /api/complaints/:id`, `PATCH /api/complaints/:id/status`
- **Official:** `GET /api/official/dashboard`, `GET /api/official/complaints`, `PATCH /api/official/complaints/:id/status`
- **Admin:** `GET /api/admin/dashboard`, `GET /api/admin/users`, `POST /api/admin/officials`, `PATCH /api/admin/users/:id/role`, `DELETE /api/admin/users/:id`, `GET /api/admin/complaints`, `PATCH /api/admin/complaints/:id/assign`, `PATCH /api/admin/complaints/:id/priority`, `PATCH /api/admin/complaints/:id/status`
- **Notifications:** `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`

## 10. Installation Instructions

### Prerequisites
- Node.js v18+ and npm
- MongoDB Atlas URI (or local MongoDB instance)

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MONGO_URI, JWT_SECRET, and CLIENT_URL
npm run seed    # Seeds 1 Admin, 2 Officials, 3 Citizens, and 12 Bengaluru complaints
npm run dev     # Starts Express server on http://localhost:5000
```

### 2. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
# Ensure VITE_API_URL=http://localhost:5000/api
npm run dev     # Starts Vite dev server on http://localhost:5173
```

## 11. Environment Configuration

- **`backend/.env`** (see `backend/.env.example`):
  - `PORT`: `5000`
  - `NODE_ENV`: `development` or `production`
  - `MONGO_URI`: MongoDB Atlas connection string
  - `JWT_SECRET`: Strong 64-character random string
  - `JWT_EXPIRES_IN`: e.g., `7d`
  - `CLIENT_URL`: Comma-separated allowed origins (e.g., `http://localhost:5173,https://your-app.vercel.app`)
  - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (optional)
  - `SEED_ADMIN_PASSWORD`, `SEED_OFFICIAL_PASSWORD`, `SEED_CITIZEN_PASSWORD` (optional overrides for `npm run seed`)
- **`frontend/.env`** (see `frontend/.env.example`):
  - `VITE_API_URL`: Backend API URL (`http://localhost:5000/api` locally, Render URL in production)

## 12. Testing Instructions

Run the automated backend API + MongoDB integration suite (`16` test cases covering auth, RBAC, CRUD, assignment, status transitions, notifications, and analytics):
```bash
cd backend
npm test
```

Verify the production frontend bundle:
```bash
cd frontend
npm run build
```

Full test results are documented in [TEST_REPORT.md](./TEST_REPORT.md).

## 13. Deployment Instructions

### A. MongoDB Atlas Setup
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow network access (`0.0.0.0/0` for Render dynamic IPs or specific egress IPs).
3. Copy the connection string into `MONGO_URI`.

### B. Backend Deployment (Render)
1. Create a new **Web Service** on [Render](https://render.com) pointing to the repository's `backend/` root directory.
2. Build Command: `npm install`
3. Start Command: `npm start`
4. Add Environment Variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `CLIENT_URL=https://your-frontend.vercel.app`, and optional Cloudinary keys.
5. Run `npm run seed` once via Render Shell to populate initial accounts and Bengaluru sample data.

### C. Frontend Deployment (Vercel)
1. Import the repository into [Vercel](https://vercel.com) with Root Directory set to `frontend`.
2. Framework Preset: **Vite** (`npm run build`, output `dist`).
3. Add Environment Variable: `VITE_API_URL=https://your-backend.onrender.com/api`.
4. `frontend/vercel.json` handles SPA client-side routing rewrites automatically.

### Public Deployment URL Placeholders
- **Frontend (Vercel):** `https://civicfix-bengaluru.vercel.app` *(replace with deployed URL)*
- **Backend API (Render):** `https://civicfix-api.onrender.com/api` *(replace with deployed URL)*

## 14. Future Enhancements

- Interactive Ward GIS Map using Leaflet / Mapbox for spatial pothole & drainage heatmaps.
- Automated SLA escalation timers when Critical complaints exceed resolution thresholds.
- Citizen upvote/endorsement counter for duplicate neighbourhood grievances.
- Transactional email & SMS alerts via Nodemailer / Twilio on status changes.

