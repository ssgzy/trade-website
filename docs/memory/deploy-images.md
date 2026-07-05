---
name: deploy-images
description: 阶段5 部署 — 生产 Docker 镜像（arm64）构建与同域反代 baseURL 设计
metadata: 
  node_type: memory
  type: project
  originSessionId: 0cb1cc74-fab9-42b5-b662-412c2b74cafa
---

阶段5 第1步（已完成）：在 Mac M4(arm64) 用 buildx 构建 linux/arm64 生产镜像，部署目标 Pi 5。线上=**同域反代**：sammier.com `/`→前端、`/api`→后端（后续 cloudflared）。

**镜像**（均 arm64/linux，原生构建无模拟）：
- `backend/Dockerfile` → `trade-backend:prod`（**565MB**）：多阶段 maven:3.9-eclipse-temurin-17 打 jar（`--mount=type=cache,target=/root/.m2`）→ eclipse-temurin:17-jre 运行，非 root，`JAVA_OPTS="-Xms128m -Xmx512m"` 限堆，ENTRYPOINT `java $JAVA_OPTS -jar app.jar`，EXPOSE 8080。
- 根 `Dockerfile` → `trade-frontend:prod`（**372MB**）：node:20-alpine 多阶段，Next `output:"standalone"`（next.config.mjs），非 root，CMD `node server.js`，EXPOSE 3000。
- 构建命令：`docker buildx build --platform linux/arm64 -t trade-backend:prod --load backend` ；`docker buildx build --platform linux/arm64 -t trade-frontend:prod --load --build-arg NEXT_PUBLIC_API_BASE_URL="" .`

**关键：SSR vs 浏览器 两套 baseURL**（`lib/api/config.ts` + `http.ts` buildUrl 改造，请求路径已带 `/api` 前缀）：
- 浏览器：基址 `""`（同源）→ 请求 `/api/...`，构建期 `NEXT_PUBLIC_API_BASE_URL=""`（inline，已验证客户端包 0 处 localhost）。
- SSR（容器内）：相对不可达，用运行期 env `INTERNAL_API_BASE_URL=http://backend:8080`（绝对，不 inline）。
- config 按 `typeof window` 分流；dev 两端回退 `http://localhost:8080`（无回归）。`buildUrl` 对绝对基址用 `new URL`、对相对基址手拼 `URLSearchParams`。

**环境变量（部署期注入）**：后端 `DB_URL/DB_USER/DB_PASSWORD/JWT_SECRET`（application.yml 已 env 化）+ `ADMIN_PASSWORD`（DataSeeder `@Value("${ADMIN_PASSWORD:admin}")`，仅首次 seed 生效，上线改强密码）+ `JAVA_OPTS`；前端运行期 `INTERNAL_API_BASE_URL`。`.dockerignore`（根）排除 `.env*`(防 .env.local 覆盖)、backend/、node_modules、.next。

**冒烟验证**：前端容器首页 200；后端容器连本机 Postgres(host.docker.internal:5432) 2.25s 启动、/api/health UP、限堆生效、seed 幂等。

**未做（阶段5 后续步）**：传镜像到 Pi（push Docker Hub 或 save+scp，第2步定）、Pi 上 docker-compose(postgres+backend+frontend)、cloudflared Named Tunnel + 域名 CNAME + HTTPS、备份、上线 checklist。关联 [[backend-local-env]] [[frontend-api-integration]] [[admin-panel]]。
