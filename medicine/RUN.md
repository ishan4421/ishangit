# Local run commands (Windows / PowerShell)

## 1) Backend (Django + WebSockets)

From:
`medicine/backend/backendapi`

```powershell
python manage.py migrate
python manage.py runserver
```

Notes:
- WebSockets are served by the same Django server because we use **Django Channels** (ASGI).
- You do **not** need to start FastAPI for the current realtime flow (it’s not wired yet).

### Environment variables (recommended)
Copy `medicine/backend/backendapi/.env.example` and set your values in your shell, e.g.:

```powershell
$env:POSTGRES_DB="postgres"
$env:POSTGRES_USER="postgres"
$env:POSTGRES_PASSWORD="postgres"
$env:POSTGRES_HOST="127.0.0.1"
$env:POSTGRES_PORT="5432"
$env:SHOPKEEPER_BASE_URL="http://127.0.0.1:8000"

# Twilio (Stage 2)
$env:TWILIO_ACCOUNT_SID="AC..."
$env:TWILIO_AUTH_TOKEN="..."
$env:TWILIO_FROM_NUMBER="+1..."
```

## 2) Frontend (React)

From:
`medicine/frontend/med_frontend`

```powershell
npm install
npm start
```

## 3) Optional (recommended later): Redis for production-grade websockets

If you run Redis, set:

```powershell
$env:REDIS_URL="redis://127.0.0.1:6379/0"
```

