# Robotics Future — Technical Overview & Development Documentation

This document describes the full technical implementation of the **Robotics Future** platform: what was built, migration issues encountered and how they were resolved, how the system works today, and a schema diagram for explaining the data model to investors and other stakeholders.

---

## Table of Contents

1. [What Was Built](#1-what-was-built)
2. [Architecture Overview](#2-architecture-overview)
3. [Database Schema & Table Relationships (Mermaid Diagram)](#3-database-schema--table-relationships-mermaid-diagram)
4. [Migration Problems Experienced & How They Were Rectified](#4-migration-problems-experienced--how-they-were-rectified)
5. [How It Works Now](#5-how-it-works-now)
6. [API Summary](#6-api-summary)
7. [Frontend Structure](#7-frontend-structure)
8. [Sample Data & Category Tree](#8-sample-data--category-tree)

---

## 1. What Was Built

### Backend (Django + PostgreSQL)

- **Framework:** Django 4.x with Django REST Framework.
- **Database:** PostgreSQL with a dedicated schema **`robotics_future`**. All application tables live in this schema; Django’s own tables (e.g. `auth_*`, `django_migrations`) remain in `public`.
- **Apps and scope:**
  - **users** — Custom user model (replacing Django’s default). User details stored in DB; Token authentication for the API.
  - **blogs** — Blog posts (author, title, summary, body, slug, cover URL). List sorted latest-first; create/update/delete for authenticated authors.
  - **events** — Events (seminars, webinars, workshops, conferences) with start/end, location/link, and **event join requests**. Schedulers can approve/reject join requests.
  - **projects** — Hierarchical **project categories** (tree), **projects** (title, description, category, author, URLs), and **project keywords** (tags). Filtering by category (including tree), keyword, and search.
  - **hire** — Placeholder API for “Hire Robotics Engineer” (info/CTA).

### Frontend (React + Vite)

- **Stack:** React 18, React Router 6, Vite 5.
- **Features:**
  - **Home:** Tech/robotics-themed layout with a 3D-style CSS robot and links to main sections.
  - **Collapsible navbar:** Projects, Blogs, Events, Hire Robotics Engineer; Login/Signup or user + Logout.
  - **Blogs:** List (fetched from API, latest first), form to upload a blog (saved to DB via API).
  - **Events:** Upcoming events list, create event, “Request to join” with optional message; “My events” and view/approve/reject join requests.
  - **Projects:** Category tree in filters, keyword and search filters, create project with keywords; list driven by filtered API.
  - **Auth:** Login and Signup pages; token stored and sent with API requests.

### Data & Seeding

- **CSV files** in `backend/data/` for categories, blogs, projects, and events.
- **Category tree:** Two roots — “Industry & Application” and “Robot Capabilities” — with a full hierarchy (e.g. Healthcare → Surgical Systems, Capabilities → Vision & Perception → SLAM).
- **Management command:** `load_sample_data` creates a sample user and loads all CSVs into the DB; `--clear` resets that sample data and reloads.

---

## 2. Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         React Frontend (Vite)                            │
│  localhost:3000  │  Auth context, React Router, API client (fetch)       │
└────────────────────────────────┬────────────────────────────────────────┘
                                  │ /api/* (proxy to backend)
                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    Django Backend (runserver :8000)                      │
│  REST API  │  Token auth  │  CORS  │  config.settings (PostgreSQL)       │
└────────────────────────────────┬────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  PostgreSQL  │  schema: robotics_future  │  Tables: users, blogs,       │
│  events, event_join_requests, project_categories, projects,               │
│  project_keywords  │  search_path = robotics_future, public              │
└─────────────────────────────────────────────────────────────────────────┘
```

- **Single schema:** All business data is under `robotics_future`; Django’s `Meta.db_table` is set to `"robotics_future"."table_name"` for every model in this project.
- **Auth:** API uses Token authentication; frontend stores the token and sends it on each request; login/signup/logout and “me” are implemented and used by the UI.

---

## 3. Database Schema & Table Relationships (Mermaid Diagram)

Use the diagram below to explain to investors and other stakeholders how the data is structured and how tables relate to each other.

```mermaid
erDiagram
    users ||--o{ blogs : authors
    users ||--o{ events : creates
    users ||--o{ event_join_requests : submits
    users ||--o{ projects : authors
    events ||--o{ event_join_requests : has
    project_categories ||--o{ project_categories : parent_children
    project_categories ||--o{ projects : categorizes
    projects ||--o{ project_keywords : has
    users {
        bigint id PK
        varchar username UK
        varchar email UK
        varchar password
        varchar full_name
        text bio
        varchar linkedin_url
        datetime created_at
        datetime updated_at
    }
    blogs {
        bigint id PK
        bigint author_id FK
        varchar title
        varchar slug UK
        text summary
        text body
        varchar cover_image_url
        boolean is_published
        datetime created_at
        datetime updated_at
    }
    events {
        bigint id PK
        bigint created_by_id FK
        varchar title
        text description
        varchar event_type
        datetime start_at
        datetime end_at
        varchar location_or_link
        boolean is_online
        datetime created_at
        datetime updated_at
    }
    event_join_requests {
        bigint id PK
        bigint event_id FK
        bigint user_id FK
        text message
        varchar status
        datetime created_at
    }
    project_categories {
        bigint id PK
        bigint parent_id FK
        varchar name
        varchar slug UK
        text description
        int sort_order
        datetime created_at
    }
    projects {
        bigint id PK
        bigint author_id FK
        bigint category_id FK
        varchar title
        text description
        varchar cover_image_url
        varchar project_url
        boolean is_public
        datetime created_at
        datetime updated_at
    }
    project_keywords {
        bigint id PK
        bigint project_id FK
        varchar keyword
    }
```

### Relationship summary (for pitching / explaining)

| From | To | Relationship | Business meaning |
|------|----|--------------|------------------|
| **users** | **blogs** | One-to-many | A user can author many blogs; each blog has one author (optional via SET_NULL). |
| **users** | **events** | One-to-many | A user can create many events; each event has one creator. |
| **users** | **event_join_requests** | One-to-many | A user can submit many join requests; each request is from one user. |
| **users** | **projects** | One-to-many | A user can author many projects; each project has one author. |
| **events** | **event_join_requests** | One-to-many | An event can have many join requests; each request is for one event. |
| **project_categories** | **project_categories** | Self-referential (parent) | Categories form a tree (e.g. Industry → Healthcare → Surgical). |
| **project_categories** | **projects** | One-to-many | A category can have many projects; a project can have one category (optional). |
| **projects** | **project_keywords** | One-to-many | A project can have many keywords (tags); each keyword belongs to one project. |

All of these tables live in the **`robotics_future`** schema in PostgreSQL.

---

## 4. Migration Problems Experienced & How They Were Rectified

### Problem 1: Migrations not detected for custom apps

**Symptom:**  
`python manage.py showmigrations users projects blogs events` showed “(no migrations)” for these apps.

**Cause:**  
The `migrations` package in each app did not contain an `__init__.py` file. Django only treats a directory as a migrations package if it has `__init__.py`.

**Fix:**  
Added empty `__init__.py` files in:

- `users/migrations/__init__.py`
- `blogs/migrations/__init__.py`
- `events/migrations/__init__.py`
- `projects/migrations/__init__.py`

**Result:**  
Django then discovered and listed all migrations (e.g. `users.0001_initial`, etc.).

---

### Problem 2: Inconsistent migration history (admin before users)

**Symptom:**  
Running `python manage.py migrate` failed with:

```text
django.db.migrations.exceptions.InconsistentMigrationHistory: Migration admin.0001_initial 
is applied before its dependency users.0001_initial on database 'default'.
```

And:

```text
psycopg2.errors.UndefinedTable: relation "robotics_future.users" does not exist
```

**Cause:**  
The database had already had migrations run in the past (e.g. with a different project or before the custom user was correctly wired). So:

1. **admin.0001_initial** was recorded as applied and depends on the custom **users.User** model.
2. **users.0001_initial** had never been applied on this database, so the table `robotics_future.users` did not exist.
3. Django’s migration order requires that the app defining `AUTH_USER_MODEL` (users) has its initial migration applied before admin (and authtoken) that depend on it. The recorded state did not match that.

So we had “admin applied” but “users not applied” and no `robotics_future.users` table.

**Fix (two parts):**

1. **Create schema and users table manually**  
   A custom management command **`ensure_robotics_schema`** was added under the `users` app. It:
   - Runs `CREATE SCHEMA IF NOT EXISTS robotics_future;`
   - Runs `CREATE TABLE IF NOT EXISTS robotics_future.users (...)` with the same columns as in `users.0001_initial` (id, password, username, email, full_name, bio, linkedin_url, timestamps, etc.).
   - Inserts a row into **`django_migrations`** for `app='users'`, `name='0001_initial'` so Django considers `users.0001_initial` as already applied.

   Command:

   ```bash
   python manage.py ensure_robotics_schema
   ```

2. **Run remaining migrations**  
   After the schema and users table exist and the users migration is “recorded” as applied:

   ```bash
   python manage.py migrate
   ```

   Django then applied only the pending migrations (e.g. authtoken, blogs, events, projects) and no longer complained about order or missing `robotics_future.users`.

**Result:**  
- The `robotics_future` schema exists.  
- The `robotics_future.users` table exists and matches the custom User model.  
- Migration history is consistent: users is “applied” before admin/authtoken.  
- All other app migrations run successfully and create their tables in `robotics_future`.

---

### Problem 3: Authtoken failing because users table did not exist

**Symptom:**  
When running `migrate` before the fix above, **authtoken.0001_initial** failed with:

```text
relation "robotics_future.users" does not exist
```

**Cause:**  
Authtoken’s migration creates a table with a foreign key to the user model. With `AUTH_USER_MODEL = 'users.User'` and `db_table = '"robotics_future"."users"'`, that table must exist in the `robotics_future` schema. It didn’t, because `users.0001_initial` had never been applied on this DB.

**Fix:**  
Same as Problem 2: run **`ensure_robotics_schema`** so that:

1. `robotics_future.users` exists.  
2. `users.0001_initial` is marked applied in `django_migrations`.

Then **`migrate`** runs; authtoken (and all other) migrations succeed because the user table is already there and the dependency order is satisfied.

---

### Summary: current migration flow

1. **Fresh database:**  
   Run `python manage.py migrate` as usual. `users.0001_initial` creates the schema and `robotics_future.users`; then admin, authtoken, blogs, events, projects run in order.

2. **Database that already had admin (or others) applied but never had custom users:**  
   Run `python manage.py ensure_robotics_schema`, then `python manage.py migrate`. No need to drop or reset the whole DB.

3. **All application tables** end up in the **`robotics_future`** schema; Django’s own tables stay in **`public`**. The app and schema work correctly for both development and explanation to investors.

---

## 5. How It Works Now

### Database

- **PostgreSQL** with schema **`robotics_future`**.
- **Connection:** `config/settings.py` — `DATABASES['default']` uses your DB name, user, password, host, port; `OPTIONS` sets `search_path=robotics_future,public` so that unqualified table names resolve to `robotics_future` where our models live.
- **Tables:** All app tables use `Meta.db_table = '"robotics_future"."table_name"'`. So:
  - `robotics_future.users`
  - `robotics_future.blogs`
  - `robotics_future.events`
  - `robotics_future.event_join_requests`
  - `robotics_future.project_categories`
  - `robotics_future.projects`
  - `robotics_future.project_keywords`

### Backend

- **Django** runs with `python manage.py runserver` (default port 8000).
- **REST API** under `/api/`: auth, blogs, events, projects, hire. Token auth is used for protected endpoints; CORS is enabled for the React origin.
- **Sample data:**  
  `python manage.py load_sample_data` creates the sample user and loads categories, blogs, projects, and events from CSV.  
  `python manage.py load_sample_data --clear` wipes that sample data and reloads from CSV.

### Frontend

- **Vite** runs with `npm run dev` (default port 3000).
- **Proxy:** Vite is configured to proxy `/api` to the Django backend so the same origin is used and tokens work without extra CORS setup for the browser.
- **Auth:** Token and user are stored in `localStorage`; an auth context provides login/signup/logout and “me”; the API client sends the token on each request.

### End-to-end

- User opens **http://localhost:3000**.
- Navbar routes to Home, Projects, Blogs, Events, Hire; Login/Signup when not authenticated.
- Projects page loads categories from the API and displays projects; filters (category tree, keyword, search) call the API and update the list.
- Blogs page lists blogs (latest first) and allows authenticated users to create blogs (saved to DB).
- Events page lists upcoming events, allows creating events and “Request to join”; creators see join requests and can approve/reject.
- All of this reads/writes the **`robotics_future`** schema in PostgreSQL via the Django API.

---

## 6. API Summary

| Area | Method | Endpoint | Purpose |
|------|--------|----------|---------|
| Auth | POST | `/api/auth/signup/` | Register; returns token + user |
| Auth | POST | `/api/auth/login/` | Login; returns token + user |
| Auth | POST | `/api/auth/logout/` | Invalidate token (authenticated) |
| Auth | GET/PATCH | `/api/auth/me/` | Get/update current user (authenticated) |
| Blogs | GET | `/api/blogs/` | List published blogs (latest first) |
| Blogs | POST | `/api/blogs/create/` | Create blog (authenticated) |
| Blogs | GET | `/api/blogs/<id>/` | Blog detail |
| Events | GET | `/api/events/` | Upcoming events |
| Events | POST | `/api/events/create/` | Create event (authenticated) |
| Events | POST | `/api/events/<id>/join/` | Request to join event (authenticated) |
| Events | GET | `/api/events/<id>/join-requests/` | List join requests (event creator) |
| Events | PATCH | `/api/events/join-requests/<id>/respond/` | Approve/reject (event creator) |
| Projects | GET | `/api/projects/categories/` | Category tree for filters |
| Projects | GET | `/api/projects/?category=&keyword=&search=` | List projects with filters |
| Projects | POST | `/api/projects/create/` | Create project with keywords (authenticated) |
| Hire | GET | `/api/hire/` | Placeholder info for hire page |

---

## 7. Frontend Structure

- **`src/App.jsx`** — Routes and layout; wraps app in `AuthProvider` and renders `Navbar` + main content.
- **`src/context/AuthContext.jsx`** — Auth state and `auth` helpers (login, signup, logout); syncs with `localStorage` and `auth-change` event.
- **`src/api/client.js`** — Base `api()` with Token header; `auth` object and helpers for blogs, events, projects, hire.
- **`src/components/Navbar.jsx`** — Collapsible nav with links to Projects, Blogs, Events, Hire; Login/Signup or user + Logout.
- **Pages:** `Home`, `Blogs`, `Events`, `Projects`, `Hire`, `Login`, `Signup` — each uses the API client and auth where needed.

---

## 8. Sample Data & Category Tree

- **Categories:** Two roots — **Industry & Application** (Manufacturing, Healthcare, Agriculture, Service, Defense, Space, Marine, Construction, Education and subcategories) and **Robot Capabilities** (Manipulation, Vision & Perception, Locomotion, HRI, Autonomy & AI, Power & Actuation and subcategories). Stored in **`robotics_future.project_categories`** with `parent_id` for the tree.
- **Blogs / Projects / Events:** Sample rows are loaded from `backend/data/*.csv` via `load_sample_data`; they reference the sample user and the category slugs from the same CSVs.

---

## Quick reference: commands

```bash
# Backend
cd robotics_future/backend
python -m venv venv
.\venv\Scripts\Activate.ps1   # Windows
pip install -r requirements.txt
# Set DATABASES in config/settings.py
python manage.py ensure_robotics_schema   # Only if migration history was inconsistent
python manage.py migrate
python manage.py load_sample_data
python manage.py runserver

# Frontend
cd robotics_future/frontend
npm install
npm run dev
```

Open **http://localhost:3000** for the app; use the Mermaid diagram in Section 3 to explain the schema and relationships to investors and technical audiences.
