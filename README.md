# Trade Website

Recovered working copy for the Eurasia cross-border B2B trade platform.

This repository was rebuilt from local Docker images and project memory after the original Google Drive folder was recovered empty. It is not yet a clean source-code reconstruction. It is organized so the app can be inspected, run from recovered artifacts, and gradually converted back into editable source.

## Current Status

- Frontend runtime recovered from `trade-frontend:prod`.
- Backend runtime recovered from `trade-backend:prod`.
- Project memory and implementation notes preserved under `docs/memory/`.
- Docker Compose added so the recovered app can run with Postgres.
- Original source tree is still missing and should be reconstructed in later commits.

## Repository Layout

```text
.
├── docker-compose.yml
├── docker/
│   ├── backend.Dockerfile
│   └── frontend.Dockerfile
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

- Frontend standalone build output needed to inspect and run the recovered Next.js app.
- Backend executable jar and extracted backend resources such as `application.yml`, seed JSON, Maven metadata, and class list.
- Deployment files and recovery notes.
- Curated Claude memory files that describe architecture and previous implementation progress.

Not committed:

- `docker-recovery/trade-images.tar`, because it is a large local transfer artifact.
- `node_modules/`, because it should be reinstalled or restored by Docker/runtime setup.
- Raw Claude JSONL transcript files, because they can contain private local context.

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

1. Reconstruct frontend source under `frontend/` from Claude history and recovered Next.js chunks.
2. Reconstruct backend source under `backend/` from the jar, Maven metadata, extracted resources, and memory notes.
3. Replace runtime-artifact Dockerfiles with source-build Dockerfiles.
4. Add tests and CI once the editable source tree is restored.

