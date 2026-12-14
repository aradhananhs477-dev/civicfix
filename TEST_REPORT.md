# CivicFix — Test Report

**Project:** CivicFix — Smart Civic Complaint Management System (Bengaluru)  
**Test Date:** 2026-12-14  
**Backend Test Runner:** Node.js Built-in Test Runner (`node --test tests/api.test.js`) + Supertest + `mongodb-memory-server`  
**Frontend Build Verification:** Vite Production Bundler (`npm run build` / `vite v7.3.8`)

---

## 1. Automated Backend API & MongoDB Integration Test Summary

- **Total Test Cases Executed:** 18  
- **Passed:** 18  
- **Failed:** 0  
- **Skipped:** 0  
- **Execution Duration:** ~2.68 seconds (`exit code 0`)

| Test ID | Feature / Scenario | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Health Check (`GET /api/health`) | HTTP `200`, `success: true`, `status: "ok"` | HTTP `200`, `status: "ok"` (5.0ms) | **PASS** |
| **TC-02** | Citizen Registration & Role Escalation Guard (`POST /api/auth/register`) | HTTP `201`, JWT returned, password excluded from JSON, injected `role: "admin"` ignored (`role === "citizen"`) | HTTP `201`, `role: "citizen"`, password omitted (68.5ms) | **PASS** |
| **TC-03** | Duplicate Email Rejection (`POST /api/auth/register`) | HTTP `409` Conflict | HTTP `409`, `success: false` (6.4ms) | **PASS** |
| **TC-04** | Invalid Password Handling (`POST /api/auth/login`) | HTTP `401` Unauthorized | HTTP `401`, `success: false` (62.5ms) | **PASS** |
| **TC-05** | Unauthenticated Access Guard (`GET /api/auth/me`) | HTTP `401` Unauthorized | HTTP `401` returned (3.7ms) | **PASS** |
| **TC-06** | Multi-Role Authentication (`GET /api/auth/me`) | HTTP `200` with accurate `citizen`, `official`, and `admin` roles | HTTP `200` for all 3 roles (15.0ms) | **PASS** |
| **TC-07** | Admin RBAC Enforcement (`GET /api/admin/dashboard`, `/api/admin/users`) | HTTP `403` Forbidden for Citizen and Official | HTTP `403` returned for both (9.1ms) | **PASS** |
| **TC-08** | Complaint Creation & Timeline Init (`POST /api/complaints`) | HTTP `201`, auto-generated `CFX-YYYY-XXXX`, initial `Pending` `statusHistory` | HTTP `201`, `CFX-2026-0013`, 1 history entry (17.7ms) | **PASS** |
| **TC-09** | Bengaluru PIN Code Validation (`POST /api/complaints`) | HTTP `400` Bad Request for malformed 4-digit PIN | HTTP `400` validation error (5.8ms) | **PASS** |
| **TC-10** | Pending Complaint Ownership & Edit (`PUT /api/complaints/:id`) | HTTP `403` for other Citizen; HTTP `200` with updated title for owner | HTTP `403` (other), HTTP `200` (owner) (23.7ms) | **PASS** |
| **TC-11** | Admin Assignment, Priority Update & Notifications (`PATCH /api/admin/complaints/:id/*`) | Status becomes `Assigned`, priority becomes `Critical`, notification delivered to Citizen | HTTP `200`, notification present in `/api/notifications` (37.7ms) | **PASS** |
| **TC-12** | Edit/Delete Lock After Assignment (`PUT` & `DELETE /api/complaints/:id`) | HTTP `400` rejecting Citizen edits/deletions once status is `Assigned` | HTTP `400` for both `PUT` and `DELETE` (14.1ms) | **PASS** |
| **TC-13** | Official RBAC & Status Resolution (`PATCH /api/official/complaints/:id/status`) | HTTP `403` for unassigned Official; HTTP `200` `Resolved` + timeline append for assigned Official | HTTP `403` (unassigned), HTTP `200` (`Resolved`, 4+ history entries) (22.8ms) | **PASS** |
| **TC-14** | Search, Filtering & Public Tracking (`GET /api/complaints`, `/track/:complaintId`) | Filtered records returned; public tracker omits Citizen PII | Exact matches returned; `citizen` field undefined publicly (36.4ms) | **PASS** |
| **TC-15** | Citizen Pending Withdrawal & Admin Official Lifecycle (`DELETE`, `POST /api/admin/officials`) | Citizen deletes own `Pending` complaint; Admin creates & deletes Official | All operations returned HTTP `200`/`201` (102.8ms) | **PASS** |
| **TC-16** | Admin & Official Dashboard Analytics (`GET /api/admin/dashboard`, `/official/dashboard`, `/public-stats`) | Accurate aggregates, 9 categories, monthly series, and assigned counts | HTTP `200` with 9 category buckets & counts >= 12 (35.7ms) | **PASS** |
| **TC-17** | Multer Image Upload & Profile Update (`POST /api/complaints`, `PUT /api/auth/profile`) | PNG evidence stored under `/uploads/*.png` and served via HTTP `200`; profile address updated | HTTP `201` upload, `200` static fetch, `200` profile update (41.2ms) | **PASS** |
| **TC-18** | Notification Read & Read-All (`PATCH /api/notifications/:id/read`, `/read-all`) | Single notification marked read, then `unreadCount === 0` after bulk read | HTTP `200`, `isRead: true`, `unreadCount === 0` (25.6ms) | **PASS** |

---

## 2. Frontend Build Verification

- **Command:** `cd frontend && npm run build` (`vite build`)
- **Result:** Passed (`2083` modules transformed, `dist/index.html`, CSS, and JS bundles emitted in `13.64s`, exit code `0`).
- **Scope Note:** Backend integration tests ran against an isolated MongoDB instance (`mongodb-memory-server`) populated by `utils/seed.js`. Production MongoDB Atlas connectivity and live browser manual UI walkthrough should be verified once `MONGO_URI` and Render/Vercel environment variables are configured.

