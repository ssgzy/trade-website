---
name: backend-local-env
description: 后端(Spring Boot)本地环境与开发用 PostgreSQL 连接参数
metadata: 
  node_type: memory
  type: project
  originSessionId: 0cb1cc74-fab9-42b5-b662-412c2b74cafa
---

后端用 Spring Boot，本地环境（2026-06 搭好）：JDK 17（Azul Zulu 17.0.17，默认 java）+ Maven 3.9.16（brew 装，跑在 JDK 17 上）+ Docker Desktop（context desktop-linux，Server 29.2.1）。brew 装 maven 顺带拉了 openjdk 26 作依赖，但默认 java/Maven 都用 17，勿混淆。

**开发用 PostgreSQL**（容器，`backend/docker-compose.yml`，仅本地开发，密码是弱口令勿上生产）：
- host=`localhost`  port=`5432`  db=`trade_platform`  user=`trade`  password=`trade`
- 镜像 postgres:16-alpine，容器名 `trade_postgres`，数据卷 `trade_pgdata`（持久化）
- JDBC: `jdbc:postgresql://localhost:5432/trade_platform`
- 启停（在 backend/ 下）：`docker compose up -d` 起 / `docker compose down` 停(留数据) / `docker compose down -v` 清库 / `docker compose ps` 看状态
- 用 Docker daemon 前需先开 Docker Desktop（`open -a Docker`）

**阶段1 已完成（2026-06）**：Spring Boot 3.4.1 骨架（base package `com.eurasia.trade`）+ 10 实体 JPA 建表 + seed 灌库 + §4.2–4.9 资源 CRUD + Swagger，**无鉴权（端点全开放，阶段2 再加 JWT）**。
- 启动：`cd backend && mvn spring-boot:run`（需先起 Postgres 容器）；端口 8080；Swagger `http://localhost:8080/swagger-ui.html`。
- ddl-auto=update 自动建表；seed 幂等（DataSeeder，已有 ADMIN 则跳过）；seed 数据源在 `backend/src/main/resources/seed/*.json`（mock 快照 + 转写的 orders/inquiries）。
- 灌入量：users=15(admin/admin + 10 SELLER + 4 BUYER)、suppliers=10、products=18、videos=15、events=12、articles=10、notifications=6、inquiries=5、orders=4（含 48 条 order_flow_steps）。admin 账号 email=`admin` 密码=`admin`(bcrypt，**上线改**)。
- 设计依据：`Docs/系统设计文档_阶段0_backend_design.md`。JSON 字段用 Hibernate 原生 jsonb；FK 用 @ManyToOne 但 DTO 扁平暴露 id。**关键坑**：含懒加载集合(Order.flowSteps)的实体必须在 service @Transactional 内映射 DTO，勿在 controller 映射。
**阶段2 已完成（2026-06）**：Spring Security 无状态 JWT 鉴权 + 三角色守卫 + 所有权校验 + 完整 §4.10 管理端 API。
- 依赖加 `spring-boot-starter-security` + `jjwt 0.12.6`。JWT 密钥/有效期走 env：`JWT_SECRET`(默认 dev 值)、`JWT_EXPIRES_HOURS`(默认24)。
- `security/`：JwtService(HS256, sub=userId+role)、JwtAuthFilter(非 @Component，由 SecurityConfig 手动加链避免重复注册)、SecurityUtils、AccessGuard(所有权/角色帮手)、UserPrincipal、Rest{AuthEntryPoint=401, AccessDeniedHandler=403}。`config/SecurityConfig`(无状态/公开端点放行/@EnableMethodSecurity)。CORS 改 CorsConfigurationSource Bean（注入处 @Qualifier("corsConfigurationSource") 避开 MVC 同名 bean）。
- 公开：GET 各资源列表详情 + /videos/{id}/like + /auth/{register,login,admin/login} + health/swagger。其余需登录。角色端点(events/articles 增改删、通知推送、/api/admin/**)用 @PreAuthorize ADMIN。所有权在 service 层(AccessGuard)：卖家只能改自己商品/视频/档案/回复自己询盘；买家只能发/看自己询盘订单；越权 403。**关键坑**：方法级 @PreAuthorize 抛 AccessDeniedException 会被兜底 Exception handler 吞成 500——已在 GlobalExceptionHandler 显式 handle AccessDeniedException→403、AuthenticationException→401。
- **演示账号**（登录 POST /api/auth/login，admin 走 /api/auth/admin/login）：admin `admin`/`admin`；卖家 `seller-s1@demo.local`..`seller-s10@demo.local` 密码 `seller123`；买家 `buyer-kz@demo.local`(及 ru/uz/ae) 密码 `buyer123`。带 token：`Authorization: Bearer <token>`。
- 路线图：阶段3 前端接 API（lib/api 层，16 页 mock→API）；阶段4 管理端 UI；阶段5 部署树莓派。

关联：前端是 Next.js 演示站（见 [[visual-upgrade-stripe]]）。
