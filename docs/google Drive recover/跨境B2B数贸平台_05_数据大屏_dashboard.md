# 数据大屏 Dashboard `/dashboard` · 组件级搭建 spec（里程碑 5/10）

> 配合 `CLAUDE.md` + `跨境B2B数贸平台_PRD_v2.md` §5.7 使用。参照用户提供的蓝色科技 BI 大屏，
> **但配色严格走品牌：品红 magenta + 金 gold + 深色底，不用蓝。**借鉴的是布局密度与科技质感，不是蓝色。
> 本页**锁深色**（force-dark），偏「后台/数据中心」视图。
> 复用：里程碑 2 已调好的**点云地球**（GlobeCanvas，本步做 `variant="dashboard"`）、`countries.json`、`stats.json`、地基 Header/Footer/i18n/store。

---

## 0. 页面装配（`app/dashboard/page.tsx`）
- 外层 `force-dark`，整页深色科技背景（极深品红调 + 极淡网格/星点纹理）。
- 标准三栏 BI 布局（参照图）：**顶部 KPI 带** + **左数据栏** + **中央地球** + **右数据栏**。
- 桌面为主（≥1280px 三栏铺满）；中屏两栏、移动端降级为竖向卡片堆叠（见 §6）。
- 组件放 `components/dashboard/`。图表统一用 **ECharts**（`echarts` + 轻量按需引入；主题用品红/金）。
- 整页**不随内容滚动撑高**时尽量一屏铺满（dashboard 观感）；移动端允许滚动。

---

## 1. 顶部标题 + KPI 带 `<DashTopbar>`
- 居中标题：`香港欧亚国际总商会 · 全球贸易数据中心`（i18n key，可改）。右上角显当前时间（实时走秒，reduced-motion 可静态）。
- 一排 3~4 个核心 KPI（大数字 + 标签 + 同比小箭头）：
  - 今日实时撮合额、本月累计交易额、计划完成率(%)、覆盖国家数
  - 大数字用金色 `.stat-number`，数字滚动用里程碑 2 的 `useCountUp`。
- 数据来源：`stats.json` + 适当 mock（实时额可用一个每数秒 +随机增量的前端定时器模拟跳动，reduced-motion 静态）。

---

## 2. 中央 · 点云地球 `<GlobeCanvas variant="dashboard">`
- **复用里程碑 2 的点云地球组件**，参数调成大屏风：
  - 点阵大陆（品红→金）、各国发光节点（按 `merchants` 调高度/亮度）、CN 金色起点、品红/金流动弧、品红大气辉光、淡星点背景——这些已实现，直接复用。
  - dashboard 变体差异：地球更大居中、自转可略快、节点更亮、可加"节点光柱"（参照图那种从地表升起的柱体，用 pointAltitude 拉高 + ringsData 脉冲底环）。
- **交互**：
  - hover 国家节点 → tooltip：`旗帜 国名 · 商户数 · (mock)月交易额`。
  - 点击节点 → 高亮该国 + 同步右栏/左栏某卡聚焦该国（演示可弹一个小详情浮层或更新"选中国家"指标）。
- 保留 `next/dynamic(ssr:false)` + Fallback（静态点云球）、reduced-motion 停转停弧、移动端降级。

---

## 3. 左数据栏 `<DashLeft>`（自上而下 3 张卡）
统一卡片：深色面板 + 极淡边框 + 标题（左侧金色短竖条点缀）。
1. **商户数 TOP 国家排行**：横向条形（ECharts bar），取 countries 按 merchants 降序 Top 8，条用品红→金渐变。
2. **行业分布**：环形/玫瑰图（ECharts pie/rose），用 `stats.byIndustry`（机电/建材/轻工/照明/纺织/其他），品红金多色阶。
3. **区域覆盖**：按 region 分组的覆盖度（雷达或堆叠条，mock），展示 中亚/东欧/高加索/西亚中东/东南亚/其他 的商户占比。

---

## 4. 右数据栏 `<DashRight>`（自上而下 3 张卡）
1. **交易额趋势**：近 12 个月折线/面积图（ECharts line + area gradient，品红线 + 金面积），mock 月度数据（呈上升趋势）。
2. **大区销售完成情况**：雷达图（参照图右上那种），维度=各区域，三条系列（交易额/本月完成率/目标），品红/金/浅金。
3. **实时撮合滚动列表**：跑马灯/自动滚动列表，每条 `城市↔城市 · 品类 · 金额 成交`（如「宁波 ↔ 阿拉木图 · 注塑机 · ¥38万 成交」），mock ~10 条循环滚动；reduced-motion 静态列表。

---

## 5. 数据层（`lib/dashboard.ts`，全部本地汇总/mock）
- 从 `countries.json` 汇总：覆盖国家数、商户总数、Top 国家排行、按 region 分组。
- 从 `stats.json` 取行业分布等。
- mock 生成：月度趋势数组、雷达各区域值、实时撮合条目数组、KPI 实时跳动增量。
- 所有数据**本地计算/常量**，不发网络请求。把"实时"做成前端定时器模拟即可。
- 数字格式化工具（¥万/亿、千分位、百分比）。

---

## 6. 响应式降级
- ≥1280px：三栏 + 中央大地球（完整大屏）。
- 768~1279px：地球居中在上，左右数据卡并成两列在下。
- <768px：竖向堆叠——KPI 带 → 地球（降级静态点云球或较小尺寸）→ 各数据卡依次。图表用 ECharts 的 `resize`，容器自适应。

---

## 7. 视觉规范（呼应参照图但品红/金）
- 背景：极深底（带极淡品红径向光晕 + 细网格线），不要纯黑死板。
- 卡片：半透明深色面板 + 1px 淡边 + 轻微外发光（hover 增强）。标题配金色短竖条/分隔金线。
- 图表配色统一：主品红 `--brand-magenta-bright`、辅金 `--brand-gold-bright`、第三色低饱和品红/灰。坐标轴/网格线用极淡白。
- 金色仍只作点缀（关键数字、标题竖条、雷达高亮系列），不大面积铺。
- 数字滚动、图表入场（ECharts animation）、地球动效——reduced-motion 全部降级为静态终值。

---

## 8. 入口位置（待你定，先默认主导航）
- CLAUDE.md 里「数据大屏放主导航 or 单独『数据中心』」未最终定。**本步先保留在主导航**（地基已是主导航项）。若你后续想移到单独入口，单独告诉我即可，不影响本页实现。

---

## 9. i18n（zh/ru/en 三语）
`dash.title/time`、`dash.kpi.realtime/monthly/completion/countries`、
`dash.left.topCountries/industry/regionCoverage`、
`dash.right.trend/radar/liveDeals`、`dash.tooltip.merchants/gmv`、`dash.deal.closed`。
俄文测西里尔不溢出（KPI 标签、图表图例尤其注意长度）。

---

## 10. 性能
- ECharts 按需引入（只引用到的图表类型 + 组件），避免整包。
- 地球与里程碑 2 共享同一懒加载 chunk；dashboard 与首页不重复打包 three/geojson。
- 多图表用 `echarts` 实例统一管理 + 容器 ResizeObserver；离开页面 dispose。
- 实时定时器在页面隐藏（visibilitychange）时暂停。

---

## 11. 验收标准
- [ ] `/dashboard` 锁深色；`<PageStub>` 已移除；整体品红/金深色科技风（无蓝）。
- [ ] 顶部 KPI 带（数字滚动/实时跳动，reduced-motion 静态）+ 标题 + 实时时间。
- [ ] 中央点云地球复用里程碑 2 组件，dashboard 变体（更大/节点光柱/脉冲环）；hover tooltip、点击高亮联动；SSR 不报错、移动端降级、reduced-motion 停动。
- [ ] 左栏 3 卡（Top 国家条形 / 行业环形 / 区域覆盖）+ 右栏 3 卡（趋势折线 / 雷达 / 实时撮合滚动）全部渲染、数据来自本地汇总/mock。
- [ ] 响应式：三栏→两列→单列堆叠，图表 resize 正常；移动端可滚动可用。
- [ ] 三语正确、俄文不溢出；金色仅点缀。
- [ ] ECharts 按需引入；地球不与首页重复打包；离开页面/隐藏时清理定时器与实例。
- [ ] tsc / build / SSR 通过；无运行时报错、无图片 404。

> 安全红线：纯展示，无表单/无敏感信息/不发网络请求；"实时"为前端模拟。