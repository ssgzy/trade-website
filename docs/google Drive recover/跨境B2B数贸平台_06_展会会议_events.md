# 展会会议 Events `/events` + `/events/[id]` · 组件级搭建 spec（里程碑 6/10）

> 配合 `CLAUDE.md` + `跨境B2B数贸平台_PRD_v2.md` §5.6 使用。这是用户新增板块：类似学术会议/期刊投稿(CFP)网站，
> 列出各国产品展示会，登录用户能看到「所在地区」的展会；点进是单独详情页。
> 本页组**跟随全局主题**（非锁深色）。复用：地基 Header/Footer/store(locale/countryFilter/role)/i18n、
> `countries.json`、里程碑 2/4 的 `CountryChip`、卡片/EmptyState、toast；里程碑 2/3 已落地 `events.json`（3 条）本步扩充。

---

## 0. 路由与装配
- `/events`（`app/events/page.tsx`）：列表页，CFP 风。
- `/events/[id]`（`app/events/[id]/page.tsx`）：详情页，Server Component + `generateStaticParams` + `notFound()`。
- 组件放 `components/events/`。`lib/events.ts` 提供查询/过滤工具（getEvent/filterEvents/groupByMonth/byRegion）。

---

## 1. 列表页 `/events`

### 1.1 顶部区
- 标题 + 副标题（`events.title` 默认「全球展会与贸易会议」/「在你的目标市场，发现下一个商机现场」）。
- **筛选条 `<EventFilters>`**：
  - 国家/城市（复用 countries 下拉，多选；与 Header `countryFilter` 联动：进入时若已有国家筛选则预选）
  - 时间：`即将开始 / 本月 / 按月份`（或日期区间）
  - 行业（INDUSTRIES + 综合/数字贸易）
  - 状态：报名中 / 即将开始 / 已结束
  - **「仅看我所在地区」开关** 🔑：登录用户(mock 可在 store 里放一个 `userCountry`/`userRegion`)开启后，只显示该国/该区域的展会，并在列表顶部高亮「为你推荐：你所在的 哈萨克斯坦 近期展会」。未登录时该开关引导去 /auth（或读 Header countryFilter 当前地区作为"我所在地区"的演示替代）。
- **视图切换**：`列表视图 / 地图视图`（Tab 或分段控件）。

### 1.2 列表视图 `<EventList>`（CFP 风，信息密度高）
每条 `<EventRow>`（卡片或表格行，信息密集像会议征稿）：
- 左：日期块（大号日/月，金色点缀）或起止日期
- 中：展会名称（加粗，可点）+ 城市·国家(旗帜 CountryChip) + 行业标签 chip + 主办方(若有)
- 右：状态徽标（报名中=品红 / 即将开始=金 / 已结束=灰）+ 「查看详情 →」
- 整行点击 → `/events/[id]`。
- 排序：默认按开始日期升序（即将开始在前），已结束沉底。空态 `<EmptyState>`。
- 「我所在地区」命中的条目可加金色左边条/「在地」标。

### 1.3 地图视图 `<EventMap>`
- 世界地图撒点（**用 Leaflet**，深色 tile 或无 tile 的简洁矢量底，呼应品牌但不必科技炫，重在清晰）。
- 每个展会按 `lat/lng` 撒品红/金 marker；点击 marker 弹小卡（展会名+城市+日期+「详情」链接）。
- 与左侧/顶部筛选联动（筛选后地图只显命中点）。
- 移动端：地图高度自适应，可与列表上下切换。
- 性能：Leaflet 用 `next/dynamic(ssr:false)`；底图尽量用轻量源或纯矢量，避免重资源。

---

## 2. 详情页 `/events/[id]`（单独页面）
**布局**：头图区 + 主体两栏（左正文 / 右信息侧栏）。
- **头图区**：渐变兜底 banner + 展会名 + 城市·国家(旗帜) + 起止日期 + 状态徽标 + **「报名参展 / 报名参会」CTA**（品红；点击弹"报名信息已登记（演示）"toast 或开一个**无敏感字段**的简单报名抽屉：姓名/公司/邮箱/参会角色）。
- **左正文板块**（锚点可跳）：
  - 展会简介
  - 主办方 / 承办方（占位）
  - 日程安排（时间表：日期+时段+议程，mock 几条）
  - 参展范围 / 行业（标签列）
  - 往届回顾（占位图文）
- **右信息侧栏**（sticky）：
  - 关键信息卡：时间、地点、行业、规模(mock)、官网(占位)
  - **场馆地址 + 小地图**（Leaflet 单点，复用 EventMap 的地图组件单点模式）
  - 「分享」「加入日程」（前端 state + toast，演示）
  - 相关展会（同国家/同行业 2~3 条）
- 无效 id → `notFound()`。

---

## 3. mock 数据扩充（`data/events.json`，类型对齐 lib/types.ts 的 EventItem）
里程碑 2 已有 e1/e2/e3。本步**扩到 ~10~12 条**，覆盖多国/多区域/多状态/跨月份，让筛选和地图有内容。给 `EventItem` 补字段：`organizer?:string`、`venue?:string`、`scale?:string`、`industries?:string[]`、`agenda?:{date:string;time:string;topic:string}[]`、`intro?:string`、`cover?:string`(空走兜底)。

新增示例（接 e1~e3 后）：
```json
 {"id":"e4","title":"俄罗斯国际照明与电气展","city":"圣彼得堡","country":"RU","start":"2026-07-08","end":"2026-07-11","industry":"照明/电气","status":"报名中","lat":59.93,"lng":30.34,"organizer":"圣彼得堡会展中心"},
 {"id":"e5","title":"乌兹别克斯坦纺织与服装采购大会","city":"塔什干","country":"UZ","start":"2026-08-19","end":"2026-08-21","industry":"纺织/服装","status":"报名中","lat":41.31,"lng":69.24},
 {"id":"e6","title":"阿联酋（迪拜）五金机电国际展","city":"迪拜","country":"AE","start":"2026-09-28","end":"2026-10-01","industry":"机电/五金","status":"即将开始","lat":25.20,"lng":55.27},
 {"id":"e7","title":"土耳其建材与家居博览会","city":"伊斯坦布尔","country":"TR","start":"2026-06-15","end":"2026-06-18","industry":"建材/家居","status":"报名中","lat":41.01,"lng":28.98},
 {"id":"e8","title":"白俄罗斯中白工业品对接会","city":"明斯克","country":"BY","start":"2026-05-26","end":"2026-05-27","industry":"工业/综合","status":"已结束","lat":53.90,"lng":27.57},
 {"id":"e9","title":"波兰中东欧跨境电商峰会","city":"华沙","country":"PL","start":"2026-10-12","industry":"数字贸易/电商","status":"即将开始","lat":52.23,"lng":21.01},
 {"id":"e10","title":"格鲁吉亚高加索贸易合作论坛","city":"第比利斯","country":"GE","start":"2026-11-18","end":"2026-11-19","industry":"综合","status":"报名中","lat":41.72,"lng":44.78},
 {"id":"e11","title":"印尼东盟轻工消费品展","city":"雅加达","country":"ID","start":"2026-09-05","end":"2026-09-08","industry":"轻工/消费品","status":"报名中","lat":-6.21,"lng":106.85},
 {"id":"e12","title":"沙特利雅得国际建材周","city":"利雅得","country":"SA","start":"2026-12-02","end":"2026-12-05","industry":"建材","status":"报名中","lat":24.71,"lng":46.68}
```
> 给 e1~e3 也补 organizer/venue/intro/agenda 等字段以便详情页有内容。封面/头图留空走渐变兜底，零 404。

---

## 4. 「我所在地区」逻辑（演示）
- store 增加 `userCountry?:string`（登录态演示值，默认空=未登录）。未登录时，「仅看我所在地区」用 Header 当前 `countryFilter` 作为替代来源；都没有则提示去 /auth 设置或选地区。
- 命中规则：先按国家精确匹配，无则按同 `region` 匹配（用 countries 的 region 字段）。
- 列表顶部「为你推荐」横幅只在开关开启且有来源地区时出现。

---

## 5. 与通知打通（轻量）
- 地基的通知 `notifications.json` 里已有「展会」类一条；本步确保点击该通知能跳到 `/events`（或对应 e_id）。不需重做通知系统。

---

## 6. 双端差异（role，轻）
- 需求端（买家）：CTA「报名参会/参观」。
- 供给端（卖家）：CTA「报名参展/展位咨询」。文案差异即可，流程同（演示 toast/抽屉）。

---

## 7. i18n（zh/ru/en 三语）
`events.title/subtitle`、`events.filter.country/time/industry/status/myRegion`、
`events.time.upcoming/thisMonth/byMonth`、`events.status.open/soon/ended`、
`events.view.list/map`、`events.row.detail/recommendedForYou`、
`event.register/intro/organizer/agenda/scope/past/venue/related/share/addSchedule`、
`event.cta.attend/exhibit`。俄文测西里尔不溢出。

---

## 8. 性能
- Leaflet `dynamic(ssr:false)` + 占位；地图组件 list/detail 复用（单点模式参数化）。
- 详情页静态预渲染（generateStaticParams 覆盖全部 event id）。
- 列表过滤纯前端；marker 数量小，无需聚合。

---

## 9. 验收标准
- [ ] `/events` 从 stub 变真实页；列表视图 CFP 风信息密集、可点进详情。
- [ ] 筛选：国家/时间/行业/状态可用；与 Header countryFilter 联动预选；排序合理（即将开始在前、已结束沉底）；空态友好。
- [ ] 「仅看我所在地区」开关：有来源地区时按国家→区域过滤并显「为你推荐」横幅；无来源时引导设置。
- [ ] 列表/地图视图切换；地图（Leaflet）撒点、点击 marker 弹卡可进详情、与筛选联动；dynamic ssr:false 不报错；移动端可用。
- [ ] `/events/[id]`：头图+报名CTA、左正文(简介/主办/日程/范围/往届)、右侧栏(关键信息/场馆小地图/相关展会)；无效 id 404。
- [ ] 报名为演示（toast 或无敏感字段抽屉）；双端 CTA 文案随 role。
- [ ] events 扩到 ~10+ 条、补详情字段；类型对齐 lib/types.ts；无图片 404。
- [ ] 通知里「展会」类可跳 /events。
- [ ] 三语正确、俄文不溢出；主 CTA 品红、金色仅点缀。
- [ ] tsc / build / SSR 通过；无运行时报错。

> 安全红线：报名/分享均演示 UI，不收集/不传输证件、银行卡等敏感信息；不接真实后端。