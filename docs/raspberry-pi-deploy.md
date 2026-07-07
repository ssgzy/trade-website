# Raspberry Pi Deployment

This project is currently a recovered runtime deployment, not a full editable source tree. Deploy it on the Raspberry Pi with Docker Compose and route public traffic through Cloudflare or an existing reverse proxy.

## Recommended Topology

Use a dedicated subdomain, for example:

```text
https://trade.example.com
```

Route traffic on the same hostname as follows:

```text
trade.example.com -> http://127.0.0.1:3010
```

The public loopback port is an Nginx container that sends `/api` to the Spring Boot backend and everything else to the Next.js frontend. The backend also uses Postgres, but Postgres should not be exposed outside Docker.

## Deploy On The Pi

Clone or copy this repository to the Pi:

```bash
git clone git@github.com:ssgzy/trade-website.git
cd trade-website
cp .env.pi.example .env.pi
```

Edit `.env.pi` and replace:

```text
PUBLIC_ORIGIN
POSTGRES_PASSWORD
JWT_SECRET
ADMIN_PASSWORD
```

Start the stack:

```bash
docker compose --env-file .env.pi -f docker-compose.pi.yml up -d --build
```

Check it locally on the Pi:

```bash
curl -I http://127.0.0.1:3010
curl http://127.0.0.1:18080/api/health
curl http://127.0.0.1:3010/api/health
docker compose --env-file .env.pi -f docker-compose.pi.yml ps
```

## Cloudflare Tunnel Example

If your current setup uses `cloudflared`, add one published application route:

```yaml
hostname: trade.example.com
service: http://127.0.0.1:3010
```

Then create the matching DNS route in Cloudflare for `trade.example.com`.

## Reverse Proxy Example

If your current project already uses Caddy or Nginx on the Pi, keep Cloudflare pointed at that proxy and route by hostname/path.

Caddy:

```caddyfile
trade.example.com {
  reverse_proxy 127.0.0.1:3010
}
```

Nginx:

```nginx
server {
    server_name trade.example.com;

    location / {
        proxy_pass http://127.0.0.1:3010;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## Operational Notes

- Use `docker-compose.pi.yml` for the Pi. The root `docker-compose.yml` exposes Postgres and uses recovery defaults, so it is better for local inspection than public deployment.
- Do not keep `admin/admin`, `trade/trade`, or the default JWT secret for public access.
- `ADMIN_PASSWORD` only applies when the database is first seeded. If the old admin already exists, changing the env var later will not update that user automatically.
- The recovered image tar at `docker-recovery/trade-images.tar` is ARM64, but building on the Pi from this repository is usually simpler and avoids stale local image names.
