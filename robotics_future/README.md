# Robotics Future

Full-stack robotics website: **Django** backend + **React** frontend, with PostgreSQL using schema `robotics_future`.

## Structure

- `backend/` — Django 4.x, REST API, all tables in schema `robotics_future`
- `frontend/` — React (Vite), collapsible navbar, routing
- `backend/data/` — CSV files for **categories** (tree hierarchy), **blogs**, **projects**, **events**

## Database setup

1. Create a PostgreSQL database and (optionally) a user.
2. Create the schema (migrations will do this if you run them):
   ```sql
   CREATE SCHEMA IF NOT EXISTS robotics_future;
   ```
3. In `backend/config/settings.py`, set your DB details under `DATABASES['default']`:
   - `NAME`, `USER`, `PASSWORD`, `HOST`, `PORT`
   - `OPTIONS` already includes `search_path=robotics_future,public`.

## Backend (Django)

```bash
cd robotics_future/backend
python -m venv venv
venv\Scripts\activate   # Windows
pip install -r requirements.txt
# Edit config/settings.py with your PostgreSQL NAME, USER, PASSWORD, HOST, PORT
python manage.py migrate
python manage.py createsuperuser   # optional, for /admin
python manage.py runserver
```

API runs at `http://127.0.0.1:8000`. Endpoints:

- **Auth:** `POST /api/auth/signup/`, `POST /api/auth/login/`, `POST /api/auth/logout/`, `GET|PATCH /api/auth/me/`
- **Blogs:** `GET /api/blogs/` (latest first), `POST /api/blogs/create/`, `GET /api/blogs/<id>/`
- **Events:** `GET /api/events/` (upcoming), `POST /api/events/create/`, `POST /api/events/<id>/join/`, `GET /api/events/<id>/join-requests/`, `PATCH /api/events/join-requests/<id>/respond/`
- **Projects:** `GET /api/projects/categories/`, `GET /api/projects/?category=&keyword=&search=`, `POST /api/projects/create/`
- **Hire:** `GET /api/hire/`

All relevant Django models use `db_table = '"robotics_future"."table_name"'` in their `Meta` class.

## Frontend (React)

```bash
cd robotics_future/frontend
npm install
npm run dev
```

Runs at `http://localhost:3000` with proxy to the Django API at `/api`.

## Sample data (categories, blogs, projects, events)

After migrations, load the sample data (world-class robotics category tree + sample blogs, projects, events):

```bash
cd backend
python manage.py load_sample_data
```

- **Categories** (`data/categories.csv`): Two-root tree — **Industry & Application** (Manufacturing, Healthcare, Agriculture, Service, Defense, Space, Marine, Construction, Education) with subcategories (e.g. Surgical, Rehabilitation, Grippers, SLAM), and **Robot Capabilities** (Manipulation, Vision & Perception, Locomotion, HRI, Autonomy & AI, Power & Actuation) with subcategories.
- **Blogs** (`data/blogs.csv`): 8 sample robotics articles.
- **Projects** (`data/projects.csv`): 15 sample projects with categories and keywords.
- **Events** (`data/events.csv`): 5 sample upcoming events.

To reset and reload: `python manage.py load_sample_data --clear`

## Features

- **Home:** Tech/robot theme, 3D-style CSS robot, links to Projects, Blogs, Events, Hire.
- **Navbar:** Collapsible (mobile-friendly), links to Projects, Blogs, Events, Hire Robotics Engineer.
- **Blogs:** List (latest to oldest), upload post (title, summary, body, cover URL); stored in DB.
- **Events:** Upcoming events, create event, request to join; scheduler sees join requests and can approve/reject.
- **Projects:** Category tree, filters (category, keyword, search), create project with keywords (like YouTube tags); efficient filtered fetch.
- **Auth:** Sign up, login, logout; user details saved in DB (Token auth for API).
