# CivicFix REST API Documentation

Base URL (Local): `http://localhost:5000/api`  
Authentication: Bearer Token (`Authorization: Bearer <JWT>`)

---

## 1. Health Check
- **`GET /health`** — Public health check. Returns `{ success: true, status: "ok" }`.

---

## 2. Authentication Endpoints (`/api/auth`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public (Rate-limited) | Register a new citizen account. Body: `{ name, email, password, phone, address? }`. Forces `role: "citizen"`. |
| `POST` | `/api/auth/login` | Public (Rate-limited) | Authenticate user and receive JWT. Body: `{ email, password }`. |
| `POST` | `/api/auth/forgot-password` | Public (Rate-limited) | Request password reset notification. Body: `{ email }`. |
| `GET` | `/api/auth/me` | Authenticated | Return current logged-in user profile. |
| `PUT` | `/api/auth/profile` | Authenticated | Update own profile (`name`, `phone`, `address`). |

---

## 3. Complaint Endpoints (`/api/complaints`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/complaints/public-stats` | Public | Returns aggregate totals and resolution rate for landing page. |
| `GET` | `/api/complaints/track/:complaintId` | Public | Lookup complaint by unique ID (e.g. `CFX-2026-0001`). Excludes citizen PII. |
| `POST` | `/api/complaints` | Authenticated | Submit complaint (`multipart/form-data` with optional `image` file). Generates `complaintId` and initial `Pending` timeline entry. |
| `GET` | `/api/complaints` | Authenticated | Scoped by role (Citizen: own, Official: assigned, Admin: all). Supports `search`, `category`, `status`, `priority`, `pincode`, `location`, `sort`, `page`, `limit`. |
| `GET` | `/api/complaints/:id` | Authenticated (Owner/Assigned/Admin) | Fetch single complaint by Mongo `_id` or `complaintId`. |
| `PUT` | `/api/complaints/:id` | Citizen Owner (`Pending` only) / Admin | Update complaint fields or image. Blocked with `400` if no longer `Pending` for citizens. |
| `DELETE` | `/api/complaints/:id` | Citizen Owner (`Pending` only) / Admin | Delete complaint and associated notifications. |
| `PATCH` | `/api/complaints/:id/status` | Official (assigned) / Admin | Update status, resolution notes, and append `statusHistory` + notify citizen. |

---

## 4. Official Endpoints (`/api/official`)

All routes require `Authorization: Bearer <token>` and `role === "official"`.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/official/dashboard` | Returns assigned counts (`totalAssigned`, `pendingTasks`, `inProgressTasks`, `resolvedTasks`) and recent assigned complaints. |
| `GET` | `/api/official/complaints` | Returns paginated, filterable complaints assigned to the logged-in official. |
| `PATCH` | `/api/official/complaints/:id/status` | Updates status (`Assigned`, `In Progress`, `Resolved`, `Rejected`) and `resolutionNotes` for an assigned complaint only (`403` otherwise). |

---

## 5. Admin Endpoints (`/api/admin`)

All routes require `Authorization: Bearer <token>` and `role === "admin"`.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/admin/dashboard` | Returns user counts, complaint status counts, category stats, monthly trend, resolution rate, recent complaints, and activity feed. |
| `GET` | `/api/admin/users` | Paginated user directory with `role` and `search` filters. |
| `POST` | `/api/admin/officials` | Create a new civic official (`name`, `email`, `password`, `phone`, `department`, `ward`). |
| `PATCH` | `/api/admin/users/:id/role` | Update a user's role (`citizen`, `official`, `admin`). |
| `DELETE` | `/api/admin/users/:id` | Remove user/official and unassign orphaned complaints. |
| `GET` | `/api/admin/complaints` | View all complaints with full filtering, search, and pagination. |
| `PATCH` | `/api/admin/complaints/:id/assign` | Assign complaint to official (`{ officialId, note? }`), set status to `Assigned` if `Pending`, and notify both citizen and official. |
| `PATCH` | `/api/admin/complaints/:id/priority` | Update priority (`Low`, `Medium`, `High`, `Critical`) and log to `statusHistory`. |
| `PATCH` | `/api/admin/complaints/:id/status` | Update complaint status & resolution notes. |

---

## 6. Notification Endpoints (`/api/notifications`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/notifications` | Authenticated | Fetch latest 30 notifications and `unreadCount` for current user. |
| `PATCH` | `/api/notifications/read-all` | Authenticated | Mark all current user's notifications as read. |
| `PATCH` | `/api/notifications/:id/read` | Authenticated (Owner) | Mark a single notification as read. |

---

## Standard Error Response Format
```json
{
  "success": false,
  "message": "Descriptive error message",
  "errors": [{ "field": "pincode", "message": "PIN code must be a valid 6-digit code" }]
}
```

