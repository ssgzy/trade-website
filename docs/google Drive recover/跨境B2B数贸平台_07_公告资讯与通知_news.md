# 公告资讯 News `/news` + `/news/[id]` + 通知中心打通 · 组件级搭建 spec（里程碑 7/10）

> 配合 `CLAUDE.md` + `跨境B2B数贸平台_PRD_v2.md` §5.8 + 地基 §3.4（通知体系）使用。
> 本步两件事：① 把 `/news` 与 `/news/[id]` 从 stub 变真实页（平台公告+政策+资讯+活动）；
> ② 把地基里已存在的 Header **通知铃铛**升级为能跳转/标记已读的真·通知中心，并与 news / events 打通。
> 本页组**跟随全局主题**（非锁深色）。复用：地基 Header/Footer/store/i18n、`news.json`（里程碑 2 已 4 条）、
> `notifications.json`（地基 4 条）、里程碑 4 的卡片/EmptyState、toast。

---

## 0. 路由与装配
- `/news`（`app/news/page.tsx`）：资讯列表。
- `/news/[id]`（`app/news/[id]/page.tsx`）：文章详情，Server Component + `generateStaticParams` + `notFound()`。
- 组件放 `components/news/`。`lib/news.ts`：getArticle/filterNews/byCategory/getRelated/getHot。

---

## 1. 资讯列表 `/news`

### 1.1 顶部
- 标题 + 副标题（`news.title` 默认「公告与资讯」/「平台动态、政策法规与行业洞察」）。
- **分类 Tab `<NewsTabs>`**：`全部 / 平台公告 / 政策法规 / 行业资讯 / 活动`（对应 cat：公告/政策/资讯/活动 + 全部）。选中态品红下划线。

### 1.2 主体（两栏：左列表 / 右侧栏）
- **左·文章列表 `<NewsList>`**：
  - 每条 `<NewsRow>`：分类标签 chip（公告=品红 / 政策=金 / 资讯=中性 / 活动=品红浅）+ 标题（可点）+ 摘要（line-clamp 2）+ 日期 + 置顶条加金色「置顶」徽标。
  - 置顶（`top:true`）排最前，其余按日期降序。
  - 点击 → `/news/[id]`。空态 `<EmptyState>`。
- **右·侧栏 `<NewsAside>`**（移动端移到列表下方）：
  - 「热门/最新」列表（取最新或标记热门的 5 条，仅标题+日期，点击进详情）。
  - 「近期展会」小卡 2 条（复用 events 数据，引流到 /events）——把 news 与 events 串起来。

---

## 2. 文章详情 `/news/[id]`
**布局**：单列正文（居中，阅读友好宽度）+ 底部相关推荐。
- 顶部：分类标签 + 标题（大）+ 日期 +（可选）来源/作者占位 + 分享按钮（state+toast）。
- **正文**：富文本（mock 用结构化段落渲染：小标题/段落/要点列表/引用）。`news.json` 给 `body` 字段（数组或 markdown 字符串，CC 选其一并安全渲染；若用 HTML 字符串需可信来源，这里是本地 mock，可用结构化 JSON 段落更稳）。
- **底部**：相关文章（同分类 3 条 NewsRow）+「返回资讯」。
- 无效 id → `notFound()`。

---

## 3. 通知中心打通（升级地基的 Header 铃铛）🔑
地基已有铃铛 + 角标 + 下拉面板（读 `notifications.json`）。本步把它升级为"能用"的通知中心：
- **数据结构**：给 `notifications.json` 每条加 `link` 字段（指向 `/news/[id]` 或 `/events/[id]` 或栏目页），`cat ∈ 公告/政策/交易/展会/审核/活动`。
- **下拉面板 `<NotificationPanel>`**：
  - 按时间倒序列出；每条 图标(按 cat)+标题+时间+未读圆点；点击 → 跳 `link` 并把该条标记已读（角标数减少）。
  - 顶部「全部已读」操作；底部「查看全部 →」→ `/news`（公告类汇总）。
  - 未读状态用前端 store 管理（`readIds` 持久化到 localStorage，演示足够）。
- **联动**：
  - 「展会」类通知 → 跳 `/events` 或具体 `/events/[id]`（承接里程碑 6）。
  - 「公告/政策/活动」类 → 跳对应 `/news/[id]`。
  - 标记已读后角标实时更新；刷新保持（持久化）。
- **不新建后端**：纯前端 mock + localStorage。

---

## 4. mock 数据扩充
### 4.1 `data/news.json`（扩到 ~10 条，含 4 分类、置顶、正文）
里程碑 2 有 a1~a4。本步扩充并给每条补 `body`（结构化段落）+ 可选 `hot:true`。新增示例：
```json
 {"id":"a5","cat":"政策","title":"哈萨克斯坦更新进口商品认证目录","summary":"新增机电、建材类强制认证要求…","date":"2026-05-05","hot":true},
 {"id":"a6","cat":"资讯","title":"2026 一季度中俄跨境贸易额同比增长报告","summary":"机电与新能源品类领涨…","date":"2026-04-28"},
 {"id":"a7","cat":"活动","title":"「丝路云选」线上选品周即将开启","summary":"百家工厂直播验厂，限时撮合…","date":"2026-04-20","top":true},
 {"id":"a8","cat":"公告","title":"平台 V2.0 智能匹配引擎升级公告","summary":"匹配准确率与多语言解析能力提升…","date":"2026-04-15"},
 {"id":"a9","cat":"资讯","title":"中亚五国基建热潮带动建材需求","summary":"区域采购需求结构性变化解读…","date":"2026-04-10"},
 {"id":"a10","cat":"政策","title":"跨境电子合同与电子签认可范围扩大","summary":"多国互认进展与合规建议…","date":"2026-04-02"}
```
> 给 a1~a4 也补 body/hot 字段。正文 body 用结构化 JSON（如 `[{type:'h2',text}, {type:'p',text}, {type:'ul',items:[]}]`）便于安全渲染。封面留空走渐变兜底。

### 4.2 `data/notifications.json`（在地基 4 条基础上补 link/cat，可加到 ~6 条）
```json
[
 {"id":"n1","cat":"公告","title":"平台 V2.0 智能匹配引擎升级公告","time":"2026-05-20","unread":true,"link":"/news/a8"},
 {"id":"n2","cat":"展会","title":"哈萨克斯坦专场招商会报名开启","time":"2026-05-18","unread":true,"link":"/events/e1"},
 {"id":"n3","cat":"交易","title":"你有 1 条新询盘待回复","time":"2026-05-17","unread":false,"link":"/workspace"},
 {"id":"n4","cat":"审核","title":"企业资质审核已通过","time":"2026-05-15","unread":false,"link":"/workspace"},
 {"id":"n5","cat":"活动","title":"「丝路云选」线上选品周即将开启","time":"2026-05-12","unread":true,"link":"/news/a7"},
 {"id":"n6","cat":"政策","title":"哈萨克斯坦更新进口商品认证目录","time":"2026-05-08","unread":false,"link":"/news/a5"}
]
```
> 给类型补 `link` 字段；`/workspace` 是后续里程碑，先可跳（落地为 stub 也行）。

---

## 5. 双端差异（role，轻）
- 通知与资讯对买卖双方基本一致；可在分类/文案上轻微区分（如卖家多见"入驻/审核/展位"，买家多见"询盘/采购政策"）——本步**可不强做**，保持统一即可，重点是打通跳转与已读。

---

## 6. i18n（zh/ru/en 三语）
`news.title/subtitle`、`news.tab.all/announcement/policy/news/activity`、
`news.row.top/readMore`、`news.aside.hot/upcomingEvents`、
`article.share/related/back/source`、
`notif.title/markAllRead/viewAll/empty`、`notif.cat.*`。俄文测西里尔不溢出。

---

## 7. 性能 / 一致性
- 详情页静态预渲染（generateStaticParams 覆盖全部 news id）。
- 通知已读状态 store + persist，刷新保持；角标数=未读数实时。
- 分类过滤、列表排序纯前端。

---

## 8. 验收标准
- [ ] `/news` 从 stub 变真实页：分类 Tab 切换正确；置顶在前、其余按日期降序；右侧栏热门 + 近期展会引流；空态友好。
- [ ] `/news/[id]`：分类+标题+日期+分享、富文本正文（结构化段落安全渲染）、相关文章；无效 id 404。
- [ ] Header 通知中心升级：下拉按时间倒序、未读圆点、点击跳对应 link 并标记已读、角标实时减少、「全部已读」、「查看全部」→/news。
- [ ] 联动：展会类通知→/events(或 e_id)、公告/政策/活动类→/news/[id]；已读状态持久化、刷新保持。
- [ ] news 扩到 ~10 条含 4 分类/置顶/正文；notifications 补 link/cat；类型对齐 lib/types.ts；无图片 404。
- [ ] 三语正确、俄文不溢出；分类标签/置顶徽标用品红，金色仅点缀。
- [ ] tsc / build / SSR 通过；无运行时报错。

> 安全红线：分享/已读纯前端演示；不接真实后端；正文为本地可信 mock，避免注入不可信 HTML。