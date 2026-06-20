"""
If migration history is inconsistent (admin applied before users), run this once
to create the robotics_future schema, users table, and record users.0001_initial
as applied. Then run: python manage.py migrate
"""
from django.core.management.base import BaseCommand
from django.db import connection


class Command(BaseCommand):
    help = 'Create robotics_future schema and users table (for fixing migration order)'

    def handle(self, *args, **options):
        with connection.cursor() as cursor:
            cursor.execute("CREATE SCHEMA IF NOT EXISTS robotics_future;")
            cursor.execute("""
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
                    date_joined timestamptz NOT NULL DEFAULT NOW(),
                    email varchar(254) NOT NULL UNIQUE,
                    full_name varchar(255) NOT NULL DEFAULT '',
                    bio text NOT NULL DEFAULT '',
                    linkedin_url varchar(200) NOT NULL DEFAULT '',
                    created_at timestamptz NOT NULL DEFAULT NOW(),
                    updated_at timestamptz NOT NULL DEFAULT NOW()
                );
            """)
            cursor.execute(
                "SELECT 1 FROM django_migrations WHERE app = %s AND name = %s",
                ['users', '0001_initial']
            )
            if not cursor.fetchone():
                cursor.execute(
                    "INSERT INTO django_migrations (app, name, applied) VALUES (%s, %s, NOW())",
                    ['users', '0001_initial']
                )
        self.stdout.write(self.style.SUCCESS('Schema and users table ready. Run: python manage.py migrate'))
