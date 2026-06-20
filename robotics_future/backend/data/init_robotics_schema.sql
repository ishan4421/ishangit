-- Run this if you have inconsistent migration history (admin applied before users).
-- Creates schema and users table so you can then: python manage.py migrate users 0001_initial --fake
-- Then: python manage.py migrate

CREATE SCHEMA IF NOT EXISTS robotics_future;

CREATE TABLE IF NOT EXISTS robotics_future.users (
    id bigserial PRIMARY KEY,
    password varchar(128) NOT NULL,
    last_login timestamptz NULL,
    is_superuser boolean NOT NULL DEFAULT false,
    username varchar(150) NOT NULL UNIQUE,
    first_name varchar(150) NOT NULL DEFAULT '',
    last_name varchar(150) NOT NULL DEFAULT '',
    is_staff boolean NOT NULL DEFAULT false,
    is_active boolean NOT NULL DEFAULT true,
    date_joined timestamptz NOT NULL,
    email varchar(254) NOT NULL UNIQUE,
    full_name varchar(255) NOT NULL DEFAULT '',
    bio text NOT NULL DEFAULT '',
    linkedin_url varchar(200) NOT NULL DEFAULT '',
    created_at timestamptz NOT NULL,
    updated_at timestamptz NOT NULL
);

-- Ensure django_migrations knows users.0001_initial is applied (run migrate users 0001_initial --fake after this)
-- Or run: INSERT INTO public.django_migrations (app, name, applied) VALUES ('users', '0001_initial', NOW())
-- only if the row does not exist.
