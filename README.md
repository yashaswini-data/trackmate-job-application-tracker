# TrackMate – Job Application Tracker

A full-stack **MERN** (MongoDB, Express.js, React, Node.js) web application built to help students and job seekers organize, track, search, and analyze their internship and full-time job applications in one centralized dashboard.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Problem Statement](#2-problem-statement)
3. [Features](#3-features)
4. [Technology Stack](#4-technology-stack)
5. [Application Architecture](#5-application-architecture)
6. [Folder Structure](#6-folder-structure)
7. [Prerequisites & Installation](#7-prerequisites--installation)
8. [Environment Configuration](#8-environment-configuration)
9. [Running the Application](#9-running-the-application)
10. [API Documentation](#10-api-documentation)
11. [Screenshots](#11-screenshots)
12. [Testing & Verification Details](#12-testing--verification-details)
13. [Code0 AI Development Experience](#13-code0-ai-development-experience)
14. [Documented Code0 Activities](#14-documented-code0-activities)
15. [Known Limitations & Future Improvements](#15-known-limitations--future-improvements)

---

## 1. Project Overview

**TrackMate** replaces scattered spreadsheets and sticky notes with a clean, responsive SaaS-style workspace. Users can record job and internship applications, track progress across hiring stages (`Applied`, `Assessment`, `Interview`, `Offer`, `Rejected`), inspect full job descriptions and personal notes, and monitor pipeline statistics on a real-time dashboard backed by MongoDB Atlas.

---

## 2. Problem Statement

Final-year students and job seekers often apply to dozens of internships and full-time roles across multiple job portals. Without a unified tracker, it becomes difficult to remember application dates, referral notes, job links, and current interview stages—leading to missed follow-ups and poor visibility into application outcomes. TrackMate solves this by providing a structured CRUD pipeline with instant search, status filtering, date sorting, and summary metrics.

---

## 3. Features

### Dashboard
- KPI summary cards for **Total Applications**, **Applied**, **Interview Scheduled**, **Offers Received**, and **Rejected**
- **Application Status Overview** with live counts and percentage progress bars across all 5 statuses
- **Recent Applications** feed linking directly to application detail pages

### Application Management (Full CRUD)
- **Add Application:** Validated form supporting company name, job role, job type (`Internship` / `Full-time`), application date, status, location, job description, application link, and notes
- **View All Applications:** Clean table view with status badges and quick View / Edit / Delete actions
- **Application Details:** Full read view with clickable external job posting links and created/updated timestamps
- **Edit Application:** Pre-filled form synced by route ID with validation parity
- **Delete Confirmation:** Modal confirmation dialog before deleting any record

### Search, Filter & Sort
- Debounced search by **company name** or **job role** (regex-safe on the backend)
- Filter by **application status** (`All`, `Applied`, `Assessment`, `Interview`, `Offer`, `Rejected`)
- Sort by **application date** (`Newest First` / `Oldest First`)

### UX & Reliability
- Responsive sidebar navigation with mobile drawer
- Loading spinners, friendly empty states, and retryable error cards
- Auto-dismissing success/error toast notifications
- Duplicate-submission protection (`useRef` locks) and `AbortController` request cancellation

---

## 4. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, React Router DOM, Axios, Lucide React, CSS3 |
| **Backend** | Node.js, Express.js 5, CORS, dotenv |
| **Database** | MongoDB Atlas, Mongoose 9 ODM |
| **Language** | JavaScript (ES Modules on frontend, CommonJS on backend) |
| **AI Tooling** | Code0 VS Code Extension (`frigga.code0`) |

---

## 5. Application Architecture

TrackMate follows a decoupled **Client–Server REST Architecture**:

```text
+-------------------------------------------------------------------+
|                        FRONTEND (React + Vite)                    |
|  Pages: Dashboard | ApplicationList | Add | Edit | Details        |
|  Components: Sidebar | Navbar | StatisticsCards | SearchAndFilter |
|  Services: Axios client (AbortController + response guards)       |
+-------------------------------------------------------------------+
                                  |
                        HTTP / JSON (REST API)
                      CORS restricted to CLIENT_URL
                                  |
                                  v
+-------------------------------------------------------------------+
|                     BACKEND (Node.js + Express)                   |
|  server.js -> cors & express.json()                               |
|            -> routes/applicationRoutes.js (+ validateObjectId)    |
|            -> controllers/applicationController.js                 |
|            -> middleware/errorMiddleware.js (400 / 404 / 503)     |
|            -> models/Application.js (Mongoose Schema)             |
+-------------------------------------------------------------------+
                                  |
                          Mongoose ODM (TLS)
                                  |
                                  v
+-------------------------------------------------------------------+
|                       DATABASE (MongoDB Atlas)                    |
|               Database: trackmate / Collection: applications      |
+-------------------------------------------------------------------+
```

---

## 6. Folder Structure

```text
trackmate-job-application-tracker/
├── .gitignore
├── CODE0_DEVELOPMENT_LOG.md
├── README.md
├── docs/
│   └── screenshots/
│       ├── app/
│       │   ├── dashboard.png
│       │   ├── applications-list.png
│       │   ├── add-application.png
│       │   └── application-details.png
│       └── code0/
│           ├── code0-setup.jpg
│           ├── code0-activity-1.jpg
│           ├── code0-activity-2.jpg
│           ├── code0-activity-3.jpg
│           └── code0-activity-4.jpg
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── applicationController.js
│   ├── middleware/
│   │   ├── errorMiddleware.js
│   │   └── validateObjectId.js
│   ├── models/
│   │   └── Application.js
│   ├── routes/
│   │   └── applicationRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── client/
    ├── index.html
    ├── package.json
    ├── .env.example
    └── src/
        ├── assets/
        │   └── styles.css
        ├── components/
        │   ├── ApplicationForm.jsx
        │   ├── ConfirmModal.jsx
        │   ├── LoadingSpinner.jsx
        │   ├── Navbar.jsx
        │   ├── SearchAndFilter.jsx
        │   ├── Sidebar.jsx
        │   ├── StatisticsCards.jsx
        │   └── StatusBadge.jsx
        ├── pages/
        │   ├── AddApplication.jsx
        │   ├── ApplicationDetails.jsx
        │   ├── ApplicationList.jsx
        │   ├── Dashboard.jsx
        │   └── EditApplication.jsx
        ├── services/
        │   ├── api.js
        │   └── constants.js
        ├── App.jsx
        └── main.jsx
```

---

## 7. Prerequisites & Installation

### Prerequisites
- **Node.js** v18+ (verified on v22.19.0) and **npm** v9+
- A free **MongoDB Atlas** cluster with a database user and Network Access configured

### Installation
```bash
# 1. Clone the repository
git clone https://github.com/yashaswini-data/trackmate-job-application-tracker.git
cd trackmate-job-application-tracker

# 2. Install backend dependencies
cd server
npm install

# 3. Install frontend dependencies
cd ../client
npm install
```

---

## 8. Environment Configuration

Never commit `.env` files or database credentials. Both `.env` files are excluded via `.gitignore`.

### Backend (`server/.env`)
Copy `server/.env.example` to `server/.env` and fill in your MongoDB Atlas credentials:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/trackmate?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
```

### Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 9. Running the Application

Open two terminals in the project root:

**Terminal 1 – Start Backend Server:**
```bash
cd server
npm run dev
```
Expected output:
```text
MongoDB connected: <your-atlas-shard-host>
Server running in development mode on port 5000
```

**Terminal 2 – Start React Frontend:**
```bash
cd client
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 10. API Documentation

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description | Success Code |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Check server and MongoDB connection status | `200` (`503` if DB down) |
| `GET` | `/api/applications` | Retrieve applications (supports `?search=`, `?status=`, `?sort=newest\|oldest`) | `200` |
| `GET` | `/api/applications/:id` | Retrieve a single application by MongoDB ID | `200` |
| `POST` | `/api/applications` | Create a new application | `201` |
| `PUT` | `/api/applications/:id` | Update an existing application | `200` |
| `DELETE` | `/api/applications/:id` | Delete an application | `200` |

### Example Request (`POST /api/applications`)
```json
{
  "companyName": "Frigga Cloud Labs",
  "jobRole": "Software Developer Intern",
  "jobType": "Internship",
  "applicationDate": "2026-12-10",
  "status": "Interview",
  "location": "Remote",
  "applicationLink": "https://friggacloud.com/careers",
  "description": "MERN stack internship role",
  "notes": "Technical assessment completed"
}
```

### Standard Error Responses
- `400 Bad Request` – Invalid ObjectId, missing required fields, invalid URL, invalid `status`/`sort` query, non-object/empty body, or unknown-only update payload
- `404 Not Found` – Record or route does not exist
- `503 Service Unavailable` – Database connection unavailable

---

## 11. Screenshots

### Dashboard
![TrackMate Dashboard](./docs/screenshots/app/dashboard.png)

### Applications List (Search, Filter & Sort)
![Applications List](./docs/screenshots/app/applications-list.png)

### Add Application Form
![Add Application Form](./docs/screenshots/app/add-application.png)

### Application Details
![Application Details](./docs/screenshots/app/application-details.png)

---

## 12. Testing & Verification Details

> **Note on Automated Tests:** No project-specific unit or integration test suites (e.g., Jest, Supertest, or Vitest) are configured in `server/package.json` or `client/package.json`. Verification was performed through live API endpoint testing, end-to-end browser QA, linting, and production builds.

### Checks Executed
- **Frontend Linter (`cd client && npm run lint`):** `oxlint` passed across 18 files with **0 warnings and 0 errors**.
- **Frontend Production Build (`cd client && npm run build`):** `vite build` succeeded with 0 errors.
- **Backend Syntax Check (`node --check`):** All backend modules passed syntax verification.
- **Live API & E2E Browser Workflows Verified Against MongoDB Atlas:**
  1. Creating applications via `POST /api/applications` and the React form (`201 Created`)
  2. Retrieving single and full application lists (`GET` `200 OK`)
  3. Updating application details and status (`PUT` `200 OK`)
  4. Deleting records through the confirmation modal (`DELETE` `200 OK`)
  5. Searching by company/role (including regex characters like `C++`)
  6. Filtering by status and sorting by date (`newest` / `oldest`)
  7. Verifying Dashboard KPI totals and status percentage breakdowns
  8. Testing invalid form inputs (empty required fields, invalid URLs) and Code0 backend validation guards (`null` body, array body, unknown-only `PUT`, invalid `applicationDate`, invalid `sort` all returning `400 Bad Request`)
  9. Testing malformed MongoDB IDs (`400`) and non-existent ObjectIds (`404`)
  10. Testing missing `MONGO_URI`, invalid DB auth, and offline backend error UI recovery (`Retry`)

---

## 13. Code0 AI Development Experience

Using the **Code0 VS Code Extension (`frigga.code0`)** during development provided structured architectural walkthroughs and caught subtle edge cases across both the backend and frontend before final submission. Code0 was especially helpful in spotting API validation loopholes (such as unknown-only `PUT` payloads and unvalidated `sort` parameters), React route-reuse hazards, and credential hygiene checks—while every suggestion was independently inspected and verified against the codebase.

---

## 14. Documented Code0 Activities

Full details (purpose, prompts, findings, independent verification, and outcomes) are recorded in [CODE0_DEVELOPMENT_LOG.md](./CODE0_DEVELOPMENT_LOG.md):

1. **Activity 1 – Project Architecture Analysis:** Mapped the full MERN request lifecycle across React pages, Axios service, Express routes/controllers, Mongoose schema, and MongoDB Atlas config.
2. **Activity 2 – Backend REST API Review:** Identified null/non-object body handling, unknown-only updates, `applicationDate` validation conflicts, invalid `sort` values, missing pagination, and missing authentication.
3. **Activity 3 – Frontend Code Review:** Identified stale route state, missing response-shape guards, `AbortController` cancellation opportunities, invalid edit-date handling, and duplicate submission protection.
4. **Activity 4 – Final Submission-Readiness Review:** Caught credential exposure in `server/.env.example`, validation parity gaps, missing root `README.md`, and the absence of automated test scripts.

### Code0 VS Code Session Evidence

| Session | Screenshot |
| :--- | :--- |
| **Initial Setup** | ![Code0 Setup in VS Code](./docs/screenshots/code0/code0-setup.jpg) |
| **Activity 1 – Architecture Analysis** | ![Code0 Activity 1](./docs/screenshots/code0/code0-activity-1.jpg) |
| **Activity 2 – Backend API Review** | ![Code0 Activity 2](./docs/screenshots/code0/code0-activity-2.jpg) |
| **Activity 3 – Frontend Code Review** | ![Code0 Activity 3](./docs/screenshots/code0/code0-activity-3.jpg) |
| **Activity 4 – Final Submission Review** | ![Code0 Activity 4](./docs/screenshots/code0/code0-activity-4.jpg) |

---

## 15. Known Limitations & Future Improvements

### Known Limitations (Identified During Code0 Reviews)
1. **No User Authentication / Multi-User Isolation:** All `/api/applications` routes are unauthenticated; TrackMate currently operates as a single-user local/personal tracker.
2. **No Server-Side Pagination:** `GET /api/applications` returns all matching documents in one response, which is fast for student-scale pipelines (tens to hundreds of applications) but would not scale well for thousands of records.
3. **No Automated Test Suite:** Neither `server/` nor `client/` has automated Jest/Supertest/Vitest test files or CI test scripts; regression testing relies on manual API and browser QA.
4. **No Rate Limiting or Helmet Security Headers:** Basic input validation and CORS are enforced, but production hardening middleware (e.g., `helmet`, `express-rate-limit`) is not yet added.

### Planned Future Improvements
- Add JWT-based user registration and login so each user manages private applications
- Implement paginated API queries (`?page=&limit=`) and table pagination controls
- Add automated backend integration tests (Jest + Supertest) and frontend component tests (Vitest + React Testing Library)
- Support CSV/JSON export of application history and interview reminder notifications
