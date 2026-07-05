---
name: frontend-api-integration
description: 阶段3 前端接真后端（lib/api 请求层 + 分批接入）的架构与进度
metadata: 
  node_type: memory
  type: project
  originSessionId: 0cb1cc74-fab9-42b5-b662-412c2b74cafa
---

阶段3：前端 16 页从读 mock 改为调阶段1/2 后端（localhost:8080）。只换数据源，不动 UI/三语/双端/品牌/后端。

**lib/api 请求层（已建）**：`lib/api/`——config(BASE=`NEXT_PUBLIC_API_BASE_URL`，`.env.local` 配)、token(localStorage key `eurasia-token`)、http(同构 fetch：服务端匿名 no-store，客户端注入 Bearer + 解包 `{code,message,data}` + 401 清 token 跳/auth、403/其他 toast)、**adapters(后端 DTO→现有前端类型**：英文枚举/`countryCode`/`startDate`/`category` → 中文小写枚举/`country`/`start`/`cat`，使页面零改动)、资源模块 products/suppliers/videos/events/articles + index。auth/orders/inquiries/notifications 留批次2/3。

**关键架构**：i18n 客户端驱动（AppProviders 内 NextIntlClientProvider 包整树）→ 用 useTranslations 的组件须 client。模式=**server `page.tsx` 取数(await api)→传 props→现有 client 组件渲染**（沿用原有 server页→client子 结构）。详情页删 `generateStaticParams` + `export const dynamic="force-dynamic"`。错误兜底用已有 `app/error.tsx`，加了 `app/loading.tsx` 骨架。**seed 用了和 mock 相同的 id(s1/p1/e1…)**，故残留的 mock 按 id 查询仍能对齐已灌数据。

**批次1 已完成（公开浏览类）**：首页(视频/展会/资讯预览,LiveStats 数字带仍 mock)、/market(+MarketBrowser)、/market/[id]、/supplier/[id]、/discover、/events(+browser)/[id]、/news(+browser)/[id]。改了 lib/catalog.filterProducts/sortProducts、lib/events.filterEvents、lib/news.filterNews/getHot 增加可选数据源参数（默认 mock，客户端筛选作用于 props 数组）。tsc+build 通过，联调实测各页 SSR 真实数据(含 jsonb：event venue/agenda、article body)。**已知**：notFound() 在 force-dynamic 下显示 not-found 页但 HTTP 仍 200（Next 15 quirk，UX 正常）。

**刻意保留 mock**：`/dashboard` 与首页 LiveStats 的聚合 stats——无公开 stats 端点(§4.10 stats 为 👑)，且真实灌库计数小(12 供应商/18 商品)，换真数会让首页 hero 数字变难看；保留 mock 展示数字不改 UI。如需真实可后续加公开 `/api/stats`。

**批次2 已完成（交互写入 + 真实登录并入本批）**：
- 新增 `lib/api/{auth,inquiries,orders}.ts` + adapters `toDemoUser/toInquiry/toOrder`；`DemoUser` 加 `id?`；http 加 `silent` 选项（auth 调用自管错误，避免登录失败被全局 401 跳转）。
- **真实登录**：`AuthView` 登录 tab → `login()`(POST /api/auth/login)→`setToken`→`me()`(解析卖家 supplierId)→`setCurrentUser`；`AvatarMenu` 退出 `clearToken()+logout()`；`RoleToggle` 登录态锁定。注册 tab 仍 demo(批次3)。
- **发询盘**：`InquiryDrawer`(所有入口共用)→未登录 toast+跳/auth；登录则 `createInquiry`(buyerId=currentUser.id，后端按 token 强制)。
- **workspace/trade**：客户端取数带 token，未登录显示 `components/common/LoginGate`。`WorkspaceClient` 拉 `listOrders+listInquiries(role)` 传 props 给 WsInquiry/Received/OrderList/Overview(改收 props，去 fromBuyer/SHOP_ID 过滤)；InquiryRow 回复/转订单走 `replyInquiry`/`convertInquiry`。`TradeClient` client 取 `listOrders`，advance→`advanceOrder`→返回订单更新本地→`buildFlows` 刷新四流。
- demo-store 保留(收藏/关注/需求/报名/我的视频商品 仍二期 mock)；卖家 KPI 我的视频/商品仍按 SHOP_ID(s1) mock。
- 演示账号：买家 `buyer-kz@demo.local`/`buyer123`、卖家 `seller-s1@demo.local`/`seller123`、admin `admin`/`admin`。tsc+build 过；后端 e2e 实测：发询盘真进库(psql)、卖家收到 scope 正确、advance 真刷新(o1→CUSTOMS)、无 token→401。

**批次3 已完成（账户类收尾 → 阶段3 全通）**：
- 新增 `lib/api/notifications.ts`(list/markRead/markAllRead) + adapter `toNotification`(category EN→中文、read→unread)；`auth.register()`(POST /api/auth/register 返回 token+user→自动登录)；index 导出。
- **注册真接**：`AuthView` 注册 tab + `JoinWizard`(step0 加密码+确认) 都 → `register()`→`setCurrentUser`→/workspace；重复邮箱后端 400「该邮箱已注册」。/join 额外资料(industry/cats/hasVideo/scale)后端无字段，暂不持久化。登录页加演示账号提示文案(不绕过鉴权)。
- **会话刷新保持**：`AppProviders` 启动一次性 effect——有 token→`me()`刷新 currentUser；token 失效/无 token 但残留→`clearToken()+logout()`(token 为准)。`me()` 用 silent。
- **通知中心**：`NotificationBell` 登录才 `listNotifications()`(未登录不请求避免全局 401 跳转，显 loginHint)；未读数=后端 `read`；点条目`markNotificationRead`乐观置读；全部已读`markAllNotificationsRead(currentUser.id)`(read-all 端点要 ?userId=)。弃用 store readIds(保留不删)。
- e2e 实测：注册返回 token 自动登录、/me 通、重复→400、users+自动 supplier_profile 入库；通知 markRead 落库(psql read=t)、read-all、游客→401。tsc+build 过，三语 600 对齐。**注意**：seeded 通知是全员公告(userId null)，标记已读是共享态——验证后已 UPDATE 恢复默认 3 未读(n1/n2/n5)。

**阶段3 全通**：16 页 mock→API（公开浏览 SSR + 交互写入 + 账户鉴权闭环）。仍 mock：dashboard/首页数字带 stats、收藏/关注/需求/报名/卖家我的视频商品(二期)。

跑法：终端A `cd backend && mvn spring-boot:run`(需 Postgres 容器)；终端B 根目录 `npm run dev`。详见 [[backend-local-env]]。
