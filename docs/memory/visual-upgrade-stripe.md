---
name: visual-upgrade-stripe
description: 国际化视觉升级（Stripe 方向）专项的分批进度与架构约定
metadata: 
  node_type: memory
  type: project
  originSessionId: 0cb1cc74-fab9-42b5-b662-412c2b74cafa
---

视觉升级专项（Stripe/Linear 国际金融科技感，只改视觉表现层，不动功能/路由/双端/三语/闭环/地球图表逻辑）。权威 spec：`跨境B2B数贸平台_视觉升级_stripe风_visual.md`。

**主题架构翻转（已完成，全批次依赖此约定）**：`app/globals.css` 中 `:root`=亮色 token（默认），`.dark`=深色覆盖（手动切换时 `<html>` 加 `.dark`），`.force-dark`=锁深（discover/dashboard 永不翻亮）。store 默认 `theme:"light"`；防闪脚本(app/layout.tsx)与 AppProviders effect 都改为「theme==='dark' 时加 .dark」。tailwind `boxShadow.glow` 已从品红霓虹重定义为 Stripe 软阴影（去霓虹一招全站生效）。新增 token：`--bg-subtle`、`--aurora-1/2/warm`；工具类 `.aurora-soft`/`.aurora-warm`/`.text-gradient-brand`/`.card-elev`。

**批次进度**：
- 批次1（✅ 完成）：token体系 + Header/Footer + 首页 9 区块。Hero 亮极光底 + 品牌渐变大标题 + 地球放进 force-dark 圆角深色展示块；LiveStats/ClosingCTA 由 force-dark 翻亮；新增 i18n key `home.hero.badge`（zh/ru/en，共 588 keys）。tsc/build/SSR 全过。**等用户目视确认基调后再推后续批次。**
- 批次2（待办）：关于/资讯/展会
- 批次3（待办）：市场/匹配/交易/工作台
- 批次4（待办）：深色页(discover/dashboard)统一圆角间距字体收口

约束：品牌色仅品红+金（无蓝绿，红仅 LIVE 徽标）；渐变≤0.12 透明度；纯演示不接后端。
