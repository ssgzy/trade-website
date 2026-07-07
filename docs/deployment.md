# Deployment Notes

## Local Docker Compose

Run from the repository root:

```bash
docker compose up -d --build
```

Open:

```text
http://localhost:3000
http://localhost:8080/api/health
```

## Raspberry Pi

The known Pi address during recovery was:

```text
sammier@192.168.31.46
```

The Pi was reachable by SSH and already had Docker available for the `sammier` user.

### Option A: Load Exact Recovered Images

Use the local file `docker-recovery/trade-images.tar` if it exists:

```bash
scp docker-recovery/trade-images.tar sammier@192.168.31.46:/home/sammier/
ssh sammier@192.168.31.46 'docker load -i /home/sammier/trade-images.tar'
```

Then copy `docker-compose.yml` to the Pi and change the service images to:

```yaml
backend:
  image: trade-backend:prod

frontend:
  image: trade-frontend:prod
```

### Option B: Build From Reconstructed Source

Clone this repository on the Pi:

```bash
git clone git@github.com:ssgzy/trade-website.git
cd trade-website
docker compose up -d --build
```

This rebuilds runtime images from the reconstructed `backend/` and `frontend/` source trees. The recovered jar and standalone frontend remain available under `docker-recovery/` for reference.

## Security Before Public Exposure

Change these values before public deployment:

```text
JWT_SECRET
ADMIN_PASSWORD
POSTGRES_PASSWORD
```

The recovered notes mention demo credentials such as `admin/admin`; those are for local recovery only.
