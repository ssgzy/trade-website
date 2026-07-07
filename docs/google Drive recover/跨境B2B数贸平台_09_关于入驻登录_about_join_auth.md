# 关于 + 入驻 + 登录注册 · 组件级搭建 spec（里程碑 9/10）

> 配合 `CLAUDE.md` + `跨境B2B数贸平台_PRD_v2.md` §5.9 / §5.10 使用。三个路由从 stub 变真实页：
> `/about`（官网门面，占位内容）、`/join`（双端入驻引导 + 多步表单）、`/auth`（登录/注册，演示态）。
> 本页组**跟随全局主题**（非锁深色）。复用：地基 Header/Footer/store(role/locale/currentUser)/i18n、
> 里程碑 4 的卡片/EmptyState、里程碑 8 的 currentUser/workspace、toast、CountryChip、countries。

---

## 0. 数据存储策略（重要决策，先定）
**默认：纯前端演示，不接真实数据库、不存真实密码。**
- 注册/登录提交后：在 store 写入/切换 `currentUser`（演示用户，persist 到 localStorage）→ 弹成功 toast → 跳 `/workspace`。
- 密码字段只做**前端格式校验**（长度/强度提示），**不落库、不传输、不持久化**。
- 真实账号、密码、支付、SSO 由用户本人在正式系统完成——演示站仅 UI 流程（与全站安全红线一致）。

**可选开关（用户已提出"是否本地 SQL"）`DEMO_LOCAL_ACCOUNTS`（默认 false）**：
- 若开启：用 **IndexedDB**（不用真 SQL/不需后端）存一张"演示账号表"（字段：email、name、company、role、country、createdAt；**不存密码明文，可只存一个本地校验用的非敏感标记或干脆不存密码**），实现"注册→下次用同邮箱登录"的连续体验。
- 仍然：纯本机、不出网络、不涉及真实凭据；仅为本地多账号演示。
- **默认关闭**走上面的演示用户即可；CC 把开关做成一个常量/配置，便于切换。

> 结论给 CC：先按默认（localStorage 演示用户）实现，把 `DEMO_LOCAL_ACCOUNTS` 预留为可一行开启的本地 IndexedDB 账号表实现。不引入任何后端/真实 SQL。

---

## 1. 关于我们 `/about`（官网门面，内容占位）
**目的**：建立可信度。内容用 `【占位】`，结构参考 PRD §5.9，品牌=香港欧亚国际总商会。
**板块（从上到下）**：
1. **Hero/简介**：商会名 + 一句话定位（占位）+ 背景（可复用首页地球的静态点云或品牌渐变）。
2. **使命愿景**：两/三栏卡片（占位文案，可借 PRD 的"生意无边界/数智贸易"理念改写）。
3. **发展历程时间线**：纵向 timeline（占位里程碑节点，年份+事件）。
4. **核心团队**：头像卡网格（占位头像渐变 + 姓名/职务占位）。
5. **资质与认证**：徽章/证书墙（金色点缀，占位方块）。
6. **全球布局**：复用世界地图/地球（可静态）展示覆盖区域，呼应多国融合。
7. **合作伙伴**：logo 墙（灰度占位方块）。
8. **联系我们**：地址（占位，可放香港/海外占位地址）、邮箱（占位）、CTA「加入我们」→ /join。
- 浅色主题下更显专业（about 适合浅色）。所有敏感真实信息留占位，等用户提供。

---

## 2. 入驻 `/join`（双端入驻引导 + 多步表单）
**目的**：把"零门槛出海（卖家）/ AI 找货一站交付（买家）"讲清楚并引导注册。
### 2.1 顶部：双端选择
- 两张大卡：**我是卖家（供给端）** / **我是买家（需求端）**，各列权益与流程：
  - 卖家：零门槛出海、无需外贸经验、视频获客、本地化运营、一站交付。
  - 买家：AI 帮你找货（货找人）、验厂可视化、一站式交易交付、覆盖多国供给。
- 选择后进入对应**多步入驻表单**（也与 Header 当前 role 联动预选）。
### 2.2 多步表单 `<JoinWizard>`（演示，**无敏感字段**）
- 步骤条（3~4 步）：① 账户基础（姓名/邮箱/企业名）② 企业信息（国家 CountryChip 选择/主营行业/角色细分）③ 经营信息（卖家：主营品类/是否有工厂视频；买家：采购品类/采购规模）④ 完成。
- 每步校验 + 进度；可返回上一步；最后一步「提交申请」→ 演示：写入 currentUser（或 IndexedDB 若开关开）→ 成功页（带"进入工作台"CTA → /workspace）。
- **不收集**证件号、银行卡、密码等敏感信息（密码在 /auth 注册时处理，且仅前端校验）。
- 交互：步骤切换平滑、骨架/禁用态、成功页用对勾动画 + toast。

---

## 3. 登录注册 `/auth`
**布局**：居中卡片，左右可放品牌图（地球静态/渐变）。Tab 切换 **登录 / 注册**。
### 3.1 登录
- 字段：邮箱 + 密码（密码框，仅前端校验）。
- 「登录」→ 演示：默认开关下直接登入演示用户（按当前 role 选买家/卖家演示用户）；若 `DEMO_LOCAL_ACCOUNTS` 开则按 IndexedDB 账号表匹配邮箱。成功 toast → 跳来源页或 /workspace。
- 第三方登录按钮（占位，禁用或弹"请在正式环境使用"）——**不实际发起 OAuth**。
### 3.2 注册
- 字段：邮箱、姓名、企业名、角色（买家/卖家）、国家、密码 + 确认密码（强度提示，仅前端校验）。
- 勾选「同意条款」（条款占位页/弹层）——**用户主动勾选**，不预勾、不代勾。
- 「注册」→ 演示：建演示用户（或 IndexedDB）→ 跳 /workspace 或引导去 /join 完善。
### 3.3 安全提示（页面内可见）
- 一行说明：演示环境，请勿填写真实密码/证件/银行卡；正式账号与支付请在上线后由本人完成。
### 3.4 与全站打通
- 登录后 Header 右上由「登录/注册」变头像（地基已有头像态，确保连通）；退出登录清 currentUser。
- 工作台 `/workspace` 的 currentUser 来源与此一致。

---

## 4. mock / store
- `store.currentUser`：里程碑 8 已有；本步补登录/登出/注册动作（setCurrentUser / logout / registerDemoUser）。
- 买卖各一演示用户保持里程碑 8 的设定。
- 若开 `DEMO_LOCAL_ACCOUNTS`：`lib/localAccounts.ts`（IndexedDB 封装：addAccount/findByEmail/listAccounts），不存密码明文。
- 全部本地，无网络请求。

---

## 5. i18n（zh/ru/en 三语）
`about.hero/mission/history/team/qualification/global/partners/contact`、
`join.chooseRole/seller/buyer/benefits.*/wizard.step1..4/submit/success`、
`auth.login/register/email/password/confirm/name/company/role/country/agree/terms/submit/thirdParty/demoNotice/logout`。
俄文测西里尔不溢出。

---

## 6. 性能 / 工程
- /about 多为静态内容，可 SSG。
- /join、/auth 为客户端交互；表单状态本地管理。
- IndexedDB（若启用）封装为异步、带降级（不支持则回退 localStorage 演示用户）。
- 头像/登录态切换全站连通，刷新保持。

---

## 7. 验收标准
- [ ] `/about`、`/join`、`/auth` 从 stub 变真实页。
- [ ] /about：8 个板块齐全、占位内容清晰、全球布局复用地图、浅色下专业；联系区 CTA→/join。
- [ ] /join：双端选择卡 + 多步 JoinWizard（步骤条/校验/返回/成功页→/workspace）；与 Header role 联动；无敏感字段。
- [ ] /auth：登录/注册 Tab；字段校验（密码仅前端）；登录后 Header 变头像、跳 /workspace；退出清 currentUser；第三方按钮不实际发起 OAuth；页面内有演示安全提示。
- [ ] 数据策略：默认 localStorage 演示用户、不接真实 SQL/后端、不存真实密码；`DEMO_LOCAL_ACCOUNTS` 预留为可一行开启的 IndexedDB 本地账号表（不存密码明文）。
- [ ] 登录态与里程碑 8 的 /workspace currentUser 一致、刷新保持。
- [ ] 三语正确、俄文不溢出；主 CTA 品红、金色仅点缀。
- [ ] tsc / build / SSR 通过；无运行时报错、无图片 404。

> 安全红线（务必遵守）：演示站不接真实数据库/后端；不收集、不存储、不传输真实密码、证件号、银行卡等敏感信息；账号注册、密码、支付、SSO 授权由用户本人在正式环境完成；条款由用户主动勾选，不预勾不代勾。