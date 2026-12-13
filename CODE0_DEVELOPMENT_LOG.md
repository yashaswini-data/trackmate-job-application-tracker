# Code0 AI Development Log – TrackMate

This document records the **four actual development and review activities** performed using the **Code0 VS Code Extension (`frigga.code0`)** during the implementation and hardening of **TrackMate – Job Application Tracker**.

---

## Summary of Activities

| # | Activity | Focus Area | Primary Outcome |
| :--- | :--- | :--- | :--- |
| 1 | Project Architecture Analysis | Full MERN request lifecycle & folder separation | Verified clean separation between React pages, Axios service, Express routes/controllers, Mongoose model, and DB config |
| 2 | Backend REST API Review | `applicationController.js` & `Application.js` | Identified 6 edge-case/validation & scalability gaps; fixed 4 safely and documented 2 as known limitations |
| 3 | Frontend Code Review | React pages, `ApplicationForm.jsx`, `api.js`, `constants.js` | Identified 5 state/network/validation risks; fixed all 5 cleanly |
| 4 | Final Submission-Readiness Review | Security, validation consistency, docs, and testing | Caught credential exposure in `server/.env.example`, missing `README.md`, and absence of automated test scripts |

---

## Activity 1: Project Architecture Analysis

- **Purpose:** Verify that the frontend, API service layer, backend Express modules, and MongoDB connection follow clean MERN architecture and are easy to trace and explain in a technical interview.
- **Prompt Given to Code0:**
  > *"Analyze the overall TrackMate MERN project architecture across the React pages, Axios API service (`client/src/services/api.js`), Express routes and controllers, Mongoose `Application` model, and MongoDB configuration (`server/config/db.js`). Explain the end-to-end request flow."*
- **Code0 Findings & Output:**
  - Inspected `client/src/pages/*`, `client/src/services/api.js`, `server/routes/applicationRoutes.js`, `server/controllers/applicationController.js`, `server/models/Application.js`, and `server/config/db.js`.
  - Traced and explained the complete request lifecycle: React component -> Axios `apiClient` -> Express CORS & JSON middleware -> `applicationRoutes.js` (with `validateObjectId`) -> `applicationController.js` -> Mongoose schema validation -> MongoDB Atlas -> centralized `errorMiddleware.js`.
- **Independent Verification & Outcome:**
  - Cross-checked the traced flow against every file on disk and confirmed `server/routes/applicationRoutes.js` contains no business logic and `client/src/pages/*` never calls `axios` directly outside `client/src/services/api.js`.
  - Used this verified architecture flow for technical documentation and interview readiness.

---

## Activity 2: Backend REST API Review

- **Purpose:** Audit the Express REST API endpoints (`GET`, `POST`, `PUT`, `DELETE`) and Mongoose schema for unhandled edge cases, validation loopholes, and security gaps.
- **Prompt Given to Code0:**
  > *"Review `server/controllers/applicationController.js`, `server/models/Application.js`, and `server/middleware/*` for input validation issues, edge-case bugs, HTTP status code accuracy, and missing production safeguards."*
- **Code0 Findings:**
  1. **Null / non-object request-body handling:** `POST` and `PUT` checked `!req.body || Object.keys(req.body).length === 0`, which could allow non-plain-object JSON payloads such as arrays (`["bad"]`) or primitives to pass initial checks.
  2. **Unknown-only updates:** `PUT /api/applications/:id` filtered allowed fields with `pickAllowedFields(req.body)`, meaning a payload containing only unknown keys (e.g., `{"foo": "bar"}`) produced an empty update `{}` and returned `200 OK` without modifying anything.
  3. **Application-date validation conflict:** Combining `required: true` with `default: Date.now` alongside `PUT` updates allowed empty/invalid date inputs (`""`, `null`, `"not-a-date"`) to surface inconsistent or generic errors instead of a consistent `400` validation message.
  4. **Invalid `sort` query values:** `GET /api/applications?sort=invalid` silently defaulted to `newest` instead of returning `400 Bad Request` (unlike invalid `status` filters).
  5. **Missing pagination:** `GET /api/applications` returns all matching records in a single query without `page` / `limit` parameters.
  6. **Missing authentication:** All `/api/applications` endpoints are open without user accounts or JWT/session protection.
- **Independent Verification & Action Taken:**
  - **Fixed safely in [server/controllers/applicationController.js](file:///c:/Users/yasha/OneDrive/文档/TrackMate/server/controllers/applicationController.js):**
    - Added `isPlainObject(req.body)` validation on `POST` and `PUT`.
    - Added empty-updates guard (`Object.keys(updates).length === 0` -> `400 No valid fields provided for update`) in `updateApplication`.
    - Added explicit `validateApplicationDateField()` validation on `POST` and `PUT` to reject `null`, `""`, booleans, or unparseable dates with `400`.
    - Added `ALLOWED_SORTS` validation (`newest`, `oldest`) returning `400` for unrecognized `sort` values.
  - **Documented as Known Limitations / Future Improvements (per scope):** Missing pagination and missing authentication were intentionally not implemented at this stage and are documented in `README.md`.
- **Outcome:** All 4 validation/edge-case fixes passed `node --check` syntax verification without altering existing API contracts; live endpoint re-verification is pending MongoDB Atlas IP whitelist refresh.

---

## Activity 3: Frontend Code Review

- **Purpose:** Identify React state bugs, network race conditions, date-formatting issues, and form submission edge cases across `client/src/`.
- **Prompt Given to Code0:**
  > *"Review `client/src/pages/*`, `client/src/components/ApplicationForm.jsx`, `client/src/services/api.js`, and `client/src/services/constants.js` for stale state, error handling, request lifecycle, date edge cases, and form submission issues."*
- **Code0 Findings:**
  1. **Stale route state:** Navigating between dynamic `:id` routes (`/applications/:id` or `/applications/:id/edit`) could reuse mounted component state or initial `ApplicationForm` state if not keyed by `:id`.
  2. **Missing response-shape guards:** Pages assumed `result.data` was always an array or valid application object with `_id`, risking runtime crashes if an unexpected response shape arrived.
  3. **Request cancellation opportunities:** `useEffect` data loaders ignored stale responses via boolean flags instead of aborting in-flight Axios requests on unmount or dependency change.
  4. **Invalid edit-date handling:** `toInputDate()` previously fell back to `new Date().toISOString()` on invalid dates (masking corrupted dates and using UTC instead of local calendar date for new forms), and `validateForm()` did not verify date format/parseability.
  5. **Duplicate submission protection:** Relying only on async React `isSubmitting` / `isDeleting` state left a brief window where rapid double-clicks could dispatch duplicate `POST`, `PUT`, or `DELETE` calls.
- **Independent Verification & Action Taken:**
  - **Fixed in [client/src/pages/EditApplication.jsx](file:///c:/Users/yasha/OneDrive/文档/TrackMate/client/src/pages/EditApplication.jsx) & [client/src/pages/ApplicationDetails.jsx](file:///c:/Users/yasha/OneDrive/文档/TrackMate/client/src/pages/ApplicationDetails.jsx):** Wrapped views with `key={id}` (and `key={application._id}` on `ApplicationForm`) so route `:id` changes always start with clean state.
  - **Fixed in [client/src/services/api.js](file:///c:/Users/yasha/OneDrive/文档/TrackMate/client/src/services/api.js) & pages:** Added `extractApplicationsList()`, `extractApplicationItem()`, and `AbortController` `signal` cancellation (`isRequestCanceled()`).
  - **Fixed in [client/src/services/constants.js](file:///c:/Users/yasha/OneDrive/文档/TrackMate/client/src/services/constants.js) & [client/src/components/ApplicationForm.jsx](file:///c:/Users/yasha/OneDrive/文档/TrackMate/client/src/components/ApplicationForm.jsx):** Added `getTodayLocalInputDate()`, returned `''` for invalid non-empty dates in `toInputDate()`, and added `YYYY-MM-DD` / valid-date checks in `validateForm()`.
  - **Fixed in [AddApplication.jsx](file:///c:/Users/yasha/OneDrive/文档/TrackMate/client/src/pages/AddApplication.jsx), [EditApplication.jsx](file:///c:/Users/yasha/OneDrive/文档/TrackMate/client/src/pages/EditApplication.jsx), [ApplicationList.jsx](file:///c:/Users/yasha/OneDrive/文档/TrackMate/client/src/pages/ApplicationList.jsx), & [ApplicationDetails.jsx](file:///c:/Users/yasha/OneDrive/文档/TrackMate/client/src/pages/ApplicationDetails.jsx):** Added synchronous `useRef` submission/deletion locks.
- **Outcome:** Re-ran `npm run lint` (`0 warnings, 0 errors`) and `npm run build` (`vite build` succeeded).

---

## Activity 4: Final Submission-Readiness Review

- **Purpose:** Perform a pre-GitHub submission audit covering credential safety, validation parity, documentation completeness, and testing honesty.
- **Prompt Given to Code0:**
  > *"Perform a final submission-readiness review of the entire TrackMate repository for public GitHub release. Check environment templates, `.gitignore`, frontend/backend validation consistency, documentation, and testing status."*
- **Code0 Findings:**
  1. **Credential exposure in `server/.env.example`:** Non-placeholder database username and password had been placed in the tracked template file `server/.env.example`.
  2. **Validation inconsistencies:** Minor parity gaps between frontend and backend validation (addressed in Activities 2 & 3).
  3. **Missing root `README.md`:** No root-level project documentation existed yet.
  4. **Absence of project-specific automated test scripts:** Neither `server/package.json` nor `client/package.json` includes an automated unit/integration test runner (such as Jest, Supertest, or Vitest); verification relied on manual API checks, browser QA, `oxlint`, and `vite build`.
- **Independent Verification & Action Taken:**
  - **Security Fix:** Scrubbed `server/.env.example` back to safe `<username>:<password>@<cluster-url>` placeholders and strengthened `.gitignore` to ignore `.env.*`, `server/.env.*`, and `client/.env.*` while keeping `!.env.example` templates tracked.
  - **Documentation:** Created root `README.md` and `CODE0_DEVELOPMENT_LOG.md` with transparent testing details and known limitations (explicitly noting the lack of automated test suites without fabricating test coverage).
- **Outcome:** Repository is clean, secret-free, documented, and ready for GitHub initialization and submission.

---

## Code0 VS Code Session Screenshots

- **Initial Code0 Prompting in VS Code:**
  ![Code0 Setup](./docs/screenshots/code0/code0-setup.jpg)

- **Activity 1 – Architecture Analysis:**
  ![Code0 Activity 1](./docs/screenshots/code0/code0-activity-1.jpg)

- **Activity 2 – Backend REST API Review:**
  ![Code0 Activity 2](./docs/screenshots/code0/code0-activity-2.jpg)

- **Activity 3 – Frontend Code Review:**
  ![Code0 Activity 3](./docs/screenshots/code0/code0-activity-3.jpg)

- **Activity 4 – Final Submission-Readiness Review:**
  ![Code0 Activity 4](./docs/screenshots/code0/code0-activity-4.jpg)
