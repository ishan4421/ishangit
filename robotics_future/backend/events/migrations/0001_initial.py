from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True
    dependencies = [
        ('users', '0001_initial'),
    ]

    operations = [
        migrations.CreateModel(
            name='Event',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('title', models.CharField(max_length=500)),
                ('description', models.TextField(blank=True)),
                ('event_type', models.CharField(choices=[('seminar', 'Seminar'), ('webinar', 'Webinar'), ('workshop', 'Workshop'), ('conference', 'Conference'), ('other', 'Other')], default='seminar', max_length=20)),
                ('start_at', models.DateTimeField()),
                ('end_at', models.DateTimeField(blank=True, null=True)),
                ('timezone', models.CharField(default='UTC', max_length=100)),
                ('location_or_link', models.CharField(blank=True, max_length=500)),
                ('is_online', models.BooleanField(default=True)),
                ('max_participants', models.PositiveIntegerField(blank=True, null=True)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('created_by', models.ForeignKey(on_delete=models.CASCADE, related_name='created_events', to=settings.AUTH_USER_MODEL)),
            ],
            options={
                'db_table': '"robotics_future"."events"',
                'ordering': ['start_at'],
            },
        ),
        migrations.CreateModel(
            name='EventJoinRequest',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('message', models.TextField(blank=True)),
                ('status', models.CharField(choices=[('pending', 'Pending'), ('approved', 'Approved'), ('rejected', 'Rejected')], default='pending', max_length=20)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('event', models.ForeignKey(on_delete=models.CASCADE, related_name='join_requests', to='events.event')),
                ('user', models.ForeignKey(on_delete=models.CASCADE, related_name='event_join_requests', to=settings.AUTH_USER_MODEL)),
            ],
            options={
                'db_table': '"robotics_future"."event_join_requests"',
                'ordering': ['-created_at'],
                'unique_together': {('event', 'user')},
            },
        ),
    ]
