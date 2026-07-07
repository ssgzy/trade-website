# Trade Website

Recovered working copy for the Eurasia cross-border B2B trade platform.

This repository was rebuilt from local Docker images and project memory after the original Google Drive folder was recovered empty. Editable source has now been reconstructed under `backend/` and `frontend/`, while the recovered runtime artifacts remain preserved under `docker-recovery/` for comparison and fallback.

## Current Status

- Frontend source reconstructed under `frontend/` as a Next.js App Router project.
- Backend source reconstructed under `backend/` as a Spring Boot 3 / JPA / JWT project.
- Frontend runtime recovered from `trade-frontend:prod` and preserved.
- Backend runtime recovered from `trade-backend:prod` and preserved.
- Project memory and implementation notes preserved under `docs/memory/`.
- Docker Compose now builds from reconstructed source with Postgres.

## Repository Layout

```text
.
├── docker-compose.yml
├── docker/
│   ├── backend.Dockerfile
│   └── frontend.Dockerfile
├── backend/
│   ├── pom.xml
│   └── src/
├── frontend/
│   ├── package.json
│   └── app/
├── docker-recovery/
│   ├── backend-app.jar
│   └── frontend-app/
│       ├── server.js
│       ├── package.json
│       ├── .next/
│       ├── components/
│       └── public/
├── recovered/
│   └── backend/
│       ├── application.yml
│       ├── class-list.txt
│       ├── maven/
│       └── seed/
└── docs/
    ├── deployment.md
    ├── recovery-status.md
    └── memory/
```

## What Is Committed

Committed:

- Reconstructed editable frontend and backend source trees.
- Frontend standalone build output needed to inspect and run the recovered Next.js app.
- Backend executable jar and extracted backend resources such as `application.yml`, seed JSON, Maven metadata, and class list.
- Deployment files and recovery notes.
- Curated Claude memory files that describe architecture and previous implementation progress.

Not committed:

- `docker-recovery/trade-images.tar`, because it is a large local transfer artifact.
- `node_modules/`, because it should be reinstalled or restored by Docker/runtime setup.
- Raw Claude JSONL transcript files, because they can contain private local context.

## Run From Source Locally

Backend:

```bash
cd backend
docker compose up -d
mvn spring-boot:run
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Open:

```text
http://localhost:3000
http://localhost:8080/api/health
```

## Run With Docker Compose

From this directory:

```bash
docker compose up -d --build
```

Services:

- Frontend: http://localhost:3000
- Backend: http://localhost:8080
- Backend health: http://localhost:8080/api/health
- Postgres: `localhost:5432`

Default development database values:

```text
db: trade_platform
user: trade
password: trade
```

Demo accounts from the recovered notes:

```text
admin: admin / admin
seller: seller-s1@demo.local / seller123
buyer: buyer-kz@demo.local / buyer123
```

Change `JWT_SECRET` and `ADMIN_PASSWORD` before exposing this publicly.

## Raspberry Pi Deployment

For public deployment on the Raspberry Pi, use the production-oriented Compose file:

```bash
cp .env.pi.example .env.pi
# edit .env.pi first
docker compose --env-file .env.pi -f docker-compose.pi.yml up -d --build
```

Then route your Cloudflare Tunnel or reverse proxy like this:

```text
trade.your-domain.com -> http://127.0.0.1:3010
```

See `docs/raspberry-pi-deploy.md` for full steps.

The local recovery directory also contains `docker-recovery/trade-images.tar`. It is intentionally ignored by git because it is large. To deploy the exact recovered images to the Pi:

```bash
scp docker-recovery/trade-images.tar sammier@192.168.31.46:/home/sammier/
ssh sammier@192.168.31.46 'docker load -i /home/sammier/trade-images.tar'
```

Then copy this repository or the `docker-compose.yml` and run:

```bash
docker compose up -d
```

See `docs/deployment.md` for details.

## Next Recovery Steps

1. Add focused automated tests for backend auth/resource ownership and frontend API adapters.
2. Compare reconstructed pages against the recovered standalone UI and close visual gaps where needed.
3. Upgrade Next.js from the recovered `15.1.6` version after a dedicated compatibility pass.
