# 首页 Home `/` · 组件级搭建 spec（里程碑 2/10）

> 配合 `CLAUDE.md`（全局规范）+ `跨境B2B数贸平台_PRD_v2.md` §5.1 使用。
> 本步把首页的 `<PageStub>` 替换为真实页面，由 9 个区块从上到下组成。
> 复用地基已有：Header/Footer、zustand(role/locale/theme/countryFilter)、i18n、`/data` mock、token 体系。
> 首页**默认跟随全局主题**（不锁深色）；但 Hero 区视觉为深色沉浸（自带深色背景，不依赖全局 theme）。

---

## 0. 页面装配（`app/page.tsx`）
- 纵向堆叠 9 个 section 组件，全部放 `components/home/` 下，便于单独迭代。
- 每个 section 用 `<Container>` 控制最大宽度（建议 max-w-[1280px]，左右留白）。Hero 与数据带可整宽出血。
- 滚动入场：除 Hero 外，每个 section 用 framer-motion `whileInView`（fade + 上移 16px，once:true，stagger 子项）。
- 顺序：`HeroGlobe → CountryStrip → CoreCapabilities → VideoShowcase → LiveStats → UpcomingEvents → TrustSection → NewsPreview → ClosingCTA`

---

## 1. HeroGlobe（首屏 · 地球）`components/home/HeroGlobe.tsx`

**目的**：3 秒讲清「我们是谁、做什么、覆盖多国」并给主 CTA。

**布局**：全屏首屏（`min-h-[88vh]`，移动 `min-h-[80vh]`）。深色沉浸背景（自带，不随全局 theme 变浅）。两种布局：
- 桌面：左文案（约 45%）+ 右地球（约 55%），垂直居中。
- 移动：地球在上（高度收一半）或作为半透明背景层，文案压在其上居中。

**左侧文案**：
- 主标题（大、700）：`【占位口号】` —— 临时用 i18n key `home.hero.title`，默认中文「生意无边界 · 连接全球供需」（占位，待你定）。
- 副标题（`text-fg-muted`）：`home.hero.subtitle`，默认「视频驱动的 B2B 跨境数字贸易平台 · 展示 → 匹配 → 交易 → 交付 全链路在线」。
- 双 CTA（**随角色变**，见 §10）：
  - 主按钮 `bg-cta`（品红）胶囊；次按钮描边、hover 描金。
- CTA 下方一行信任微标：`covered N 国 · M 商户`（数字取 stats）。

**右侧地球**：
- 自转的 3D 地球（dark），陆地用 `--map-land`，海洋极深。
- 各国按 `countries.json` 的经纬打点（`merchants` 越大点越亮/越大），中国为高亮起点。
- 贸易弧线：从中国(CN)向若干需求国画流动弧线，主弧 `--map-route`(品红)、次弧 `--map-route-alt`(金)，循环动画。
- 鼠标悬停节点：tooltip 显示 `旗帜 国名(随 locale) · 商户数`。
- 点击节点：写入 `countryFilter` 并可滚动到 CountryStrip（或轻提示）。

**实现方案（择一，spec 建议 A）**：
- **A（推荐）`globe.gl`**：`pointsData`(国家点) + `arcsData`(贸易弧)。SSR 不友好，用 `next/dynamic` `ssr:false` 动态导入，给 `<HeroGlobeFallback>`（静态世界地图 SVG/图 + 同样的文案布局）作为加载前/降级显示。
- B 备选 `react-globe.gl` 或纯 `three.js`。若性能吃紧或移动端，移动端可降级为静态地图图片 + 光点 CSS 动画。

**性能**：地球只在首屏；`prefers-reduced-motion` 时停转、停弧线动画。移动端降级静态图，避免卡顿。

---

## 2. CountryStrip（多国覆盖条）`components/home/CountryStrip.tsx`
- 一行横向**自动滚动**(marquee)的国家 chip：`旗帜 + 国名(随 locale)`，hover 暂停。
- 数据：`countries.json` 全部（或按 `merchants` 取前 ~20）。点击 chip → 写入 `countryFilter`（后续可跳 /market）。
- 小标题：`home.countryStrip.title` 默认「已连接 30 国 · 持续拓展一带一路全球市场」。
- 复用地基的 `<CountryChip>`；金色细分隔线 `.divider-gold` 收尾。

---

## 3. CoreCapabilities（核心能力四宫格）`components/home/CoreCapabilities.tsx`
- 区标题 + 副标题（`home.cap.title` 默认「四大核心能力，重构跨境贸易」）。
- 4 张卡（2×2，移动 1 列），每卡：lucide 图标(品红/金) + 标题 + 一句话 + 「了解更多」链接：
  1. **短视频动态展示** → /discover ｜ 文案 key `home.cap.video`
  2. **AI 智能供需匹配** → /match ｜ `home.cap.match`
  3. **一站式自动交易** → /trade ｜ `home.cap.trade`
  4. **全链路智能交付** → /trade ｜ `home.cap.deliver`
- 卡片 hover 微浮 + 边框转品红微光。金色仅用于图标点缀,不铺底。

---

## 4. VideoShowcase（短视频精选）`components/home/VideoShowcase.tsx`
- 区标题：`home.video.title` 默认「真实工厂 · 眼见为实」+ 右上「进入发现 →」/discover。
- 横向滑动的**竖屏 9:16 视频卡墙**（桌面 5~6 张可横滑，移动 snap 横滑）。
- 数据：`data/videos.json`（地基为空数组）→ **本步补 6 条 mock**（见 §9）。每卡：封面图 + ▶ + 底部渐变压字（供应商 + ✅认证 + 国家旗帜 + 标题）。
- 卡片点击 → /discover（后续接单条视频）。首页这里**封面图即可，不必真自动播放**（性能）。
- 复用通用 `<VideoCard variant="preview">`（若无则在 `components/common/` 新建，后续 /discover 复用同款）。

---

## 5. LiveStats（实时数据带）`components/home/LiveStats.tsx`
- 整宽深色带（即使浅色主题，这条建议深色出血以聚焦数字）。
- 4 个关键指标（数字滚动动画，IntersectionObserver 触发一次）：
  - 覆盖国家 `stats.countries`、入驻商户 `stats.merchants`、在线商品 `stats.products`、累计撮合 `stats.gmv`。
- 数字用金色 `.stat-number`，标签 `text-fg-muted`。
- 复用/新建 `useCountUp` hook。`prefers-reduced-motion` 直接显终值。

---

## 6. UpcomingEvents（近期展会预览）`components/home/UpcomingEvents.tsx`
- 区标题 + 「查看全部展会 →」/events。
- 3 张展会卡（横排，移动 1 列）：展会名 + 城市·国家(旗帜) + 日期 + 行业标签 + 状态徽标(报名中/即将开始)。
- 数据：`data/events.json`（地基为空）→ **本步补 3 条 mock**（见 §9，与 PRD §5.6 示例一致）。
- 卡片点击 → `/events/[id]`（详情页后续里程碑，先可跳 /events）。

---

## 7. TrustSection（平台优势 / 信任）`components/home/TrustSection.tsx`
- 主题「为什么选择我们」。左：3~4 条价值点（验厂可视化 / 全链路在线 / AI 货找人 / 本地化运营），每条图标 + 标题 + 短描述。
- 右：信任元素——验厂视频缩略(占位封面) + 认证徽章(金色点缀) + 合作伙伴 logo 墙(灰度占位方块)。
- 文案 key `home.trust.*`。合作伙伴/资质均**占位**。

---

## 8. NewsPreview（公告/资讯预览）`components/home/NewsPreview.tsx`
- 区标题 + 「更多资讯 →」/news。
- 最新 3 条：分类标签(公告/政策/资讯) + 标题 + 日期；置顶条加金色「置顶」徽标。
- 数据：`data/news.json`（地基为空）→ **本步补 4 条 mock**（见 §9，与 PRD §5.8 示例一致，首页取前 3）。
- 点击 → `/news/[id]`（详情后续，先可跳 /news）。

---

## 9. ClosingCTA（收尾）`components/home/ClosingCTA.tsx`
- 整宽品红→深色渐变背景区，居中大标题 + 双 CTA（随角色，同 Hero）。
- 文案 key `home.closing.*`。下接全局 Footer。

---

## 10. 双端差异（role 驱动，复用全局 store）
Hero 与 ClosingCTA 的 CTA、以及部分文案随 `role` 变：

| | 需求端 demand（买家，默认） | 供给端 supply（卖家/工厂） |
|---|---|---|
| 主 CTA | 开始采购 → /market | 免费入驻 → /join |
| 次 CTA | 发布采购需求 → /match | 上传工厂视频 → /discover |
| Hero 副标题侧重 | AI 帮你找货、一站式交付 | 零门槛出海、视频获客 |

i18n key 分两套：`home.hero.cta.demand.*` / `home.hero.cta.supply.*`，组件按当前 role 取。

---

## 11. 本步需补充的 mock 数据（填进 `/data`，类型已在 lib/types.ts）

`videos.json`（6 条，封面先用 `public/placeholders/` 占位图或纯色块）：
```json
[
 {"id":"v1","title":"3000㎡ 自动化注塑车间实拍｜未下单先验厂","supplierId":"s1","country":"CN","industry":"塑料制品","productId":"p1","cover":"/placeholders/v1.jpg","live":false},
 {"id":"v2","title":"LED 路灯 IP66 防水测试全过程","supplierId":"s2","country":"CN","industry":"照明","productId":"p2","cover":"/placeholders/v2.jpg","live":false},
 {"id":"v3","title":"[直播中] 哈萨克斯坦买家专场 · 建材选品会","supplierId":"s3","country":"KZ","industry":"建材","cover":"/placeholders/v3.jpg","live":true},
 {"id":"v4","title":"全自动纺织产线 · 日产 5 万米","supplierId":"s4","country":"CN","industry":"纺织","productId":"p4","cover":"/placeholders/v4.jpg","live":false},
 {"id":"v5","title":"机电出口包装与集货实拍","supplierId":"s5","country":"CN","industry":"机电","productId":"p5","cover":"/placeholders/v5.jpg","live":false},
 {"id":"v6","title":"迪拜海外仓 · 一件代发流程","supplierId":"s6","country":"AE","industry":"物流","cover":"/placeholders/v6.jpg","live":false}
]
```
配套 `suppliers.json`（6 条最小集，供视频卡显示名/认证/国家）：
```json
[
 {"id":"s1","name":"宁波恒丰塑胶制品","country":"CN","verified":true,"industries":["塑料制品"],"banner":"/placeholders/sup1.jpg"},
 {"id":"s2","name":"深圳光合照明","country":"CN","verified":true,"industries":["照明"],"banner":"/placeholders/sup2.jpg"},
 {"id":"s3","name":"平台官方直播","country":"KZ","verified":true,"industries":["建材"],"banner":"/placeholders/sup3.jpg"},
 {"id":"s4","name":"江苏华纺织造","country":"CN","verified":true,"industries":["纺织"],"banner":"/placeholders/sup4.jpg"},
 {"id":"s5","name":"浙江中力机电","country":"CN","verified":false,"industries":["机电"],"banner":"/placeholders/sup5.jpg"},
 {"id":"s6","name":"Euro-Asia 迪拜海外仓","country":"AE","verified":true,"industries":["物流"],"banner":"/placeholders/sup6.jpg"}
]
```
`events.json`（3 条，含经纬供后续地图复用）：
```json
[
 {"id":"e1","title":"中国—中亚国际机电产品博览会 2026","city":"阿拉木图","country":"KZ","start":"2026-09-12","end":"2026-09-15","industry":"机电/工业","status":"报名中","lat":43.24,"lng":76.95},
 {"id":"e2","title":"莫斯科国际建材与家居展","city":"莫斯科","country":"RU","start":"2026-10-20","end":"2026-10-24","industry":"建材/家居","status":"即将开始","lat":55.75,"lng":37.62},
 {"id":"e3","title":"中国—东盟跨境数字贸易峰会","city":"胡志明市","country":"VN","start":"2026-11-05","industry":"数字贸易/综合","status":"报名中","lat":10.82,"lng":106.63}
]
```
`news.json`（4 条，首页取前 3）：
```json
[
 {"id":"a1","cat":"公告","title":"关于平台 2026 年跨境结算新规的说明","summary":"明确新版结算流程与合规要求…","date":"2026-05-20","top":true},
 {"id":"a2","cat":"政策","title":"中亚五国最新进口关税调整汇总","summary":"哈、乌、吉等国关税要点速览…","date":"2026-05-15"},
 {"id":"a3","cat":"资讯","title":"中欧班列再创新高，建材品类出口大增","summary":"通达欧洲城市持续增加…","date":"2026-05-10"},
 {"id":"a4","cat":"活动","title":"哈萨克斯坦专场招商会报名开启","summary":"线上线下同步，名额有限…","date":"2026-05-08"}
]
```
> 占位图：`public/placeholders/` 下放纯色/渐变占位图，或组件内用 CSS 渐变兜底，避免 404。

---

## 12. 新增 i18n key（zh/ru/en 三语补齐）
`home.hero.title/subtitle`、`home.hero.cta.demand.primary/secondary`、`home.hero.cta.supply.primary/secondary`、
`home.countryStrip.title`、`home.cap.title` 及四项 `home.cap.video/match/trade/deliver`、
`home.video.title`、`home.stats.countries/merchants/products/gmv`(标签)、`home.events.title`、
`home.trust.*`、`home.news.title`、`home.closing.title`。
俄文务必测西里尔不溢出（标题区尤其）。

---

## 13. 验收标准
- [ ] 首页 9 个区块齐全，顺序与 §0 一致；`<PageStub>` 已移除。
- [ ] 地球能渲染并自转/弧线流动；SSR 不报错（dynamic ssr:false + fallback）；移动端降级不卡。
- [ ] 角色切换：Hero 与 ClosingCTA 的 CTA 文案/跳转随 role 变（§10）。
- [ ] 数字滚动、滚动入场动效正常；`prefers-reduced-motion` 下停动效、地球停转、数字显终值。
- [ ] 视频精选可横滑，卡片显示供应商+认证+国旗+标题；展会/资讯预览数据正确，链接可达对应栏目。
- [ ] 三语切换首页文案正确，俄文不溢出；金色仅点缀、主 CTA 品红。
- [ ] `videos/suppliers/events/news/(stats)` mock 已落地且类型符合 lib/types.ts；无占位图 404。
- [ ] 移动端整页可用；浅色主题下非深色区块显示正常（Hero/数据带保持深色）。

> 安全红线照旧：CTA 仅跳转，不在首页放任何敏感表单。