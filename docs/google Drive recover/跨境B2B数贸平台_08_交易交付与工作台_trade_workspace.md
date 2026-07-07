# 交易与交付 + 工作台 · 组件级搭建 spec（里程碑 8/10）

> 配合 `CLAUDE.md` + `跨境B2B数贸平台_PRD_v2.md` §5.5 / §5.11 使用。这是登录后的私域操作层，
> 把前面各页的动作（询盘/匹配/收藏/关注/报名/通知）收口成"我的业务闭环"。
> 两页关系：**工作台=仪表盘+各类列表（入口）；交易交付=单笔订单的全链路流程详情（深入）**。
> 双端=两套不同视角，**共用同一套组件与数据层**（交互一致性的关键）。
> 本页组**跟随全局主题**（非锁深色）。复用：地基 Header/Footer/store(role/locale)/i18n、
> 里程碑 3 的 InquiryDrawer、里程碑 4 的 catalog/ProductCard/SupplierBadge/EmptyState/Rating、
> 里程碑 2 的 useCountUp、toast、CountryChip。

---

## 0. 全局交互基调（贯穿两页，"用着舒服"的硬要求）
- **状态机清晰**：每个订单/询盘有明确 status；流程条高亮当前步、已完成可回看、未来置灰——用户永远知道"在哪、下一步做什么"。
- **即时反馈**：所有操作乐观更新 + toast；加载用骨架屏（不是 spinner 空转）；状态切换有 150~250ms 过渡，不闪烁。
- **空状态有引导**：任何空列表都给"去哪做什么"的 CTA（接回 /market、/discover、/match），不留白板。
- **演示可推进**：订单可手动"推进到下一步"（模拟真实进展），让整条交付链路能在演示中走完；可"重置演示数据"。
- **不打断**：抽屉/弹层而非整页跳转处理轻动作；键盘可达、focus 管理、Esc 关闭。
- **micro-interaction**：步骤完成打勾动画、进度条增长、数字滚动、卡片 hover 微浮——克制不浮夸。

---

## 1. 数据层与状态机（先做，两页共用）`lib/orders.ts` + store
### 1.1 类型（补到 lib/types.ts）
```ts
export type OrderStage =
  | 'inquiry'      // 询盘
  | 'quote'        // 报价/议价
  | 'contract'     // 合同签署
  | 'settlement'   // 跨境结算
  | 'consolidate'  // 集货验货
  | 'shipping'     // 运输分拨
  | 'customs'      // 进出口通关
  | 'insurance'    // 保险
  | 'completed';   // 完成
export interface Inquiry { id; productId?; supplierId; buyerCountry; qty; targetPrice?; message; status:'pending'|'replied'|'converted'|'closed'; createdAt; }
export interface Order {
  id; title; productId?; supplierId; buyerCountry;
  stage: OrderStage; amount:string; qty; createdAt; updatedAt;
  flows: { order: FlowStep[]; funds: FlowStep[]; logistics: FlowStep[]; contract: FlowStep[] };
}
export interface FlowStep { key; label; status:'done'|'active'|'pending'; time?; note?; }
```
### 1.2 stage 顺序与元信息（`STAGES` 常量）
9 个 stage 的 `key/label(三语)/icon/desc`，定义顺序与"下一步"推进逻辑。`nextStage(stage)`、`stageIndex(stage)`、`progress(stage)`。
### 1.3 演示状态 store（zustand + persist）
- `orders`、`inquiries` 初始来自 mock（见 §6）；提供 `advanceOrder(id)`（推进到下一 stage 并更新对应 flows 的 done/active）、`replyInquiry(id)`、`convertInquiryToOrder(id)`、`resetDemo()`。
- 持久化到 localStorage，刷新保持；`resetDemo` 还原初始 mock。
- 全部本地，无网络请求。

---

## 2. 交易与交付 `/trade`（`app/trade/page.tsx`）
**定位**：既是"全链路闭环"的可视化说明（PRD 叙事），也是单笔订单的流程详情容器。

### 2.1 顶部：闭环流程总览 `<TradeFlowOverview>`
- 横向 9 步流程条（询盘→报价→合同→结算→集货验货→运输→通关→保险→完成），每步 图标+名称。
- 这是"科普/叙事"视图：点任一步弹出该步说明（这一步平台做什么、解决什么）。呼应 PRD"全流程在线化、四流合一"。
- 桌面横向步骤条；移动端竖向时间线。金色细线连接、当前演示订单的进度用品红填充。

### 2.2 主体：当前订单详情 `<OrderDetail>`（带订单选择）
- 顶部订单选择器（下拉/标签切换示例订单，默认选一个进行中的）。无订单时显空态引导→/market。
- **状态机流程条**（与 2.1 同构但绑定具体订单）：高亮 active step，done 步打勾（金/品红），pending 置灰。
- **「推进到下一步」按钮**（演示核心）：点击 `advanceOrder`，流程条动画前进、对应 flow 时间线更新、toast 提示；到 completed 显完成态。另置"重置演示"。
- **🔑 四流合一面板 `<FourFlowsPanel>`**：四列（订单流 / 资金流 / 物流 / 合同流），每列一条竖向时间线（FlowStep：done✓/active•/pending○ + 时间 + 备注）。四列并排（移动端可横滑或折叠为手风琴）。这是本页招牌，要清晰好看：done 金/品红、active 脉冲、pending 灰。
- **订单信息卡**：商品（缩略+标题→/market/[id]）、供应商（SupplierBadge→/supplier/[id]）、买家国家、数量、金额、创建/更新时间。
- **单据/操作区**（演示）：查看合同(占位 PDF 预览或占位卡)、查看物流轨迹（与物流流时间线联动）、联系对方（开 InquiryDrawer 或留言）—— 全演示，无敏感信息、不发请求。

### 2.3 双端视角
| | 需求端 demand（买家） | 供给端 supply（卖家） |
|---|---|---|
| 订单角色 | 采购方视角（我买的） | 供货方视角（我卖的） |
| 主动作 | 确认收货/付款节点(演示) | 确认发货/上传单证(演示) |
| 推进按钮文案 | 站在买家口吻 | 站在卖家口吻 |
同一 OrderDetail 组件按 role 切换文案与可执行动作标签即可。

---

## 3. 用户工作台 `/workspace`（`app/workspace/page.tsx`）
**定位**：登录后的个人仪表盘 + 各类列表入口。**双端两套布局，共用组件**。
- 顶部：欢迎条（头像+名称占位+所属国家 CountryChip+角色标）+ 角色提示（与 Header RoleToggle 同步）。
- 布局：左侧栏导航（各模块）+ 右主区；移动端顶部 Tab 横滑。
- 登录态：演示用 store 里一个 `currentUser`（mock，含 role/country/name）；未登录访问 → 引导去 /auth（或直接用演示用户，免登录也能看，演示更顺）。**建议免登录直接进演示用户**，体验更流畅。

### 3.1 概览仪表盘 `<WorkspaceOverview>`（双端都先看到）
- 4 张 KPI 小卡（数字滚动）：
  - 买家：进行中订单 / 待回复询盘 / 收藏商品 / 关注供应商
  - 卖家：进行中订单 / 收到询盘 / 我的视频 / 我的商品
- 「最近动态」时间线（近 5 条：询盘/订单状态变更/通知），点击进对应详情。
- 快捷入口卡（接回浏览层）：买家=去市场找货/智能匹配；卖家=上传工厂视频/发布商品。

### 3.2 买家工作台模块（role=demand）
- **我的询盘** `<InquiryList>`：来自 store.inquiries，状态(待回复/已回复/已转订单)，可"转为订单"(演示 convert)→ 跳 /trade。
- **我的订单** `<OrderList>`：卡片显示 进度条+当前stage+金额+对方，点击→ /trade 选中该单。
- **我的收藏**：收藏的 ProductCard 网格（store 里的收藏 id，复用里程碑3/4 的收藏 state，本步沉淀成列表）。
- **关注的供应商**：SupplierBadge 列表 → /supplier/[id]。
- **我的采购需求**：来自 /match 的 RFQ（mock 几条），可编辑/重发(演示)。
- **我报名的展会**：来自 /events 报名(演示) 的列表 → /events/[id]。

### 3.3 卖家工作台模块（role=supply）
- **我的视频** `<MyVideos>`：getVideosBySupplier(当前卖家) 网格 + "上传"占位入口(→演示上传抽屉，无真实上传)。
- **我的商品**：getProductsBySupplier 网格 + "发布商品"占位入口。
- **收到的询盘**：买家发来的询盘列表，可"回复/报价"(演示 reply)→ 推动订单生成。
- **我的订单**：同 OrderList，卖家视角。
- **店铺数据**：几个小图表(复用 dashboard 的 ECharts 封装)——播放量/询盘转化/订单趋势(mock)。
- **我报名的展会**：展位报名列表 → /events/[id]。

### 3.4 设置（轻）
- 个人/企业资料(占位表单，**无敏感字段**)、所在国家、语言、主题、通知偏好(开关，演示)。
- 安全：不收集证件/银行卡；账号/密码/支付由用户本人完成——此处仅占位说明。

---

## 4. 与前序页面闭环（重要：让系统"通"起来）
- /discover · /market · /match 的「发询盘」→ 写入 store.inquiries → 工作台「我的/收到的询盘」可见。
- 询盘「转订单」→ 生成 order → /trade 可推进、工作台「我的订单」可见。
- /market · /supplier 的「收藏/关注」→ 工作台对应列表。
- /events 的「报名」→ 工作台「我报名的展会」。
- 通知中心的「交易」类 → 跳 /workspace 或具体 /trade 订单。
- Header 头像下拉「工作台」→ /workspace（地基已留入口，确保连通）。

> 这些只需把已有动作的结果写进共享 store 即可，不必每个都做满；优先保证"发询盘→工作台可见→转订单→/trade 推进"这条主链路完整、流畅。

---

## 5. 交互/动效落点清单（CC 落地时对照）
- 流程条步骤切换：active 脉冲、done 打勾 0.2s 缓动、连接线品红填充增长。
- 四流时间线：进入视口逐条淡入；active 步小脉冲点。
- KPI：useCountUp 数字滚动。
- 列表加载：骨架屏占位（不是 spinner）。
- 操作：乐观更新 + toast；失败回滚（演示一般不失败）。
- 空状态：插画/图标 + 一句话 + CTA。
- reduced-motion：全部降级为无动画的即时状态。
- 移动端：四流面板手风琴/横滑；流程条竖向；KPI 两列。

---

## 6. mock 数据（填 `/data` 或 store 初始值，类型对齐 lib/types.ts）
- `orders.json`：~3~4 笔示例订单，覆盖不同 stage（一笔在 shipping、一笔在 quote、一笔 completed），每笔含四条 flows 的 FlowStep（done/active/pending 合理分布）。供应商/商品引用现有 s*/p*。
- `inquiries.json`：~4~5 条询盘（买家视角几条、卖家收到几条；状态混合）。
- `currentUser`（store 常量）：买家演示用户 + 卖家演示用户各一（name 占位、country、role）；随 Header role 切换对应视角与数据归属。
- 收藏/关注/报名：可给少量初始 mock，让列表非空。
- 全部本地，`resetDemo()` 可还原。

---

## 7. i18n（zh/ru/en 三语）
`trade.overview.*`、`trade.stage.{inquiry..completed}`(9)、`trade.advance/reset/orderInfo/flows.{order/funds/logistics/contract}/docs/contact`、
`workspace.welcome/role`、`workspace.kpi.*`(买卖两套)、`workspace.recent`、`workspace.quick.*`、
`workspace.buyer.{inquiries/orders/favorites/suppliers/demands/events}`、
`workspace.seller.{videos/products/inquiries/orders/shopData/events}`、
`workspace.empty.*`(各空态)、`workspace.settings.*`。俄文测西里尔不溢出（流程步骤名、KPI 标签注意长度）。

---

## 8. 性能 / 工程
- 状态全部 store + persist；无网络请求；resetDemo 还原。
- 店铺数据图表复用 dashboard 的 ECharts 封装与按需引入，不重复打包。
- /workspace、/trade 为客户端交互重页：合理拆分组件、列表虚拟化非必需（数据量小）。
- 头像下拉「工作台」入口连通；通知/各页跳转参数（如 /trade?order=o2）能选中对应单。

---

## 9. 验收标准
- [ ] `/trade`、`/workspace` 从 stub 变真实页；Header 头像下拉/通知/各页动作能跳达并选中对应对象。
- [ ] /trade：9 步流程总览(点步弹说明) + 当前订单状态机流程条(高亮/打勾/置灰) + 「推进到下一步」能逐步走完到 completed + 「重置演示」可还原。
- [ ] 🔑 四流合一面板：订单/资金/物流/合同 四条时间线清晰，done/active/pending 视觉分明，随推进更新；移动端手风琴/横滑可用。
- [ ] 双端：/trade 买卖视角文案/动作不同；/workspace 买家(询盘/订单/收藏/关注/需求/展会)与卖家(视频/商品/收到询盘/订单/店铺数据/展会)两套模块正确。
- [ ] 闭环主链路完整：在 /market 或 /discover 发询盘 → /workspace「我的/收到询盘」出现 → 转订单 → /trade 可推进、/workspace「我的订单」更新。
- [ ] 概览 KPI 数字滚动、最近动态时间线、快捷入口接回浏览层；所有空列表有引导 CTA。
- [ ] 交互：骨架加载、乐观更新+toast、步骤动效、reduced-motion 降级、键盘/Esc 可达。
- [ ] orders/inquiries/currentUser 等 mock 落地，store+persist 刷新保持，resetDemo 可还原；类型对齐 lib/types.ts。
- [ ] 三语正确、俄文不溢出；主 CTA 品红、金色仅点缀；店铺图表不与 dashboard 重复打包。
- [ ] tsc / build / SSR 通过；无运行时报错、无图片 404。

> 安全红线：全演示——设置/资料无证件/银行卡等敏感字段；支付/合同/物流均为状态可视化，不接真实后端、不发网络请求；账号密码支付由用户本人完成（仅占位说明）。