# syntax=docker/dockerfile:1
# 前端生产镜像（Next.js standalone，多阶段，目标 linux/arm64 → Pi 5）。

# ---- 依赖 ----
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ---- 构建（NEXT_PUBLIC_API_BASE_URL 在此 inline 进客户端包；prod 传 "" = 同源相对 /api） ----
FROM node:20-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG NEXT_PUBLIC_API_BASE_URL=""
ENV NEXT_PUBLIC_API_BASE_URL=$NEXT_PUBLIC_API_BASE_URL
RUN npm run build

# ---- 运行（standalone：精简 server.js + 最小 node_modules，非 root） ----
FROM node:20-alpine AS run
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    NEXT_TELEMETRY_DISABLED=1
# SSR 容器内访问后端的绝对地址（部署期注入，如 http://backend:8080）
# ENV INTERNAL_API_BASE_URL=http://backend:8080
RUN addgroup -g 1001 nodejs && adduser -u 1001 -G nodejs -S nextjs
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
