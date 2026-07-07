# 发现 / 短视频流 Discover `/discover` · 组件级搭建 spec（里程碑 3/10）🔑

> 配合 `CLAUDE.md`（全局规范）+ `跨境B2B数贸平台_PRD_v2.md` §5.2 使用。本步把 `/discover` 的 `<PageStub>` 替换为真实页面。
> 这是全站差异化核心：把抖音式沉浸体验搬进 B2B——工厂/产线/产品/验厂视频。
> 本页**锁深色**（沿用地基的 force-dark，不受全局主题影响）。
> 复用：地基 Header/Footer/store(role/locale/countryFilter)/i18n、里程碑 2 已做的 `<VideoCard>`（这里做 `variant="feed"` 的全屏版）、`/data` 的 videos/suppliers。

---

## 0. 页面装配（`app/discover/page.tsx`）
- 外层 `force-dark`，整页高度 `100dvh - header`，禁止 body 滚动，由内部 feed 容器接管滚动。
- 结构：`<DiscoverLayout>` = 顶部 `<FeedTabs>`（悬浮）+ 主体 `<VideoFeed>`（桌面三栏 / 移动全屏）。
- 组件放 `components/discover/`。

---

## 1. 两套布局（同一数据，响应式切换）

### 桌面（≥1024px）`<VideoFeed variant="desktop">`
- 三栏居中：**左**=分类/筛选侧栏（可折叠）｜**中**=竖屏播放区（9:16，居中，`max-h` 占满可视高）｜**右**=当前视频的商品/供应商信息卡 + 操作列。
- 一次只聚焦一条视频；上下滑/滚轮/方向键切换；中间区做 `scroll-snap-y mandatory`，每条一屏。
- 切换时右栏信息卡随当前视频更新。

### 移动（<1024px）`<VideoFeed variant="mobile">`
- **满屏竖屏视频**，上下滑（`scroll-snap`），一次一条（抖音式）。
- 操作列悬浮在视频右下；信息（供应商+标题+标签）压在视频底部渐变遮罩上；筛选收进顶部 Tab 的下拉/抽屉。

---

## 2. 顶部分类 Tab `<FeedTabs>`
- 悬浮在 feed 顶部（半透明 + blur），横向：`推荐 / 工厂实景 / 产线 / 产品测试 / 直播中`。
- i18n key `discover.tab.recommend/factory/line/test/live`。
- 选中态品红下划线；`直播中` 标红点。切换 Tab 过滤 `videos`（按 industry/类型；mock 用字段模拟，见 §6）。
- `直播中`：只显示 `live:true` 的视频，卡片左上角加红色「● 直播 LIVE」徽标 + 在线人数（mock）。

---

## 3. 单条视频 `<VideoCard variant="feed">`（在里程碑 2 通用件上扩展）
**视频本体**：
- 9:16，`object-cover`，圆角（桌面）/无圆角满屏（移动）。
- 自动播放策略：**只有进入视口中心的那条自动播放**（muted 起播），离开即暂停——用 IntersectionObserver（threshold ~0.7），见 §5。
- 点击视频：切换播放/暂停；点击音量图标：切静音/有声。
- 演示阶段无真实视频文件：用封面图 + 渐变兜底（沿用 `lib/gradients.ts`）+ 中央 ▶ 占位；若 `src` 存在才挂 `<video>`。**不要请求不存在的 mp4。**

**底部信息遮罩**（压在视频上，底部渐变）：
- 供应商名 + ✅认证标（金）+ 国家旗帜 chip
- 视频标题（line-clamp 2）
- 行业标签 chip（描边）
- 点击供应商名/头像 → `/supplier/[id]`

**右侧操作列 `<VideoActions>`**（竖排圆钮，移动端悬浮、桌面端在右栏）：
1. 供应商头像（圆，点击进主页）
2. 点赞 ♥（点击切换 + 数字，纯前端 state）
3. 收藏 ☆（切换）
4. 分享 ⤴（点击弹「复制链接」toast，演示即可）
5. **发询盘**（核心 CTA，品红高亮）→ 打开 `<InquiryDrawer>`
6. 关联商品入口（若 `productId` 存在）→ 跳 `/market/[id]` 或在右栏展示商品卡

---

## 4. 发询盘抽屉 `<InquiryDrawer>` 🔑（本页关键转化动作）
- 触发：点操作列「发询盘」。移动端从底部滑出（shadcn Sheet bottom），桌面端右侧滑出。
- 内容（演示表单，**不涉及任何敏感信息**）：
  - 顶部：该视频对应的供应商 + 商品缩略（若有）
  - 字段：采购数量（数字）、目标单价（可选）、收货国家（下拉，复用 countries）、留言（textarea）
  - 角色感知：仅 `role=demand`（买家）显示完整询盘；`role=supply`（卖家）时这个按钮换成「查看同类需求/联系该供应商」之类的弱化态（见 §7）
  - 提交：前端校验后弹成功 toast「询盘已发送（演示）」并关闭；**不发任何真实请求、不存敏感数据**。
- 复用地基 shadcn Sheet/Input/Button；主按钮品红。

---

## 5. 自动播放 / 滚动逻辑（`useActiveVideo` hook）
- feed 容器用 `scroll-snap-y mandatory`，每条 `snap-start` 占一屏（`100%` 高）。
- IntersectionObserver 观察每条，最居中（intersectionRatio 最高且 ≥0.7）的设为 `activeId`：
  - active → 播放（若有 video）/ 视为"当前"（更新桌面右栏信息）
  - 非 active → 暂停并归零
- `prefers-reduced-motion`：不自动播放，仅显示封面 + ▶，由用户点击播放。
- 键盘：↑/↓ 切上一条/下一条（桌面）。
- 预加载：只预载相邻 1~2 条的封面，避免一次性渲染所有 `<video>`。

---

## 6. 本步 mock 数据扩充（填进 `/data`，类型已在 lib/types.ts）
里程碑 2 已建 6 条 `videos` + 6 个 `suppliers`。本步**扩到约 12~15 条 videos**，覆盖多分类/多国/含直播，让流能滑起来。新增字段（若 types 没有则补）：`likes:number`、`category:'factory'|'line'|'test'|'live'`、`liveViewers?:number`。

新增示例（接在现有 v1~v6 后）：
```json
 {"id":"v7","title":"五金工具批量质检 · 出口欧洲标准","supplierId":"s5","country":"CN","industry":"机电","category":"test","productId":"p5","cover":"","likes":1280,"live":false},
 {"id":"v8","title":"陶瓷生产线 720°全景巡厂","supplierId":"s1","country":"CN","industry":"建材","category":"line","productId":"p1","cover":"","likes":860,"live":false},
 {"id":"v9","title":"[直播中] 义乌小商品选品专场","supplierId":"s4","country":"CN","industry":"轻工","category":"live","cover":"","likes":0,"live":true,"liveViewers":2140},
 {"id":"v10","title":"光伏组件耐候测试实录","supplierId":"s2","country":"CN","industry":"照明","category":"test","productId":"p2","cover":"","likes":1530,"live":false},
 {"id":"v11","title":"莫斯科海外仓发货实拍","supplierId":"s6","country":"AE","industry":"物流","category":"factory","cover":"","likes":640,"live":false},
 {"id":"v12","title":"全自动针织产线 · 换色工艺","supplierId":"s4","country":"CN","industry":"纺织","category":"line","productId":"p4","cover":"","likes":910,"live":false},
 {"id":"v13","title":"[直播中] 哈萨克斯坦建材买家专场","supplierId":"s3","country":"KZ","industry":"建材","category":"live","cover":"","likes":0,"live":true,"liveViewers":1240},
 {"id":"v14","title":"注塑模具开模到成品全流程","supplierId":"s1","country":"CN","industry":"塑料制品","category":"factory","productId":"p1","cover":"","likes":1120,"live":false},
 {"id":"v15","title":"LED 驱动电源老化测试 24h","supplierId":"s2","country":"CN","industry":"照明","category":"test","productId":"p2","cover":"","likes":770,"live":false}
```
> 给现有 v1~v6 也补 `category` 与 `likes` 字段（v1/v14=factory，v2=test，v3/v9/v13=live，v4/v8/v12=line…按语义）。封面 `cover` 留空走渐变兜底，不请求图片。
> 若 `products.json` 仍空：本步补几条最小商品（p1/p2/p4/p5），供「关联商品」跳转/展示用，字段按 lib/types.ts 的 `Product`。

---

## 7. 双端差异（role 驱动）
| | 需求端 demand（买家，默认） | 供给端 supply（卖家/工厂） |
|---|---|---|
| 操作列主 CTA | **发询盘**（开 InquiryDrawer） | 弱化为「联系供应商」或「看同类需求」 |
| 视角文案 | 发现好货、验厂、发询盘 | 看同行内容、了解平台展示玩法 |
| 顶部可加 | — | 一个「上传我的工厂视频」入口按钮 → /join 或 /workspace |

---

## 8. i18n（zh/ru/en 三语补齐）
`discover.tab.*`（5 个）、`discover.actions.like/favorite/share/inquiry/supplier/product`、
`discover.inquiry.title/qty/price/country/message/submit/success`、
`discover.live.badge/viewers`、`discover.supplyHint.*`（卖家态文案）。俄文测西里尔不溢出。

---

## 9. 性能 / 可用性
- 一次只挂当前及相邻条的重组件；列表用 key 复用。
- 移动端 `100dvh` 处理地址栏伸缩；feed 容器 `overscroll-contain`。
- 无障碍：视频区可聚焦，操作钮有 aria-label；键盘可切换。
- 不真实播放也要让"流"顺滑（封面 + snap + 自动"聚焦"切换信息）。

---

## 10. 验收标准
- [ ] `/discover` 锁深色；`<PageStub>` 已移除。
- [ ] 桌面三栏（筛选/竖屏播放/信息+操作）、移动满屏上下滑，均可用且 snap 顺滑。
- [ ] 顶部 5 个分类 Tab 可切换并正确过滤；`直播中` 只显 live 且有 LIVE 徽标+在线人数。
- [ ] 进入视口中心的视频自动"聚焦"（有 src 则播放，无则封面）；离开暂停；reduced-motion 不自动播放。
- [ ] 操作列：点赞/收藏可切换、分享出 toast、点供应商进 `/supplier/[id]`、有 productId 可达商品。
- [ ] 发询盘抽屉可开合、表单可填可校验、提交出成功 toast；**无敏感字段、不发真实请求**。
- [ ] 双端：买家显「发询盘」，卖家显弱化态 + 上传入口（§7）。
- [ ] videos 扩到 ≥12 条、含多分类/多国/直播；products 最小集补齐；类型符合 lib/types.ts；无图片 404。
- [ ] 三语正确、俄文不溢出；主 CTA 品红、金色仅认证等点缀。
- [ ] tsc / build / SSR 通过；无运行时报错。

> 安全红线：询盘只做演示 UI，不收集/不传输银行卡、证件等敏感信息；不接真实后端。