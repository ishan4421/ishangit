"""
Load sample data from CSV files in backend/data/.
Creates a sample user, categories (tree), blogs, projects (with keywords), and events.
Usage: python manage.py load_sample_data
"""
import csv
from datetime import datetime
from pathlib import Path

from django.core.management.base import BaseCommand
from django.utils import timezone
from django.contrib.auth import get_user_model

from projects.models import ProjectCategory, Project, ProjectKeyword
from blogs.models import Blog
from events.models import Event

User = get_user_model()

DATA_DIR = Path(__file__).resolve().parent.parent.parent.parent / 'data'


class Command(BaseCommand):
    help = 'Load categories, blogs, projects, and events from CSV files in backend/data/'

    def add_arguments(self, parser):
        parser.add_argument('--clear', action='store_true', help='Clear existing sample data before loading')

    def handle(self, *args, **options):
        if not DATA_DIR.exists():
            self.stderr.write(self.style.ERROR(f'Data directory not found: {DATA_DIR}'))
            return

        # Get or create sample user
        user, created = User.objects.get_or_create(
            username='robotics_future',
            defaults={
                'email': 'sample@roboticsfuture.io',
                'full_name': 'Robotics Future',
                'is_staff': False,
                'is_active': True,
            },
        )
        if created:
            user.set_password('sample_password_123')
            user.save()
            self.stdout.write(self.style.SUCCESS('Created sample user: robotics_future'))
        else:
            self.stdout.write('Using existing sample user: robotics_future')

        if options.get('clear'):
            self._clear_sample_data(user)
            self.stdout.write('Cleared existing sample data.')

        # Load in order: categories -> blogs -> projects -> events
        slug_to_category = self._load_categories()
        self._load_blogs(user)
        self._load_projects(user, slug_to_category)
        self._load_events(user)
        self.stdout.write(self.style.SUCCESS('Sample data loaded successfully.'))

    def _clear_sample_data(self, user):
        Event.objects.filter(created_by=user).delete()
        for p in Project.objects.filter(author=user):
            p.keywords.all().delete()
        Project.objects.filter(author=user).delete()
        Blog.objects.filter(author=user).delete()
        ProjectCategory.objects.all().delete()

    def _load_categories(self):
        path = DATA_DIR / 'categories.csv'
        if not path.exists():
            self.stderr.write(self.style.WARNING(f'Skip categories: {path} not found'))
            return {}
        slug_to_category = {}
        rows = []
        with open(path, newline='', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                rows.append(row)
        # Sort so parents come before children (roots have empty parent_slug)
        order_key = lambda r: (r['parent_slug'] or '', r['slug'])
        rows.sort(key=order_key)
        for row in rows:
            parent_slug = (row.get('parent_slug') or '').strip()
            parent = slug_to_category.get(parent_slug) if parent_slug else None
            order = int(row.get('order') or 0)
            cat, _ = ProjectCategory.objects.update_or_create(
                slug=row['slug'].strip(),
                defaults={
                    'name': row['name'].strip(),
                    'parent': parent,
                    'order': order,
                    'description': (row.get('description') or '').strip(),
                },
            )
            slug_to_category[cat.slug] = cat
        self.stdout.write(f'Loaded {len(slug_to_category)} categories.')
        return slug_to_category

    def _load_blogs(self, user):
        path = DATA_DIR / 'blogs.csv'
        if not path.exists():
            self.stderr.write(self.style.WARNING(f'Skip blogs: {path} not found'))
            return
        count = 0
        with open(path, newline='', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                slug_base = (row['title'][:50].replace(' ', '-').lower() + f'-{count}').replace("'", "")
                Blog.objects.get_or_create(
                    slug=slug_base,
                    defaults={
                        'author': user,
                        'title': row['title'].strip(),
                        'summary': (row.get('summary') or '').strip(),
                        'body': row['body'].strip(),
                        'is_published': True,
                    },
                )
                count += 1
        self.stdout.write(f'Loaded {count} blogs.')

    def _load_projects(self, user, slug_to_category):
        path = DATA_DIR / 'projects.csv'
        if not path.exists():
            self.stderr.write(self.style.WARNING(f'Skip projects: {path} not found'))
            return
        count = 0
        with open(path, newline='', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                cat_slug = (row.get('category_slug') or '').strip()
                category = slug_to_category.get(cat_slug)
                keywords_str = (row.get('keywords') or '').strip()
                keywords = [k.strip() for k in keywords_str.split(',') if k.strip()]
                project_url = (row.get('project_url') or '').strip()
                proj, created = Project.objects.get_or_create(
                    title=row['title'].strip(),
                    author=user,
                    defaults={
                        'description': row['description'].strip(),
                        'category': category,
                        'project_url': project_url,
                        'is_public': True,
                    },
                )
                if created:
                    for kw in keywords:
                        ProjectKeyword.objects.get_or_create(project=proj, keyword=kw[:100])
                    count += 1
        self.stdout.write(f'Loaded {count} projects.')

    def _load_events(self, user):
        path = DATA_DIR / 'events.csv'
        if not path.exists():
            self.stderr.write(self.style.WARNING(f'Skip events: {path} not found'))
            return

        def parse_dt(s):
            s = (s or '').strip()
            if not s:
                return None
            try:
                # "2025-03-15 09:00" or "2025-03-15T09:00"
                s = s.replace('T', ' ').strip()
                if len(s) <= 16:
                    dt = datetime.strptime(s, '%Y-%m-%d %H:%M')
                else:
                    dt = datetime.strptime(s[:16], '%Y-%m-%d %H:%M')
                return timezone.make_aware(dt, timezone.get_current_timezone()) if timezone.get_current_timezone() else timezone.make_aware(dt, timezone.utc)
            except Exception:
                return None

        count = 0
        with open(path, newline='', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                start_at = parse_dt(row.get('start_at'))
                end_at = parse_dt(row.get('end_at'))
                if not start_at:
                    continue
                Event.objects.get_or_create(
                    title=row['title'].strip(),
                    created_by=user,
                    start_at=start_at,
                    defaults={
                        'description': (row.get('description') or '').strip(),
                        'event_type': (row.get('event_type') or 'seminar').strip(),
                        'end_at': end_at,
                        'location_or_link': (row.get('location_or_link') or '').strip(),
                        'is_online': (row.get('is_online', 'true').strip().lower() == 'true'),
                    },
                )
                count += 1
        self.stdout.write(f'Loaded {count} events.')
