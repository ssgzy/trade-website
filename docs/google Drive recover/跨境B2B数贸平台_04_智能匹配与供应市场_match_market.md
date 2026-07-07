# 智能匹配 + 供应市场 · 组件级搭建 spec（里程碑 4/10）🔑

> 配合 `CLAUDE.md` + `跨境B2B数贸平台_PRD_v2.md` §5.3 / §5.4 使用。
> 本步一次做四个路由（它们数据/组件高度共用，且 /discover 已在往 supplier/market 跳，需闭合）：
> `/match`（智能匹配 🔑）、`/market`（供应市场列表）、`/market/[id]`（商品详情）、`/supplier/[id]`（供应商主页）。
> 本页组**跟随全局主题**（非锁深色）。复用：地基 Header/Footer/store(role/locale/countryFilter)/i18n、
> 里程碑 2/3 的 `VideoCard`、`InquiryDrawer`、`CountryChip`、toast/input、gradients 兜底。

---

## 0. 共享层（先做，四页都用）`components/market/` + `lib/`
- `lib/catalog.ts`：统一读 products/suppliers/videos，并提供查询/过滤/联表工具：
  - `getProduct(id)`、`getSupplier(id)`、`getProductsBySupplier(id)`、`getVideosBySupplier(id)`、`getVideosByProduct(id)`
  - `filterProducts({country, industry, verifiedOnly, hasVideo, moqMax, q})`
  - `INDUSTRIES` 常量（机电/建材/轻工/照明/纺织/塑料制品/物流…，与现有数据一致）
- 通用件：`<ProductCard>`（市场卡）、`<SupplierBadge>`（头像+名+✅认证+国旗）、`<FilterSidebar>`、`<Rating>`（信用星）、`<EmptyState>`。
- **询盘复用**：商品详情/匹配结果的「发询盘」一律复用里程碑 3 的 `<InquiryDrawer>`（传入 supplier/product 上下文），不要重写。

---

## 1. 供应市场 `/market`（`app/market/page.tsx`）
**目的**：传统 B2B 商品/供应商目录，视觉现代化。

**布局**：顶部搜索条 + 左 `<FilterSidebar>` + 主区商品卡网格。
- **搜索条**：大输入框（占位「搜产品 / 供应商，或用一句话描述需求…」）。普通关键词→本页过滤；点旁边「✨ 智能匹配」按钮或回车带自然语言→跳 `/match?q=...`（埋点引导到核心功能）。
- **FilterSidebar**（移动端收进抽屉）：
  - 国家/地区（复用 countries，多选；与 Header 的 `countryFilter` 联动：进入时若已有筛选则预选）
  - 行业品类（INDUSTRIES 多选）
  - 认证（仅看 ✅ 认证供应商）
  - 是否有视频（hasVideo）
  - 起订量 MOQ（区间/滑块）
- **商品卡 `<ProductCard>`**：封面（渐变兜底，有视频显 ▶ 角标）、标题、价格区间、MOQ、供应商名+国旗+✅、hover 微浮品红微光。点击→`/market/[id]`。
- 顶部结果数 + 排序（推荐/价格/MOQ，演示可前端排）。空结果用 `<EmptyState>`。

---

## 2. 商品详情 `/market/[id]`（`app/market/[id]/page.tsx`）
**布局**：左媒体画廊 + 右信息/操作；下方供应商卡 + 相似推荐。
- **媒体画廊**：主图（渐变兜底）+ 缩略图条；若该商品有关联视频（getVideosByProduct）→ 画廊首位放视频卡，点击可跳 `/discover` 或就地弹播放占位。
- **右信息区**：标题、价格阶梯（数量越多单价越低，mock 表格）、MOQ、规格参数表（mock 键值）、发货地+国旗、认证标。
- **主 CTA**：`发询盘`（开 InquiryDrawer，带本商品上下文）+ 次 `加入对比/收藏`（前端 state）。
- **供应商卡**：`<SupplierBadge>` + 「进入供应商主页」→ `/supplier/[id]`。
- **相似推荐**：同行业/同国家取 3~4 个 ProductCard。
- 无效 id → `notFound()`（Next 404）或 `<EmptyState>`。

---

## 3. 供应商主页 `/supplier/[id]`（`app/supplier/[id]/page.tsx`）
**布局**：企业 banner 头 + 概览 + 视频墙 + 商品列表。
- **Banner 头**：企业名 + ✅认证（金）+ 国旗 + 行业标签 + 信用 `<Rating>`（mock）+ 「联系/发询盘」按钮。banner 用渐变兜底。
- **概览条**：成立年限/主营品类/所在国 等 mock 指标（金色关键数字点缀）。
- **🔑 验厂视频墙**：getVideosBySupplier → 一排 `VideoCard variant="preview"`（复用里程碑 2），点击进 /discover。呼应「未下单，先验厂」。
- **商品列表**：getProductsBySupplier → ProductCard 网格。
- 无效 id → notFound/EmptyState。

---

## 4. 智能匹配 `/match`（`app/match/page.tsx`）🔑 本步重点
**目的**：演示「货找人」+ 自然语言派单（像滴滴打车）。这是差异化核心，要做出"AI 在干活"的感觉。

**布局（单列居中，沉浸）**：
1. **顶部大输入区** `<MatchPrompt>`：
   - 大输入框 + 占位例句（如「我要找哈萨克斯坦能进口的防水建材，月采购 2 个货柜」），下方放 3~4 个**示例需求 chip**（点击填入），降低上手门槛。
   - 支持从 URL `?q=` 预填（承接 /market 跳来的自然语言）。
   - 「开始匹配」品红 CTA。
2. **解析动效** `<MatchAnalyzing>`（提交后）：
   - 模拟 AI 分析过程：分步骤显示「理解需求中… → 已识别：行业=建材 / 国家=哈萨克斯坦 🇰🇿 / 数量=2 货柜 / 关键词=防水」——把解析出的**结构化标签**逐个亮出（chip 渐入）。
   - loading 用骨架/脉冲，~1.2s（reduced-motion 直接出结果）。**纯前端规则解析**（见 §5），不接真实 LLM。
3. **匹配结果** `<MatchResults>`：
   - 供应商/商品卡列表，每张带 **匹配度评分（如 92%，环形或进度条）+ 推荐理由**（如「主营防水建材 · 可发哈萨克斯坦 · MOQ 符合」）。
   - 每张卡操作：`发询盘`（复用 InquiryDrawer）+ 进供应商主页 + 看相关视频。
   - 按匹配度降序；顶部一句「为你找到 N 家高匹配供应商」。
4. **RFQ 备选入口** `<RfqForm>`：页面下方折叠「更习惯填表？结构化发布采购需求」——表单（行业/国家/数量/规格/期望价/截止日），提交弹成功 toast（演示，**无敏感字段**）。

**双端**：
- 需求端（买家，默认）：上面整套「货找人」。
- 供给端（卖家）：页面转为「**需求找货**」视角——展示匹配你的**采购需求**列表（mock 几条买家需求：国家+品类+数量+预算），每条可「响应/联系买家」。即同一路由按 role 切两种叙事（spec 化的 PRD §5.4 海外需求解析）。

---

## 5. 规则匹配逻辑（`lib/matcher.ts`，纯前端演示）
- 解析输入：用关键词/正则从中文/俄文/英文句子里抽 `industry`（匹配 INDUSTRIES 同义词表）、`country`（匹配 countries 名/别名）、`quantity`（数字+单位「货柜/件/吨」）、自由关键词。
- 打分：对每个 supplier/product，按 行业命中(+)、可发该国(+)、有认证(+)、有视频(+)、关键词命中标题(+) 加权得 0~100 的 `matchScore`，生成 `reasons[]`。
- 输出 top N（如 6）。无命中给降级提示 + 推荐热门。
- 全部基于现有 mock，不发网络请求。（保留后续可替换为真实 LLM 的接口形状：`matchQuery(text) → {parsed, results}`。）

---

## 6. mock 数据扩充（填 `/data`，类型对齐 lib/types.ts）
- **products**：从里程碑 3 的最小集扩到 **~16~20 条**，覆盖多行业/多国、各带 priceRange/moq/hasVideo/supplierId/country/industry/cover(空走兜底)。补 `specs?:Record<string,string>`、`priceTiers?:{minQty:number;price:string}[]` 字段（详情页用）。
- **suppliers**：补充字段供主页用：`rating?:number`、`since?:number`、`yearsExporting?:number`、`mainCategories?:string[]`。可从 6 家扩到 ~10 家覆盖更多国家。
- **新增 `data/demands.json`**（卖家视角的买家需求，给 /match supply 态用，~5 条）：
```json
[
 {"id":"d1","country":"KZ","industry":"建材","qty":"2 货柜/月","budget":"≈¥80万","note":"防水卷材，需出口认证"},
 {"id":"d2","country":"RU","industry":"照明","qty":"5000 套","budget":"≈¥120万","note":"太阳能路灯，含安装件"},
 {"id":"d3","country":"UZ","industry":"纺织","qty":"长期","budget":"面议","note":"针织面料，月度滚动采购"},
 {"id":"d4","country":"AE","industry":"机电","qty":"1 货柜","budget":"≈¥45万","note":"小型五金工具组套"},
 {"id":"d5","country":"VN","industry":"轻工","qty":"试单 500 件","budget":"≈¥6万","note":"日用塑料制品，看样"}
]
```
> 给类型补 `Demand` 接口。所有封面/图片留空走渐变兜底，零 404。

---

## 7. i18n（zh/ru/en 三语）
`market.search/filter.*（country/industry/verified/hasVideo/moq）/sort.*/resultCount/empty`、
`product.priceTier/moq/specs/inquiry/similar/supplierPage`、
`supplier.verified/rating/since/factoryVideos/products/contact`、
`match.placeholder/examples/start/analyzing/identified/score/reasons/resultsTitle/rfqToggle/rfq.*`、
`match.supply.title/demandList/respond`。俄文测西里尔不溢出。

---

## 8. 双端差异汇总（role）
| 页面 | 需求端 demand（默认） | 供给端 supply |
|---|---|---|
| /market | 找货、发询盘 | 浏览同类（可加「我的同类商品」提示），询盘 CTA 弱化 |
| /market/[id] | 发询盘主 CTA | 弱化为「联系供应商」 |
| /supplier/[id] | 发询盘 | 弱化态 |
| /match | 货找人（自然语言找供应商） | 需求找货（匹配我的买家需求列表 + 响应） |

询盘 CTA 的强/弱态沿用里程碑 3 已建的 role 逻辑。

---

## 9. 验收标准
- [ ] 四个路由都从 stub 变真实页；/discover 跳来的 `/supplier/[id]`、`/market/[id]` 均可正常落地（闭合跳转）。
- [ ] /market：搜索 + 左侧多维筛选（国家/行业/认证/有视频/MOQ）可用；与 Header countryFilter 联动；卡片点击进详情；空态友好。
- [ ] /market/[id]：画廊（含关联视频）、价格阶梯、规格、供应商卡、相似推荐齐全；发询盘开 InquiryDrawer 带上下文；无效 id 404。
- [ ] /supplier/[id]：banner+概览+验厂视频墙（复用 VideoCard preview）+商品列表；无效 id 404。
- [ ] /match：自然语言输入→解析动效逐个亮标签→带匹配度评分+理由的结果列表；示例 chip 可填入；?q= 预填生效；RFQ 折叠表单可提交出 toast；reduced-motion 跳过动效直出结果。
- [ ] 规则匹配 lib/matcher.ts 能从中/俄/英句子抽 行业/国家/数量/关键词并打分；纯前端无网络请求。
- [ ] 双端：/match 买家=货找人、卖家=需求找货（用 demands.json）；各页询盘 CTA 强/弱态正确。
- [ ] products 扩到 ~16+、suppliers 补字段、demands.json 落地；类型对齐 lib/types.ts；无图片 404。
- [ ] 三语正确、俄文不溢出；主 CTA 品红、金色仅点缀。
- [ ] tsc / build / SSR 通过；无运行时报错。

> 安全红线：询盘/RFQ 均为演示 UI，不收集/不传输银行卡、证件等敏感信息；不接真实后端；匹配为本地规则，不调用外部接口。