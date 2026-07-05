---
name: admin-panel
description: 阶段4 管理端 /admin 前端 UI（独立后台，套阶段1 §4.10 管理 API）
metadata: 
  node_type: memory
  type: project
  originSessionId: 0cb1cc74-fab9-42b5-b662-412c2b74cafa
---

阶段4：前端管理后台 `/admin`（仅 UI，后端 §4.10 阶段1 已就绪、admin 登录阶段2 已通）。中文优先（后台内部用，不走 i18n）。

**架构**：
- `lib/api/admin.ts`（命名空间 `export * as admin`）用**原始后端 DTO 形态**（countryCode/英文枚举/status ON-OFF），不经前台 adapters：getStats/listUsers/getUserDetail/updateUserStatus/verifySupplier/listAdminOrders/listAdminInquiries + 五资源 list(GET /api/{res}?page&size 取 PageResponse)/create/update/delete。DTO 类型从 `@/lib/api` 再导出。
- `DemoUser` 加 `admin?: boolean`（`toDemoUser` 置 `dto.role==='ADMIN'`，否则 ADMIN 会被 toRole 映射成 demand 丢失）。守卫看 `currentUser.admin`。
- 路由：`app/admin/layout.tsx`(client) → login 页裸渲染，其余套 `AdminGuard`(水合门控+非admin跳/admin/login) + `AdminLayout`(force-dark 侧栏+顶栏，独立后台壳)。`/admin/login` 调 adminLogin(admin/admin)。
- 前台 `Header`/`Footer` 加 `usePathname().startsWith('/admin')→return null` 隐藏前台壳。
- 通用件 `components/admin/`：AdminTable+Pagination(0基,后端totalPages)、FormDrawer(Sheet表单壳)、ConfirmDialog(@radix-ui/react-dialog二次确认)、fields(Field/SelectField/JsonField+parseJsonField/stringifyJson)、ResourceToolbar。
- 资源页：Products/Videos/Events/Articles 全 CRUD（specs/priceTiers/agenda/body/industries 用 JsonField textarea 编辑）；Suppliers 编辑+认证按钮(无增删)；Users 筛选+启禁(ConfirmDialog,自己不可禁)+详情抽屉(GET users/{id})；Orders/Inquiries 只读表格+详情。StatsBoard 用 `EChart`+`echarts.ts`(CHART/magentaToGold) 渲染 KPI+供应商按国条形+订单阶段饼。

**关键坑**：zsh `UID` 是只读变量，shell 脚本里别用 `UID=` 赋值（用 BID 等）。

**验证（全过）**：admin/admin 登录进 /admin；看板真实聚合；后台改商品 p1 标题→`psql` 改库→前台 `/market/p1` SSR 见新标题（后台↔前台打通）；供应商认证置 verified；用户启禁 status 变；买家 token 调 /api/admin/* → 403；/admin 无 token 客户端守卫跳登录。tsc+build 过（9 个 /admin 路由）。验证后已还原 p1 标题（s9 认证态保留）。

**未做（可选）**：公开 `/api/stats` 端点（让前台首页/大屏用真数）——本阶段未加，前台 stats 维持 mock 既定取舍。关联 [[frontend-api-integration]] [[backend-local-env]]。
