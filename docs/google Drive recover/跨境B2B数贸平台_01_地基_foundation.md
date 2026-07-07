# 地基 Foundation · 组件级搭建 spec（里程碑 1/10）

> 配合 `CLAUDE.md`（全局规范）与 `跨境B2B数贸平台_PRD_v2.md`（逐板块）使用。
> 本步只做**地基**：脚手架 + 设计系统/Tokens + 全局 Header/Footer + 全部路由骨架 + i18n 框架 + mock 数据层。
> **不做**任何页面的业务内容（那些按 PRD §5.x 后续逐个做）。每个页面先用统一的占位组件渲染。

---

## 1. 脚手架与目录结构

技术栈：Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui + lucide-react + zustand + next-intl + framer-motion。

```
app/
  layout.tsx              # 根布局：字体、ThemeProvider、Providers、Header、Footer
  globals.css             # CSS 变量（深色默认 + 浅色）+ 基础样式
  page.tsx                # 首页（占位）
  discover/page.tsx       # 锁深色
  market/page.tsx
  market/[id]/page.tsx
  supplier/[id]/page.tsx
  match/page.tsx
  trade/page.tsx
  events/page.tsx
  events/[id]/page.tsx
  dashboard/page.tsx      # 锁深色
  news/page.tsx
  news/[id]/page.tsx
  about/page.tsx
  join/page.tsx
  auth/page.tsx
  workspace/page.tsx
components/
  layout/Header.tsx  Footer.tsx  MobileDrawer.tsx
  layout/RoleToggle.tsx  LanguageSwitch.tsx  CountrySelector.tsx  NotificationBell.tsx
  common/PageStub.tsx  CountryChip.tsx  Logo.tsx  Container.tsx
  ui/                    # shadcn 生成的基础件（button/dropdown/sheet/badge/...）
  providers/AppProviders.tsx
lib/
  store.ts               # zustand：role / locale / theme / countryFilter
  countries.ts           # 读取与分组工具
  types.ts               # 所有数据类型
data/
  countries.json  videos.json  products.json  suppliers.json
  events.json  news.json  notifications.json  stats.json
i18n/
  zh.json  ru.json  en.json
public/
  logo/   placeholders/
```

---

## 2. 设计 Tokens → 落地

### 2.1 `globals.css`（深色默认 + 浅色覆盖）
```css
:root {                       /* 深色为默认 */
  --bg-base:#0A0A0B; --bg-surface:#161618; --bg-elevated:#1F1F23;
  --text-primary:#FFFFFF; --text-secondary:#A1A1AA; --text-tertiary:#6B6B72;
  --border:rgba(255,255,255,0.10);
  --brand-magenta:#A01C6E; --brand-magenta-bright:#D12E92; --brand-magenta-deep:#7A1454;
  --brand-gold:#C9A227; --brand-gold-bright:#E8C766; --brand-gold-deep:#9C7D1E;
  --cta:var(--brand-magenta); --accent:var(--brand-gold); --link:var(--brand-magenta-bright);
  --glow-magenta:#FF3DA6; --glow-gold:#FFC845;
  --map-land:#1C1622; --map-route:rgba(255,61,166,0.55); --map-route-alt:rgba(255,200,69,0.45);
}
.light {                      /* 浅色主题覆盖（官网/关于/资讯用） */
  --bg-base:#FFFFFF; --bg-surface:#F6F4F1; --bg-elevated:#FFFFFF;
  --text-primary:#16161A; --text-secondary:#55555C; --text-tertiary:#8A8A90;
  --border:rgba(0,0,0,0.10);
  --brand-magenta:#8E1860; --brand-magenta-bright:#A01C6E;  /* 浅底下调暗一档保证对比 */
  --brand-gold:#9C7D1E;
}
.force-dark { color-scheme: dark; }   /* 加在 /discover、/dashboard 外层，锁深色 */
```

### 2.2 `tailwind.config.ts`（映射 token，确保深浅自动切换）
```ts
theme: { extend: {
  colors: {
    base:'var(--bg-base)', surface:'var(--bg-surface)', elevated:'var(--bg-elevated)',
    border:'var(--border)',
    fg:{ DEFAULT:'var(--text-primary)', muted:'var(--text-secondary)', faint:'var(--text-tertiary)' },
    magenta:{ DEFAULT:'var(--brand-magenta)', bright:'var(--brand-magenta-bright)', deep:'var(--brand-magenta-deep)' },
    gold:{ DEFAULT:'var(--brand-gold)', bright:'var(--brand-gold-bright)', deep:'var(--brand-gold-deep)' },
    cta:'var(--cta)', accent:'var(--accent)', link:'var(--link)',
  },
  borderRadius:{ md:'12px', lg:'16px', pill:'999px' },
  fontFamily:{ sans:['var(--font-latin)','var(--font-cjk)','sans-serif'] },
}}
```

### 2.3 字体（`next/font`）
- 拉丁/西里尔：Inter 或 Manrope（变量 `--font-latin`）。
- 中文：Noto Sans SC / 思源黑体（变量 `--font-cjk`）。
- 标题 600/700，正文 400。**俄文测西里尔不溢出**。

### 2.4 用法约束（写进组件时遵守）
- 主 CTA / 下单 / 发询盘 / 关注 → `bg-cta`（品红）胶囊。
- 金色 `accent` 只用于：认证标 ✅、细分隔线、关键数字、徽章——**不大面积铺**。
- 卡片 = `bg-surface` + `border-border` + hover 微浮起/微光。

---

## 3. 全局状态 `lib/store.ts`（zustand + localStorage 持久化）
```ts
type Role = 'demand' | 'supply';            // 默认 'demand'（买家）
type Locale = 'zh' | 'ru' | 'en';           // 默认 'zh'
type Theme = 'dark' | 'light';              // 默认 'dark'
interface AppState {
  role: Role; locale: Locale; theme: Theme;
  countryFilter: string | 'all';            // ISO2 或 'all'，默认 'all'
  setRole; setLocale; setTheme; setCountryFilter;
}
```
- 用 `persist` 中间件存 localStorage，刷新保持。
- `theme` 切换 = 给 `<html>` 加/去 `light` class。
- `/discover`、`/dashboard` 页面外层永远加 `force-dark` 且视觉锁深色（不受全局 theme 影响）。

---

## 4. Header（`components/layout/Header.tsx`）

布局：`sticky top-0 z-50`，宽度满屏，桌面高 64px / 移动 56px。底色 `bg-base/80` + 滚动后 `backdrop-blur` + 底部 `border-border`。

三段式：

**左 · 品牌区**
- `<Logo>`：徽章 mark（深色底用反白/金版，文件 `public/logo/`，先用现有徽章 PNG 占位）+ 文字「香港欧亚国际总商会 · 数贸平台」。窄屏只显 mark + 短名「欧亚数贸」。点击回 `/`。

**中 · 主导航（桌面显示，移动收进抽屉）**
导航项（i18n key 见 §8）：
`发现` /discover · `供应市场` /market · `智能匹配` /match · `展会会议` /events · `数据大屏` /dashboard · `资讯` /news · `关于` /about
- 当前路由高亮（品红下划线或文字变 `text-fg`）。
- 注：`数据大屏` 入口位置待定（主导航 or 单独「数据中心」），先放主导航。

**右 · 控件区**（顺序固定）
1. `<CountrySelector>`：旗帜 + 当前地区名的下拉触发器。下拉内容：搜索框 + 按区域分组列表（核心枢纽/中亚/东欧中欧/高加索/西亚中东/东南亚/其他），每项 `旗帜 + 国名(随 locale)`，顶部「全部地区」。选中写入 `countryFilter`。
2. `<LanguageSwitch>`：下拉 `中文 / Русский / English`，写入 `locale`。
3. `<NotificationBell>`：铃铛 + 未读数角标（品红圆点）。点击下拉面板：按分类列出（公告/交易/展会/审核），每条 标题+时间+未读点；底部「查看全部」→ /news。数据取 `data/notifications.json`。
4. `<RoleToggle>`：分段控件 `我是买家 / 我是卖家`，写入 `role`，切换后全站随角色变（PRD §6）。
5. 登录区：未登录显示 `登录/注册` 胶囊按钮 → /auth；已登录（mock 可切）显示头像下拉（工作台/设置/退出）。

**移动端**：右侧汉堡 → `<MobileDrawer>`（shadcn Sheet），内含主导航 + 角色切换 + 语言 + 国家 + 通知入口。

---

## 5. Footer（`components/layout/Footer.tsx`）
深色，多列：
- **列1 商会**：LOGO + 一句话简介（占位）+ 社媒图标（占位）。
- **列2 平台**：发现 / 供应市场 / 智能匹配 / 交易交付 / 工作台。
- **列3 资源**：展会会议 / 资讯公告 / 帮助中心（占位）。
- **列4 关于 & 联系**：关于我们 / 联系我们（地址占位、邮箱占位）/ 加入我们。
- **底栏**：`© 2026 香港欧亚国际总商会 HK Euro-Asia International Association` + 隐私/条款（占位）+ 语言切换 + `【占位】备案`。

---

## 6. 路由骨架（全部页面先占位）
- 除首页外，所有路由先渲染 `<PageStub title={页面名} />`：居中显示 页面标题 + 「板块建设中」+ 返回首页链接，套用全局 Header/Footer。
- `<PageStub>` 接收 `title`、可选 `note`。
- `/discover`、`/dashboard` 的 stub 外层加 `force-dark`。
- 目的：地基完成时，**导航全站可点、路由全通**，后续逐页替换 stub 即可。

---

## 7. i18n 框架（next-intl）+ 全局 chrome 文案（起步三语）

`i18n/{zh,ru,en}.json` 起步键（先覆盖全局壳层，页面文案后续补）：

| key | zh | ru | en |
|---|---|---|---|
| nav.discover | 发现 | Видео | Discover |
| nav.market | 供应市场 | Маркет | Market |
| nav.match | 智能匹配 | Подбор | Match |
| nav.events | 展会会议 | События | Events |
| nav.dashboard | 数据大屏 | Дашборд | Dashboard |
| nav.news | 资讯 | Новости | News |
| nav.about | 关于 | О нас | About |
| role.demand | 我是买家 | Я покупатель | I'm a buyer |
| role.supply | 我是卖家 | Я продавец | I'm a seller |
| common.login | 登录/注册 | Войти | Sign in |
| common.allRegions | 全部地区 | Все регионы | All regions |
| common.viewAll | 查看全部 | Показать все | View all |
| common.building | 板块建设中 | В разработке | Coming soon |

---

## 8. Mock 数据

### 8.1 `data/countries.json`（地基就要全量，供选择器/地图/筛选用）
字段：`code(ISO2) nameZh nameRu nameEn flag region role lat lng merchants`
region ∈ core / centralAsia / europe / caucasus / westAsia / seAsia / other / eastAsia
role ∈ demand / supply / both（中国=supply，其余多为 demand）

```json
[
 {"code":"CN","nameZh":"中国","nameRu":"Китай","nameEn":"China","flag":"🇨🇳","region":"eastAsia","role":"supply","lat":39.9,"lng":116.4,"merchants":4200},
 {"code":"RU","nameZh":"俄罗斯","nameRu":"Россия","nameEn":"Russia","flag":"🇷🇺","region":"core","role":"both","lat":55.75,"lng":37.62,"merchants":1500},
 {"code":"KZ","nameZh":"哈萨克斯坦","nameRu":"Казахстан","nameEn":"Kazakhstan","flag":"🇰🇿","region":"centralAsia","role":"demand","lat":51.16,"lng":71.47,"merchants":620},
 {"code":"KG","nameZh":"吉尔吉斯斯坦","nameRu":"Кыргызстан","nameEn":"Kyrgyzstan","flag":"🇰🇬","region":"centralAsia","role":"demand","lat":42.87,"lng":74.59,"merchants":180},
 {"code":"UZ","nameZh":"乌兹别克斯坦","nameRu":"Узбекистан","nameEn":"Uzbekistan","flag":"🇺🇿","region":"centralAsia","role":"demand","lat":41.31,"lng":69.24,"merchants":340},
 {"code":"TJ","nameZh":"塔吉克斯坦","nameRu":"Таджикистан","nameEn":"Tajikistan","flag":"🇹🇯","region":"centralAsia","role":"demand","lat":38.56,"lng":68.78,"merchants":90},
 {"code":"TM","nameZh":"土库曼斯坦","nameRu":"Туркменистан","nameEn":"Turkmenistan","flag":"🇹🇲","region":"centralAsia","role":"demand","lat":37.95,"lng":58.38,"merchants":60},
 {"code":"BY","nameZh":"白俄罗斯","nameRu":"Беларусь","nameEn":"Belarus","flag":"🇧🇾","region":"centralAsia","role":"demand","lat":53.90,"lng":27.57,"merchants":210},
 {"code":"PL","nameZh":"波兰","nameRu":"Польша","nameEn":"Poland","flag":"🇵🇱","region":"europe","role":"demand","lat":52.23,"lng":21.01,"merchants":230},
 {"code":"CZ","nameZh":"捷克","nameRu":"Чехия","nameEn":"Czechia","flag":"🇨🇿","region":"europe","role":"demand","lat":50.08,"lng":14.44,"merchants":140},
 {"code":"HU","nameZh":"匈牙利","nameRu":"Венгрия","nameEn":"Hungary","flag":"🇭🇺","region":"europe","role":"demand","lat":47.50,"lng":19.04,"merchants":120},
 {"code":"RS","nameZh":"塞尔维亚","nameRu":"Сербия","nameEn":"Serbia","flag":"🇷🇸","region":"europe","role":"demand","lat":44.79,"lng":20.45,"merchants":80},
 {"code":"RO","nameZh":"罗马尼亚","nameRu":"Румыния","nameEn":"Romania","flag":"🇷🇴","region":"europe","role":"demand","lat":44.43,"lng":26.10,"merchants":110},
 {"code":"UA","nameZh":"乌克兰","nameRu":"Украина","nameEn":"Ukraine","flag":"🇺🇦","region":"europe","role":"demand","lat":50.45,"lng":30.52,"merchants":160},
 {"code":"AZ","nameZh":"阿塞拜疆","nameRu":"Азербайджан","nameEn":"Azerbaijan","flag":"🇦🇿","region":"caucasus","role":"demand","lat":40.41,"lng":49.87,"merchants":130},
 {"code":"GE","nameZh":"格鲁吉亚","nameRu":"Грузия","nameEn":"Georgia","flag":"🇬🇪","region":"caucasus","role":"demand","lat":41.72,"lng":44.78,"merchants":70},
 {"code":"AM","nameZh":"亚美尼亚","nameRu":"Армения","nameEn":"Armenia","flag":"🇦🇲","region":"caucasus","role":"demand","lat":40.18,"lng":44.51,"merchants":50},
 {"code":"AE","nameZh":"阿联酋","nameRu":"ОАЭ","nameEn":"UAE","flag":"🇦🇪","region":"westAsia","role":"both","lat":25.20,"lng":55.27,"merchants":390},
 {"code":"SA","nameZh":"沙特阿拉伯","nameRu":"Саудовская Аравия","nameEn":"Saudi Arabia","flag":"🇸🇦","region":"westAsia","role":"demand","lat":24.71,"lng":46.68,"merchants":260},
 {"code":"TR","nameZh":"土耳其","nameRu":"Турция","nameEn":"Türkiye","flag":"🇹🇷","region":"westAsia","role":"both","lat":41.01,"lng":28.98,"merchants":480},
 {"code":"IR","nameZh":"伊朗","nameRu":"Иран","nameEn":"Iran","flag":"🇮🇷","region":"westAsia","role":"demand","lat":35.69,"lng":51.39,"merchants":140},
 {"code":"VN","nameZh":"越南","nameRu":"Вьетнам","nameEn":"Vietnam","flag":"🇻🇳","region":"seAsia","role":"both","lat":21.03,"lng":105.85,"merchants":560},
 {"code":"TH","nameZh":"泰国","nameRu":"Таиланд","nameEn":"Thailand","flag":"🇹🇭","region":"seAsia","role":"demand","lat":13.76,"lng":100.50,"merchants":300},
 {"code":"ID","nameZh":"印度尼西亚","nameRu":"Индонезия","nameEn":"Indonesia","flag":"🇮🇩","region":"seAsia","role":"demand","lat":-6.21,"lng":106.85,"merchants":410},
 {"code":"MY","nameZh":"马来西亚","nameRu":"Малайзия","nameEn":"Malaysia","flag":"🇲🇾","region":"seAsia","role":"demand","lat":3.14,"lng":101.69,"merchants":240},
 {"code":"SG","nameZh":"新加坡","nameRu":"Сингапур","nameEn":"Singapore","flag":"🇸🇬","region":"seAsia","role":"both","lat":1.35,"lng":103.82,"merchants":320},
 {"code":"BR","nameZh":"巴西","nameRu":"Бразилия","nameEn":"Brazil","flag":"🇧🇷","region":"other","role":"demand","lat":-23.55,"lng":-46.63,"merchants":180},
 {"code":"EG","nameZh":"埃及","nameRu":"Египет","nameEn":"Egypt","flag":"🇪🇬","region":"other","role":"demand","lat":30.04,"lng":31.24,"merchants":150},
 {"code":"NG","nameZh":"尼日利亚","nameRu":"Нигерия","nameEn":"Nigeria","flag":"🇳🇬","region":"other","role":"demand","lat":6.52,"lng":3.38,"merchants":90},
 {"code":"KE","nameZh":"肯尼亚","nameRu":"Кения","nameEn":"Kenya","flag":"🇰🇪","region":"other","role":"demand","lat":-1.29,"lng":36.82,"merchants":70}
]
```
（数字为演示用 mock，可后续替换。）

### 8.2 `data/notifications.json`（铃铛用，给 4 条）
```json
[
 {"id":"n1","cat":"公告","title":"关于平台 2026 年跨境结算新规的说明","time":"2026-05-20","unread":true},
 {"id":"n2","cat":"展会","title":"哈萨克斯坦专场招商会报名开启","time":"2026-05-18","unread":true},
 {"id":"n3","cat":"交易","title":"你有 1 条新询盘待回复","time":"2026-05-17","unread":false},
 {"id":"n4","cat":"审核","title":"企业资质审核已通过","time":"2026-05-15","unread":false}
]
```

### 8.3 其余数据文件——地基阶段只建空数组 + 在 `lib/types.ts` 定义类型（内容按 PRD 各节后续填）
```ts
export interface Video { id:string; title:string; supplierId:string; country:string; industry:string; productId?:string; cover:string; src?:string; live?:boolean; }
export interface Product { id:string; title:string; priceRange:string; moq:string; supplierId:string; country:string; industry:string; hasVideo:boolean; cover:string; }
export interface Supplier { id:string; name:string; country:string; verified:boolean; industries:string[]; banner:string; }
export interface EventItem { id:string; title:string; city:string; country:string; start:string; end?:string; industry:string; status:'报名中'|'即将开始'|'已结束'; lat:number; lng:number; }
export interface NewsItem { id:string; cat:'公告'|'政策'|'资讯'|'活动'; title:string; summary:string; date:string; top?:boolean; body?:string; }
export interface Stats { countries:number; merchants:number; products:number; gmv:string; byCountry:Record<string,number>; byIndustry:Record<string,number>; }
```

### 8.4 `data/stats.json`（首页数据带/大屏先用，可由 countries 汇总）
```json
{ "countries":30, "merchants":12030, "products":124300, "gmv":"¥10.2亿",
  "byIndustry":{"机电":28,"建材":22,"轻工":18,"照明":12,"纺织":10,"其他":10} }
```

---

## 9. 验收标准（地基完成判定）
- [ ] 项目能启动；上面所有路由都能访问、Header/Footer 出现在每页。
- [ ] 角色切换 / 语言 / 国家筛选 / 主题，刷新后保持（localStorage）。
- [ ] 深色为默认；`/discover`、`/dashboard` 的占位页锁深色不受全局主题影响。
- [ ] Tokens 通过 Tailwind 生效；主 CTA 为品红、金色仅点缀。
- [ ] 移动端汉堡抽屉可用，导航/控件齐全。
- [ ] `countries.json`、`notifications.json` 正常加载；CountrySelector 按区域分组展示。
- [ ] 三语切换至少把全局壳层（导航/控件/Footer）文案切换正确，俄文不溢出。

> 安全红线：登录/注册/支付/SSO 仅做 UI，不代填敏感信息；不接真实支付通关。