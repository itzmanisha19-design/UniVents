# UniVents — Full Stack Syllabus Mapping & Implementation Plan

This document maps every topic from your course syllabus (**27-Nov-2026 to 19-Dec-2026**) directly onto your **UniVents** project (`backend/` + `frontend/`), showing:
- **What you already have** (with exact file paths you can show your faculty/reviewer)
- **What is missing or partial**
- **Exactly where and how to implement each missing concept in UniVents**

---

## 1. At-a-Glance Coverage Matrix

| Syllabus Date | Syllabus Topics | Status in UniVents | Where It Lives / Needs to Be Added |
| :--- | :--- | :--- | :--- |
| **27-Nov** | Intro to Spring Boot, Web Services, REST APIs | **Covered** | `backend/pom.xml`, `UniventsBackendApplication.java`, `backend/src/main/java/com/univents/controller/*` |
| **28-Nov** | Spring Boot JPA, Hibernate, CRUD Operations | **Covered** | `application.yml`, `model/*`, `repository/*`, `service/*` |
| **30-Nov** | Spring Security Basics, Exception Handling, Global Exception | **Covered** | `SecurityConfig.java`, `ApiException.java`, `GlobalExceptionHandler.java` |
| **01-Dec** | Basics of JS, JS Functions, DOM & Event Handling | **Covered** | `frontend/src/pages/*`, `frontend/src/components/*` |
| **02-Dec** | Async JS (Promises), Callbacks, Fetch API | **Covered** | `frontend/src/services/api.js` (`apiFetch`, `async/await`, `fetch()`) |
| **04-Dec** | Intro to React JS, JSX, Components, Props, State | **Covered** | `App.jsx`, `EventCard.jsx`, `Navbar.jsx`, pages & layouts |
| **05-Dec** | React Lifecycle, Hooks (`useState`, `useEffect`) | **Covered** | `AuthContext.jsx`, `ExploreEvents.jsx`, `StudentDashboard.jsx`, `AdminDashboard.jsx` |
| **07-Dec** | Intro to TypeScript, React + TS, Traditional CSS, Styled Components | **Partial** | `App.css` & `index.css` exist; **Missing:** TypeScript (`.ts`/`.tsx`) & `styled-components` |
| **08-Dec** | React Router, State Management, Redux | **Partial** | `react-router-dom` in `App.jsx`, Context in `AuthContext.jsx`; **Missing:** Redux Toolkit |
| **09-Dec** | CORS, Connect React with Spring Boot, Handle API Responses | **Covered** | `SecurityConfig.java` (`corsConfigurationSource`), `frontend/src/services/api.js` |
| **11-Dec** | SQL DDL/DML (`CREATE`, `ALTER`, `GROUP BY`, `HAVING`), Joins, Subqueries, Normalization, DB Connection | **Partial** | `schema.sql` (normalized `CREATE TABLE`s), PostgreSQL connected; **Missing:** `ALTER` migration, explicit `JOIN`/subquery/`GROUP BY`/`HAVING` analytics queries |
| **12-Dec** | File Upload & Storage (Server + Cloud), JWT, API Routes | **Partial** | JWT (`JwtService.java`, `JwtAuthenticationFilter.java`) & API Routes covered; **Missing:** `MultipartFile` upload + server/cloud storage |
| **14-Dec** | Testing Java (JUnit + Mockito) & Testing React (Jest + RTL) | **Missing** | `UniventsBackendApplicationTests.java` only has a dummy test; no React tests yet |
| **15-Dec** | Deployment Preparation (Docker Basics, Frontend & Backend Deploy) | **Missing** | No `Dockerfile` or `docker-compose.yml` yet |
| **16-Dec & 18-Dec** | Full Stack Project Complete & Deploy | **In Progress** | Complete `/about` and `/student/saved` placeholders in `App.jsx` + deploy |
| **19-Dec** | GenAI Fundamentals, How LLMs Work, Responsible AI & Tool Landscape | **Not Added** | Theory/documentation deliverable + optional AI feature in UniVents |

---

## 2. Detailed Topic-by-Topic Mapping & Where to Use Each Concept

### 27-Nov-2026 — Spring Boot, Web Services & REST APIs (Already Implemented)
- **Introduction to Spring Boot & Configuration**:
  - `backend/pom.xml` (Spring Boot `3.4.3`, Java `21`, Web, JPA, Security, Validation, PostgreSQL, JJWT)
  - `backend/src/main/java/com/univents/UniventsBackendApplication.java`
  - `backend/src/main/resources/application.yml` (port `8080`, datasource, JPA, JWT, CORS, admin seed config)
- **Spring Boot Web Services & REST APIs**:
  - `AuthController.java` (`/api/auth/signup`, `/api/auth/login`, `/api/auth/me`)
  - `EventController.java` (`GET /api/events`, `GET /api/events/{id}`)
  - `StudentPortalController.java` (register, save, submissions, feedback)
  - `AdminController.java` (dashboard stats, student ban, event CRUD, submission review)
  - `UserController.java` (`PUT /api/users/me/profile`)

---

### 28-Nov-2026 — Spring Boot JPA, Hibernate & CRUD Operations (Already Implemented)
- **JPA & Hibernate Persistence**:
  - `application.yml` (`spring.jpa.hibernate.ddl-auto: update`, `PostgreSQLDialect`)
  - Entities in `backend/src/main/java/com/univents/model/`: `User`, `Event`, `EventRegistration`, `SavedEvent`, `EventSubmission`, `Feedback`
  - Repositories in `backend/src/main/java/com/univents/repository/` extending `JpaRepository<Entity, UUID>`
- **CRUD Operations**:
  - **Create**: `POST /api/admin/events`, `POST /api/student/submissions`, `POST /api/student/feedback`
  - **Read**: `GET /api/events`, `GET /api/events/{id}`, `GET /api/student/registrations`
  - **Update**: `PUT /api/admin/events/{id}`, `PUT /api/users/me/profile`, `PATCH /api/admin/students/{id}/ban`
  - **Delete**: `DELETE /api/admin/events/{id}`, `DELETE /api/events/{id}/register`, `DELETE /api/events/{id}/save`

---

### 30-Nov-2026 — Spring Security, Validation & Global Exception Handling (Already Implemented)
- **Spring Security Basics**:
  - `backend/src/main/java/com/univents/config/SecurityConfig.java` (`BCryptPasswordEncoder`, stateless sessions, role-based access `/api/admin/**` → `ADMIN`, `@PreAuthorize`)
- **Exception Handling & Validation**:
  - `jakarta.validation` annotations in `dto/AuthDtos.java`, `dto/EventDtos.java`, `dto/PortalDtos.java` with `@Valid` in controllers
  - Custom `ApiException.java`
- **Global Exception Handling**:
  - `backend/src/main/java/com/univents/exception/GlobalExceptionHandler.java` (`@RestControllerAdvice` handling `ApiException`, `BadCredentialsException`, `AccessDeniedException`, `MethodArgumentNotValidException`, and generic `Exception`)

---

### 01-Dec-2026 & 02-Dec-2026 — JavaScript, DOM, Promises, Callbacks & Fetch API (Already Implemented)
- **JS Basics, Functions & DOM Event Handling**:
  - Form `onSubmit`, input `onChange`, button `onClick` handlers across `frontend/src/pages/Auth.jsx`, `AdminAuth.jsx`, `EventManagement.jsx`, `ExploreEvents.jsx`
- **Async JS (Promises), Callbacks & Fetch API**:
  - `frontend/src/services/api.js` uses `async/await` Promises and native `fetch()` inside `apiFetch(path, options)`
  - Array callbacks (`.map()`, `.filter()`, `.find()`) across dashboards and event lists
  - **Tip for viva/demo**: Point to `apiFetch` in `frontend/src/services/api.js` when explaining Promises, `try/catch`, HTTP headers, and JSON parsing.

---

### 04-Dec-2026 & 05-Dec-2026 — React JS, JSX, Lifecycle & Hooks (Already Implemented)
- **JSX, Components, Props & State**:
  - Reusable components with props: `EventCard.jsx`, `ProtectedRoute.jsx`, `PublicRoute.jsx`, `Navbar.jsx`, `StudentNavbar.jsx`, `AdminSidebar.jsx`
  - Layouts using `<Outlet />`: `PublicLayout.jsx`, `StudentLayout.jsx`, `AdminLayout.jsx`
- **React Lifecycle & Hooks (`useState`, `useEffect`)**:
  - `useState` for form inputs, loading states, modal toggles, filters
  - `useEffect` for mounting data loads (fetching user session in `AuthContext.jsx`, fetching events in `ExploreEvents.jsx`, fetching stats in `AdminDashboard.jsx`) and cleanup

---

### 07-Dec-2026 — TypeScript + Traditional CSS & Styled Components (**Action Needed**)
Currently, `frontend/` uses JavaScript (`.js`/`.jsx`), Tailwind CSS (`index.css`), and plain CSS (`App.css`).

#### Where to add TypeScript:
1. Install TypeScript types/compiler in `frontend/`:
   ```powershell
   npm install -D typescript
   npx tsc --init
   ```
2. Create `frontend/src/types/models.ts` defining interfaces matching your backend DTOs (`UserDto`, `EventDto`, `SubmissionDto`, `FeedbackDto`, `RegistrationDto`, `AdminDashboardStatsDto`).
3. Convert key files incrementally (Vite supports mixed `.js`/`.jsx` and `.ts`/`.tsx` smoothly):
   - `frontend/src/services/api.ts` (typed `apiFetch<T>(path, options): Promise<T>`)
   - `frontend/src/components/EventCard.tsx` (typed `EventCardProps` interface)
   - `frontend/src/pages/SavedEvents.tsx` (new page replacing the `<Placeholder />` in `App.jsx`)

#### Where to demonstrate Traditional CSS & Styled Components:
1. **Traditional CSS**: You already have `frontend/src/App.css` and `frontend/src/index.css`. Keep a dedicated stylesheet (e.g., `frontend/src/styles/EventBadge.css` or `App.css`) for custom animations/cards.
2. **Styled Components**:
   - Install: `npm install styled-components`
   - Create `frontend/src/components/styled/StyledUI.ts` (or `.js`) with reusable styled primitives, e.g.:
     - `StatusBadge` (dynamic color props for `APPROVED`, `PENDING`, `REJECTED`)
     - `PosterPreviewFrame` or `PrimaryActionButton`
   - Use them inside `EventCard` or `MySubmissions.jsx` / `SubmissionManagement.jsx`.

---

### 08-Dec-2026 — React Router, State Management & Redux (**Action Needed for Redux**)
- **React Router (Already Covered)**:
  - `frontend/src/App.jsx` uses `BrowserRouter`, `Routes`, `Route`, `Navigate`, plus layout routes and `ProtectedRoute` / `PublicRoute`.
  - **Fix remaining placeholders in `App.jsx`**:
    - Replace `<Placeholder title="About UniVents" />` at `/about` with a real `About.jsx` page.
    - Replace `<Placeholder title="Saved Events" />` at `/student/saved` with a real `SavedEvents.jsx` (or `.tsx`) page connected to `studentApi.getSavedEvents()`.
- **State Management & Redux (Missing — Add Redux Toolkit)**:
  - Keep `AuthContext.jsx` for auth/session, OR migrate/add **Redux Toolkit** for **Events & Student Portal state** (great real-world split: Auth + App Store):
  1. Install: `npm install @reduxjs/toolkit react-redux`
  2. Create:
     - `frontend/src/store/store.ts` (or `.js`) — `configureStore`
     - `frontend/src/store/eventsSlice.ts` — `createSlice` + `createAsyncThunk` (`fetchApprovedEvents`, `toggleSaveEvent`, `registerForEvent`) holding `events`, `savedEventIds`, `loading`, `error`, and `selectedCategory` filter
  3. Wrap `<App />` in `<Provider store={store}>` in `frontend/src/main.jsx`.
  4. Use `useSelector` and `useDispatch` in `ExploreEvents.jsx` and the new `SavedEvents` page.

---

### 09-Dec-2026 — CORS & Connecting React with Spring Boot (Already Implemented)
- **CORS Setup**: `SecurityConfig.java` (`corsConfigurationSource()`) configured with `app.cors.allowed-origins` from `application.yml` (`http://localhost:5173`, `5174`).
- **Connecting React & Handling Responses**: `frontend/src/services/api.js` sends `Authorization: Bearer <token>`, parses JSON responses, handles `204 No Content`, and converts backend error payloads (`message`, `fields`) into structured `Error` objects shown in UI forms.

---

### 11-Dec-2026 — SQL Fundamentals, Joins, Subqueries, Normalization & DB Connection (**Action Needed**)
> **Note on Database**: The syllabus mentions MySQL in one line, while UniVents uses **PostgreSQL** (`org.postgresql:postgresql` in `pom.xml`, `application.yml`, `schema.sql`). Both are standard relational SQL databases and follow the same JPA/SQL concepts (mentioning PostgreSQL as your chosen RDBMS is completely fine—just ensure you demonstrate every SQL concept listed).

- **What is already covered**:
  - `backend/src/main/resources/db/schema.sql` demonstrates **3NF Database Normalization** (splitting `user_interests`, `user_skills`, `user_preferred_event_types` out of `users`; foreign keys between `events`, `event_registrations`, `saved_events`, `event_submissions`, `feedbacks`) and `CREATE TABLE` DDL.
- **What to add to cover every SQL sub-topic explicitly**:
  1. **DDL `ALTER TABLE` + DML (`INSERT`, `UPDATE`, `DELETE`) script**:
     - Create `backend/src/main/resources/db/syllabus_queries.sql` demonstrating:
       - `ALTER TABLE events ADD COLUMN IF NOT EXISTS registration_deadline DATE;`
       - Sample `INSERT`, `UPDATE`, `DELETE` queries on `events` / `feedbacks`
       - Queries using `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY` (e.g., events per category with `COUNT(*)`, `HAVING COUNT(*) >= 1`, `ORDER BY total_events DESC`)
       - `INNER JOIN` (students + registrations + events), `LEFT OUTER JOIN` (all events with registration counts, including events with 0 registrations), and a **nested subquery** (e.g., events whose registrations exceed the average registration count across all events)
  2. **Use Joins / Group By / Having inside Spring Data JPA**:
     - Add `@Query` methods in `EventRepository.java` or `EventRegistrationRepository.java` (e.g. category-wise event & registration summary using `JOIN`, `GROUP BY`, `HAVING`, `ORDER BY`) and expose it in `GET /api/admin/dashboard` or a new `GET /api/admin/analytics` endpoint displayed on `AdminDashboard.jsx`.

---

### 12-Dec-2026 — File Upload & Storage, JWT & API Routes (**Action Needed for File Upload**)
- **JWT & API Routes (Already Covered)**:
  - `JwtService.java` (token generation & verification with `jjwt` `0.12.6`)
  - `JwtAuthenticationFilter.java` (extracts `Bearer` token and sets `SecurityContextHolder`)
  - API routes across all 5 controllers (`AuthController`, `EventController`, `StudentPortalController`, `AdminController`, `UserController`).
- **File Upload & Storage (Missing — Implement for Event Posters)**:
  Currently `posterUrl` is just a text URL string in `EventRequest` and `SubmissionRequest`. Upgrade it to real file upload:
  1. **Backend — Local Server Storage (`uploads/`)**:
     - Add `FileStorageService.java` saving `MultipartFile` (PNG/JPG/WEBP, size-validated) to a local `uploads/posters/` folder and serving them via `WebMvcConfigurer.addResourceHandlers("/uploads/**")` (and permit `/uploads/**` in `SecurityConfig.java`).
     - Add `POST /api/files/upload` (`@RequestParam("file") MultipartFile file`) returning `{ "url": "http://localhost:8080/uploads/posters/<uuid>.jpg" }`.
  2. **Cloud Storage Integration**:
     - `frontend/package.json` already includes `firebase`, and `frontend/src/services/firebase.js` already has `storageBucket` in `firebaseConfig`.
     - Add a **Firebase Storage** (or Cloudinary/S3) helper in `firebase.js` (`getStorage`, `ref`, `uploadBytes`, `getDownloadURL`) or backend cloud upload option, and allow uploading an image file directly from `EventManagement.jsx` and `MySubmissions.jsx` (falling back to local `/api/files/upload` when Firebase env vars aren't set).

---

### 14-Dec-2026 — Testing Java (JUnit & Mockito) & Testing React (Jest + RTL) (**Action Needed**)
- **Java Unit Testing (`backend/src/test/java/com/univents/`)**:
  - `pom.xml` already has `spring-boot-starter-test` (includes **JUnit 5** + **Mockito**) and `spring-security-test`.
  - Currently `UniventsBackendApplicationTests.java` only has `assertTrue(true)`.
  - Add real unit tests:
    - `service/AuthServiceTest.java` (`@ExtendWith(MockitoExtension.class)`, `@Mock UserRepository`, `@Mock PasswordEncoder`, `@Mock JwtService` — test signup duplicate email error, login success/bad credentials).
    - `service/EventServiceTest.java` (test creating, updating, deleting, filtering approved events).
    - `service/StudentPortalServiceTest.java` (test duplicate registration prevention, capacity check, saving/unsaving).
    - `controller/EventControllerTest.java` (`@WebMvcTest(EventController.class)` + `MockMvc` testing `GET /api/events` & global exception responses).
- **React Testing (`frontend/`)**:
  - Install Jest or Vitest + React Testing Library:
    ```powershell
    npm install -D jest @testing-library/react @testing-library/jest-dom @testing-library/user-event jest-environment-jsdom @babel/preset-env @babel/preset-react
    ```
    *(Or use `vitest` + `@testing-library/react` if preferred for Vite, or configure Jest specifically to match the syllabus wording.)*
  - Add `"test": "jest"` in `frontend/package.json` and create tests:
    - `src/components/__tests__/EventCard.test.jsx` (renders title, venue, category, triggers register/save button clicks).
    - `src/pages/__tests__/Auth.test.jsx` (renders login/signup form, validates inputs, calls `authApi.login`).

---

### 15-Dec-2026 — Deployment Preparation (Docker, Frontend & Backend Deploy) (**Action Needed**)
1. **Dockerize Backend (`backend/Dockerfile`)**:
   - Multi-stage Maven + Eclipse Temurin 21 JRE image (`maven:3.9-eclipse-temurin-21` → `eclipse-temurin:21-jre-alpine`) exposing `8080`.
2. **Dockerize Frontend (`frontend/Dockerfile` + `nginx.conf`)**:
   - Multi-stage Node 20 build (`npm run build`) → `nginx:alpine` serving `dist/` with SPA fallback (`try_files $uri /index.html;`).
3. **Full Stack Orchestration (`docker-compose.yml` in root `UniVents/`)**:
   - Services: `postgres` (PostgreSQL 18/16 with named volume), `backend` (Spring Boot reading `DB_URL`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`), `frontend` (Nginx on port `80` / `5173`).
4. **Cloud Deployment Targets**:
   - **Frontend**: Vercel or Netlify (`VITE_API_BASE_URL` pointing to deployed backend URL).
   - **Backend + PostgreSQL**: Render / Railway / Fly.io (using `backend/Dockerfile` + managed PostgreSQL, setting `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`).

---

### 16-Dec-2026 & 18-Dec-2026 — Full Stack Project Completion & Final Demo
Before final submission, close the two remaining functional UI gaps in `frontend/src/App.jsx`:
1. Implement `/student/saved` (`SavedEvents` page using `studentApi.getSavedEvents()` + `studentApi.unsaveEvent()`).
2. Implement `/about` (`About.jsx` describing UniVents, tech stack, and campus club workflow).
3. Run end-to-end verification:
   - `.\mvnw.cmd test` (all JUnit + Mockito tests pass)
   - `npm test` (all Jest + RTL tests pass)
   - `npm run build` (frontend production build succeeds)
   - `docker compose up --build` (full stack boots in containers)

---

### 19-Dec-2026 — GenAI Fundamentals, How LLMs Work & Responsible AI
This day is primarily conceptual + hands-on comparison, and you can connect it directly to UniVents:
- **GenAI Fundamentals (AI vs ML vs DL vs GenAI)**:
  - *Traditional ML/Classification*: Predicting whether a student will attend an event.
  - *Generative AI*: Generating event descriptions, email announcements, or club pitch drafts for UniVents submissions.
- **How LLMs Work**:
  - Tokenization, context window, next-token prediction, training vs inference, and **hallucinations** (e.g., why an LLM could invent fake campus venues/dates if not grounded in your PostgreSQL `events` table).
  - *Activity*: Tokenize a UniVents event description and compare word count vs token count.
- **Responsible AI & Tool Landscape**:
  - Privacy (never paste student emails, phone numbers, `student_id`, or JWT secrets into public LLM prompts), bias, misinformation, academic integrity, and comparing outputs across ChatGPT, Gemini, Claude, and Copilot.
- **Optional Bonus Feature for UniVents**:
  - Add an **"AI Draft Helper"** button in `MySubmissions.jsx` / `EventManagement.jsx` (calling a backend `/api/ai/draft-description` endpoint or showing a grounded prompt template) with a clear Responsible AI disclaimer ("Verify dates, venue, and club details before submitting").

---

## 3. Recommended Execution Order (Step-by-Step)

1. **Phase 1 — Finish Core Full-Stack Features**:
   - Implement `/student/saved` and `/about` in `frontend/src/`.
   - Add File Upload (`POST /api/files/upload` + poster upload UI in `EventManagement.jsx` & `MySubmissions.jsx`, plus Firebase Storage option).
2. **Phase 2 — Frontend Syllabus Requirements**:
   - Add **TypeScript** (`tsconfig.json`, `types/models.ts`, migrate `api.ts` & `EventCard.tsx`).
   - Add **Styled Components** (`styled-components`) alongside traditional CSS.
   - Add **Redux Toolkit** (`eventsSlice` + `store`) for events & saved events state.
3. **Phase 3 — SQL & Analytics Requirement**:
   - Add `backend/src/main/resources/db/syllabus_queries.sql` (`ALTER`, DML, `GROUP BY`, `HAVING`, `JOIN`s, subquery) + `@Query` analytics endpoint on `AdminDashboard.jsx`.
4. **Phase 4 — Testing**:
   - Write **JUnit 5 + Mockito** tests in `backend/src/test/java/com/univents/`.
   - Write **Jest + React Testing Library** tests in `frontend/src/`.
5. **Phase 5 — Docker & Cloud Deployment**:
   - Add `backend/Dockerfile`, `frontend/Dockerfile`, `docker-compose.yml`, and deploy frontend + backend + PostgreSQL.
6. **Phase 6 — GenAI / Responsible AI**:
   - Prepare the LLM tokenization/comparison activity and (optionally) the AI Event Description Draft helper.

