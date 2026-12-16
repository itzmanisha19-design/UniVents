# UniVents — Master Implementation Plan (Phase 1 to Phase 6)

This is the complete, step-by-step execution blueprint to finish **UniVents** and satisfy **100% of your syllabus** (27-Nov-2026 through 19-Dec-2026).  
For the syllabus-to-file audit table, see [SYLLABUS_PLAN.md](./SYLLABUS_PLAN.md).

---

## Current Baseline (Already Working)
- **Backend (`backend/`)**: Java 21 + Spring Boot 3.4.3 + PostgreSQL (`univents` DB) + JPA/Hibernate + Spring Security + JWT (`jjwt`) + CORS + `@RestControllerAdvice` (`GlobalExceptionHandler`).
- **Frontend (`frontend/`)**: React 19 + Vite + React Router (`App.jsx`) + Fetch API (`services/api.js`) + `AuthContext.jsx` + Tailwind CSS.
- **Stub Pages Ready to Be Built**: `ExploreEvents.jsx`, `MyEvents.jsx`, `MySubmissions.jsx`, `EventManagement.jsx`, `SubmissionManagement.jsx`, plus `/about` and `/student/saved` placeholders in `App.jsx`.

---

**Syllabus Topics Covered:** REST APIs, CRUD Operations, Fetch API, Async/Promises, React Hooks (`useState`, `useEffect`), React Router, File Upload & Storage (Server + Cloud).
## Phase 1 — Finish Core Full-Stack Features & File Upload

### Step 1.1 — Backend Local File Upload & Static Serving (`uploads/posters/`)
- **Files to Create / Edit**:
  - `backend/src/main/java/com/univents/service/FileStorageService.java` *(new)*
  - `backend/src/main/java/com/univents/controller/FileController.java` *(new)*
  - `backend/src/main/java/com/univents/config/WebConfig.java` *(new)*
  - `backend/src/main/java/com/univents/config/SecurityConfig.java` *(edit)*
  - `backend/src/main/resources/application.yml` *(edit)*
- **What to Implement**:
  1. Add `spring.servlet.multipart.max-file-size: 5MB` and `app.upload.dir: uploads/posters` in `application.yml`.
  2. In `FileStorageService`, validate file extension/MIME type (`image/png`, `image/jpeg`, `image/webp`), generate a UUID filename, save to `uploads/posters/`, and return the relative URL `/uploads/posters/<filename>`.
  3. In `FileController`, expose `POST /api/files/upload` (`@RequestParam("file") MultipartFile file`) returning `{ "url": "http://localhost:8080/uploads/posters/...", "filename": "...", "storage": "local" }`.
  4. In `WebConfig`, implement `WebMvcConfigurer.addResourceHandlers` to serve `/uploads/**` from `file:uploads/`.
  5. In `SecurityConfig`, add `.requestMatchers(HttpMethod.GET, "/uploads/**").permitAll()`.
- **Verify**: Upload an image via `curl` or Postman with a JWT token and open the returned URL in the browser.

### Step 1.2 — Cloud Storage Option (Firebase Storage)
- **Files to Edit**:
  - `frontend/src/services/firebase.js`
  - `frontend/src/services/api.js` (or `api.ts` in Phase 2)
- **What to Implement**:
  1. Import `getStorage`, `ref`, `uploadBytes`, `getDownloadURL` from `firebase/storage` in `firebase.js`.
  2. Create a helper `uploadPosterImage(file)`:
     - If real Firebase env vars (`VITE_FIREBASE_STORAGE_BUCKET` != `"dummy-storage-bucket"`) are configured, upload to Firebase Cloud Storage under `posters/<timestamp>_<name>` and return the cloud `downloadURL`.
     - Otherwise, automatically fall back to `POST /api/files/upload` (local Spring Boot server storage) using `FormData` (note: do **not** set `Content-Type: application/json` when sending `FormData`).
- **Verify**: Both local server upload and cloud storage upload paths are cleanly implemented and demonstrable.

### Step 1.3 — Complete Student Portal Pages
- **Files to Create / Edit**:
  - `frontend/src/pages/ExploreEvents.jsx` *(build full UI)*
  - `frontend/src/pages/MyEvents.jsx` *(build full UI)*
  - `frontend/src/pages/MySubmissions.jsx` *(build full UI)*
  - `frontend/src/pages/SavedEvents.jsx` *(new — replaces placeholder)*
  - `frontend/src/pages/About.jsx` *(new — replaces placeholder)*
  - `frontend/src/components/EventCard.jsx` *(wire register & bookmark actions)*
  - `frontend/src/App.jsx` *(replace `<Placeholder />` routes)*
- **What to Implement**:
  1. **ExploreEvents**: Search bar, category chips, fetch via `eventsApi.listApproved({ category, search })`, render `EventCard` grid with **Register / Unregister** and **Save / Unsave** actions.
  2. **MyEvents**: Fetch `studentApi.getRegistrations()`, display upcoming/past registered events with cancel-registration button.
  3. **SavedEvents (`/student/saved`)**: Fetch `studentApi.getSavedEvents()`, display bookmarked events with quick unsave & register buttons.
  4. **MySubmissions**: Form to submit a new club event proposal (`title`, `description`, `category`, `proposedDate`, `proposedVenue`, `clubName`, and **poster file upload** via `uploadPosterImage`), plus table/cards showing `PENDING` / `APPROVED` / `REJECTED` status & `adminRemarks`.
  5. **About (`/about`)**: Clean UniVents overview page (features, club workflow, tech stack).

### Step 1.4 — Complete Admin Portal Pages
- **Files to Edit**:
  - `frontend/src/pages/EventManagement.jsx` *(build full CRUD UI)*
  - `frontend/src/pages/SubmissionManagement.jsx` *(build full approval/rejection UI)*
- **What to Implement**:
  1. **EventManagement**: Modal/form to Create & Edit events (`adminApi.createEvent`, `adminApi.updateEvent`) with **poster file upload**, featured toggle, capacity, and Delete button (`adminApi.deleteEvent`).
  2. **SubmissionManagement**: Fetch `adminApi.getSubmissions()`, preview submitted posters, and Approve or Reject with `adminRemarks` (`adminApi.reviewSubmission` — backend automatically publishes approved submissions into `events`).

- **Phase 1 Done Criteria**: Every page in `App.jsx` works end-to-end against Spring Boot + PostgreSQL, with no `<Placeholder />` components left and working image upload.

---

## Phase 2 — Frontend Syllabus Stack (TypeScript, Styled Components & Redux)
**Syllabus Topics Covered:** Intro to TypeScript, Integrate TypeScript with React, Traditional CSS & Styled Components, State Management & Redux.

### Step 2.1 — Add TypeScript Configuration & Shared Domain Types
- **Commands**:
  ```powershell
  cd frontend
  npm install -D typescript
  ```
- **Files to Create**:
  - `frontend/tsconfig.json` (`allowJs: true`, `jsx: "react-jsx"`, `strict: true`, `noEmit: true`)
  - `frontend/src/types/models.ts`
- **What to Implement**:
  - Define TypeScript interfaces matching backend DTOs: `User`, `EventItem`, `EventRequest`, `RegistrationItem`, `SubmissionItem`, `FeedbackItem`, `AdminDashboardStats`, `ApiErrorPayload`.
  - Add `"typecheck": "tsc --noEmit"` script in `frontend/package.json`.

### Step 2.2 — Migrate Core API & Components to TypeScript (`.ts` / `.tsx`)
- **Files to Convert**:
  - `frontend/src/services/api.js` → `frontend/src/services/api.ts` (generic `apiFetch<T>(path, options?): Promise<T>`, typed `authApi`, `eventsApi`, `studentApi`, `adminApi`, `filesApi`)
  - `frontend/src/components/EventCard.jsx` → `frontend/src/components/EventCard.tsx` (explicit `EventCardProps` interface)
  - `frontend/src/pages/SavedEvents.jsx` → `frontend/src/pages/SavedEvents.tsx`
- **Verify**: `npm run typecheck` passes with zero errors and `npm run build` succeeds.

### Step 2.3 — Traditional CSS + Styled Components
- **Commands**:
  ```powershell
  npm install styled-components
  ```
- **Files to Create / Edit**:
  - `frontend/src/styles/components.css` *(traditional CSS for card hover transitions, glass badges, custom scrollbars)*
  - `frontend/src/components/styled/StyledUI.ts` *(new)*
- **What to Implement**:
  - Build typed styled-components in `StyledUI.ts`:
    - `StatusBadge` (`$status: 'approved' | 'pending' | 'rejected' | 'open' | 'resolved'`)
    - `StyledPrimaryButton` (theme-consistent `#9A0002` cherry button with hover/disabled states)
    - `PosterFrame` (aspect-ratio container with subtle shadow)
  - Use `StatusBadge` in `MySubmissions.jsx` and `SubmissionManagement.jsx`, and `StyledPrimaryButton` / `PosterFrame` in `EventCard.tsx`.

### Step 2.4 — Add Redux Toolkit for Events & Portal State
- **Commands**:
  ```powershell
  npm install @reduxjs/toolkit react-redux
  ```
- **Files to Create / Edit**:
  - `frontend/src/store/store.ts` *(configureStore + `RootState` & `AppDispatch` types)*
  - `frontend/src/store/hooks.ts` *(typed `useAppDispatch`, `useAppSelector`)*
  - `frontend/src/store/eventsSlice.ts` *(slice + async thunks)*
  - `frontend/src/main.jsx` *(wrap `<App />` with `<Provider store={store}>`)*
  - `frontend/src/pages/ExploreEvents.jsx` & `SavedEvents.tsx` *(consume Redux state)*
- **What to Implement**:
  - `eventsSlice.ts` state: `items: EventItem[]`, `savedIds: string[]`, `registeredIds: string[]`, `selectedCategory: string`, `searchQuery: string`, `loading: boolean`, `error: string | null`.
  - Async thunks (`createAsyncThunk`): `fetchEvents`, `fetchSavedEvents`, `toggleSaveEvent`, `toggleRegisterEvent`.
  - Synchronous reducers: `setCategoryFilter`, `setSearchQuery`, `clearEventsError`.

- **Phase 2 Done Criteria**: TypeScript type-checks cleanly, Styled Components + Traditional CSS are visibly used in UI, and Redux Toolkit manages live event exploration/saving/registration state.

---

## Phase 3 — SQL Fundamentals, Joins, Subqueries & Analytics Endpoint
**Syllabus Topics Covered:** DDL (`CREATE`, `ALTER`), DML (`INSERT`, `UPDATE`, `DELETE`), Clauses (`WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`), `INNER`/`OUTER` Joins, Nested Subqueries, Database Normalization.

### Step 3.1 — Create Documented SQL Script (`syllabus_queries.sql`)
- **Files to Create**:
  - `backend/src/main/resources/db/syllabus_queries.sql` *(new)*
- **What to Include** (all runnable against PostgreSQL `univents` DB):
  1. **DDL (`ALTER TABLE`)**: Add an optional `registration_deadline DATE` or `contact_email VARCHAR(255)` column to `events` (and keep `Event.java` in sync if desired).
  2. **DML (`INSERT`, `UPDATE`, `DELETE`)**: Sample queries demonstrating inserting an event, updating event capacity/status, and deleting a test record.
  3. **Clauses (`WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`)**:
     - Category breakdown: `SELECT category, COUNT(*) AS event_count FROM events WHERE status = 'APPROVED' GROUP BY category HAVING COUNT(*) >= 1 ORDER BY event_count DESC;`
  4. **`INNER JOIN` & `LEFT OUTER JOIN`**:
     - `INNER JOIN`: Student registrations joined with `users` and `events`.
     - `LEFT OUTER JOIN`: All `events` left-joined with `event_registrations` so even events with `0` registrations appear with `COUNT(er.id)`.
  5. **Nested Subquery**:
     - Events whose registration count is greater than the average registration count across all events.
  6. **Normalization Note**: Comments explaining 1NF/2NF/3NF in `schema.sql` (`user_interests`, `user_skills`, `user_preferred_event_types`, junction tables `event_registrations` and `saved_events`).

### Step 3.2 — Wire Live SQL Join + `GROUP BY` + `HAVING` Analytics into Backend & Admin UI
- **Files to Edit**:
  - `backend/src/main/java/com/univents/repository/EventRepository.java`
  - `backend/src/main/java/com/univents/dto/PortalDtos.java`
  - `backend/src/main/java/com/univents/service/AdminService.java`
  - `backend/src/main/java/com/univents/controller/AdminController.java`
  - `frontend/src/services/api.ts`
  - `frontend/src/pages/AdminDashboard.jsx`
- **What to Implement**:
  1. Add a native/JPQL `@Query` in `EventRepository` using `LEFT JOIN`, `GROUP BY`, `HAVING`, and `ORDER BY` to return category-wise event count and total registrations (`CategoryAnalyticsDto`).
  2. Expose `GET /api/admin/analytics` in `AdminController`.
  3. Render a **"Category Analytics (SQL Join + Group By)"** table/summary card inside `AdminDashboard.jsx`.

- **Phase 3 Done Criteria**: `syllabus_queries.sql` executes cleanly in `psql`/`pgAdmin`, and `AdminDashboard.jsx` displays live aggregated analytics from the `@Query` join endpoint.

---

## Phase 4 — Automated Testing (JUnit 5 + Mockito & Jest + React Testing Library)
**Syllabus Topics Covered:** Unit testing in Java using JUnit and Mockito; React testing using Jest and React Testing Library.

### Step 4.1 — Java Unit & Controller Tests (JUnit 5 + Mockito)
- **Files to Create / Update**:
  - `backend/src/test/java/com/univents/service/AuthServiceTest.java` *(new)*
  - `backend/src/test/java/com/univents/service/EventServiceTest.java` *(new)*
  - `backend/src/test/java/com/univents/service/StudentPortalServiceTest.java` *(new)*
  - `backend/src/test/java/com/univents/controller/EventControllerTest.java` *(new)*
- **What to Test**:
  1. `AuthServiceTest` (`@ExtendWith(MockitoExtension.class)`): signup succeeds with hashed password + JWT; duplicate email throws `ApiException(CONFLICT)`; login with wrong password fails.
  2. `EventServiceTest`: `listApprovedEvents` filters by `category` and `search`; `createEvent` saves with creator; `deleteEvent` throws `NOT_FOUND` for missing ID.
  3. `StudentPortalServiceTest`: registering twice throws conflict; capacity-full event rejects registration; saving/unsaving works.
  4. `EventControllerTest` (`@WebMvcTest(EventController.class)` + `@MockitoBean` / `MockMvc`): verifies `GET /api/events` returns `200 OK` JSON and `GlobalExceptionHandler` formats `404` JSON cleanly.
- **Verify**: Run `.\mvnw.cmd test` inside `backend/` — all tests pass.

### Step 4.2 — React Component Tests (Jest + React Testing Library)
- **Commands**:
  ```powershell
  cd frontend
  npm install -D jest @testing-library/react @testing-library/jest-dom @testing-library/user-event jest-environment-jsdom @babel/preset-env @babel/preset-react @babel/preset-typescript
  ```
- **Files to Create / Edit**:
  - `frontend/babel.config.cjs` *(configure `@babel/preset-env`, `@babel/preset-react`, `@babel/preset-typescript`)*
  - `frontend/jest.config.cjs` *(`testEnvironment: 'jsdom'`, `setupFilesAfterEnv`, CSS/asset mocks)*
  - `frontend/src/setupTests.js` *(`import '@testing-library/jest-dom'`)*
  - `frontend/package.json` *(add `"test": "jest"`)*
  - `frontend/src/components/__tests__/EventCard.test.tsx` *(new)*
  - `frontend/src/pages/__tests__/Auth.test.jsx` *(new)*
  - `frontend/src/store/__tests__/eventsSlice.test.ts` *(new — tests Redux reducers)*
- **What to Test**:
  1. `EventCard.test.tsx`: renders event title, venue, category badge; clicking Save/Register calls callback props.
  2. `Auth.test.jsx`: renders Student Login/Signup toggle, submits form, displays validation/API error feedback.
  3. `eventsSlice.test.ts`: verifies `setCategoryFilter`, `setSearchQuery`, and async thunk fulfilled/rejected states.
- **Verify**: Run `npm test` inside `frontend/` — all suites pass.

- **Phase 4 Done Criteria**: `.\mvnw.cmd test` and `npm test` both pass 100% with real assertions.

---

## Phase 5 — Dockerization & Cloud Deployment
**Syllabus Topics Covered:** Deployment Preparation (Docker Basics, Frontend Deployment, Backend Deployment), Full Stack Project Complete & Deploy.

### Step 5.1 — Containerize Backend (`backend/Dockerfile`)
- **Files to Create**:
  - `backend/Dockerfile`
  - `backend/.dockerignore` *(ignore `target/`, `.mvn/`, `uploads/`)*
- **What to Implement**:
  - Stage 1 (`maven:3.9-eclipse-temurin-21`): copy `pom.xml` & `src/`, run `mvn -B -DskipTests package`.
  - Stage 2 (`eclipse-temurin:21-jre-alpine`): copy `target/*.jar` as `app.jar`, expose `8080`, `ENTRYPOINT ["java", "-jar", "app.jar"]`.

### Step 5.2 — Containerize Frontend (`frontend/Dockerfile` + Nginx)
- **Files to Create**:
  - `frontend/Dockerfile`
  - `frontend/nginx.conf`
  - `frontend/.dockerignore` *(ignore `node_modules/`, `dist/`)*
- **What to Implement**:
  - Stage 1 (`node:20-alpine`): `npm ci`, accept `ARG VITE_API_BASE_URL`, run `npm run build`.
  - Stage 2 (`nginx:alpine`): copy `dist/` to `/usr/share/nginx/html` and `nginx.conf` with `try_files $uri $uri/ /index.html;` so React Router refresh routes (`/student/dashboard`, `/admin/events`) never 404.

### Step 5.3 — Full-Stack Local Orchestration (`docker-compose.yml`)
- **Files to Create**:
  - `docker-compose.yml` *(in root `UniVents/`)*
- **Services**:
  1. `db`: `postgres:16-alpine` (or `18-alpine`) with `POSTGRES_DB=univents`, `POSTGRES_USER=postgres`, `POSTGRES_PASSWORD=postgres`, persistent volume `pgdata`, healthcheck (`pg_isready`).
  2. `backend`: builds `./backend`, depends on `db` healthy, passes `DB_URL=jdbc:postgresql://db:5432/univents`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`, maps `8080:8080`, mounts `./backend/uploads:/app/uploads`.
  3. `frontend`: builds `./frontend` with `VITE_API_BASE_URL=http://localhost:8080/api`, maps `5173:80`.
- **Verify**: Run `docker compose up --build` and test full login → event creation → registration flow in browser.

### Step 5.4 — Cloud Deployment Checklist
1. **Database**: Provision managed PostgreSQL (Neon / Supabase / Render PostgreSQL).
2. **Backend**: Deploy `backend/Dockerfile` to Render / Railway / Fly.io with env vars:
   - `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET` (32+ random chars), `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CORS_ALLOWED_ORIGINS=<your-frontend-url>`.
3. **Frontend**: Deploy `frontend/` to Vercel or Netlify with env var:
   - `VITE_API_BASE_URL=<your-backend-url>/api`
   - Add SPA rewrite rule (`vercel.json` or `public/_redirects` `/* /index.html 200`).
4. **Verify**: Open live URL, log in as Admin & Student, create an event, register, and submit feedback.

- **Phase 5 Done Criteria**: App runs both locally in Docker (`docker compose up --build`) and live on cloud URLs.

---

## Phase 6 — GenAI Fundamentals, LLMs & Responsible AI Integration
**Syllabus Topics Covered:** GenAI Fundamentals (AI vs ML vs DL vs GenAI), How LLMs Work (tokens, context window, hallucinations), Responsible AI & Tool Landscape (privacy, bias, misinformation, academic integrity, tool comparison).

### Step 6.1 — Create GenAI & Responsible AI Project Report (`GENAI_RESPONSIBLE_AI.md`)
- **Files to Create**:
  - `GENAI_RESPONSIBLE_AI.md` *(in root `UniVents/`)*
- **What to Document**:
  1. **AI vs ML vs DL vs GenAI in UniVents**:
     - *Predictive ML*: Recommending events or predicting attendance count from past registration numbers.
     - *Generative AI*: Generating engaging event descriptions, club announcements, or feedback summaries.
  2. **5 GenAI Use Cases for UniVents**:
     1. Event description & tagline generator for student club proposals.
     2. Smart interest-based event recommendation summary for students.
     3. Admin moderation assistant (flagging incomplete/unclear submission proposals).
     4. Automated feedback theme summarizer for `FeedbackManagement.jsx`.
     5. Campus FAQ / event schedule Q&A helper.
  3. **Tokenization & Context Window Exercise**:
     - Take a real UniVents event description (~100 words), record word count vs LLM token count (~1.3x words), and explain how context window limits affect how many events can be passed in one prompt.
  4. **Hallucination & Grounding Analysis**:
     - Example of how an ungrounded LLM can hallucinate event dates, venues, or capacities, and why UniVents **must** treat PostgreSQL as the single source of truth.
  5. **Responsible AI Guidelines for UniVents**:
     - **Privacy**: Never send student PII (`email`, `phone`, `studentId`, `dob`) or `JWT_SECRET` / `DB_PASSWORD` to external LLM APIs.
     - **Fairness & Bias**: Review generated event copy so clubs/departments aren't excluded or stereotyped.
     - **Transparency & Verification**: Require human review before publishing AI-assisted event descriptions.
  6. **Tool Comparison Table**: Same UniVents prompt run across ChatGPT, Gemini, Claude, and Copilot comparing tone, accuracy, and formatting.

### Step 6.2 — (Optional Bonus Feature) In-App "AI Draft Helper" with Responsible AI Guardrail
- **Files to Edit / Create**:
  - `frontend/src/pages/MySubmissions.jsx` *(or `EventManagement.jsx`)*
- **What to Implement**:
  - Add a **"Generate Draft Template / Prompt"** helper button for event descriptions that formats the club name, category, and date into a structured event summary template (or calls a backend `/api/ai/draft` endpoint if an API key is configured), accompanied by a visible notice: *"Review all dates, venue, and rules carefully—AI-assisted text may contain inaccuracies."*

- **Phase 6 Done Criteria**: Complete GenAI & Responsible AI documentation + tokenization/comparison exercises ready for viva/presentation (and optional UI helper working cleanly).

---

## Quick Verification Checklist Before Final Submission

| Check | Command / Action | Expected Result |
| :--- | :--- | :--- |
| Backend compiles & tests pass | `cd backend; .\mvnw.cmd test` | `BUILD SUCCESS`, 0 failures |
| Frontend type-check passes | `cd frontend; npm run typecheck` | 0 TypeScript errors |
| Frontend tests pass | `cd frontend; npm test` | All Jest + RTL suites pass |
| Frontend production build | `cd frontend; npm run build` | `dist/` generated cleanly |
| SQL script verified | Run `syllabus_queries.sql` against `univents` DB | All `ALTER`, `JOIN`, `GROUP BY`, `HAVING`, subqueries pass |
| Docker full-stack check | `docker compose up --build` | `db`, `backend`, `frontend` start & communicate |
| Cloud URLs tested | Test live frontend + backend | Auth, CRUD, File Upload, Registration work |

