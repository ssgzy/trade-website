# 地球可视化重做 · 方案 B 点阵科技地球 · 组件级 spec（里程碑 10 · 视觉重做）

> 针对用户对当前地球的三个不满，**不换库（仍用 globe.gl / three-globe）**，重做 `GlobeCanvas`（首页 `variant="hero"` + 大屏 `variant="dashboard"` 共用）。
> 配色仍严格品红 + 金 + 深色底（参照用户喜欢的蓝色数据大屏的"质感与信息密度"，不用蓝）。
> 复用并升级现有 GlobeCanvas/HeroGlobeFallback；保留 next/dynamic(ssr:false)、错误边界降级、reduced-motion、移动端降级。

---

## 0. 要解决的三个问题（验收时逐个对）
1. **hover 不能停转、不显数据** → 加 hover 交互：悬浮节点时**停止自转**、放大该节点、弹 tooltip 显数据；移开恢复自转。
2. **细线没立体感** → 贸易弧线重做为**有粗细 + 辉光 + 流动光点**的立体弧，而非 1px 细线。
3. **大陆轮廓不清晰** → 点阵大陆**密度调高 + 描亮边/提亮**，让地球轮廓与大陆形状一眼可辨。

---

## 1. 大陆：清晰点阵（解决问题 3）
- 继续用点阵大陆（保持品牌科技风、避免之前 h3 崩溃路线），但**提升清晰度**：
  - 点密度调高（globe.gl hexPolygon 用更高 `hexPolygonResolution`，或点云网格更密）；点更小更亮、间距更均匀，形成清晰的"大陆剪影"。
  - 大陆点用**品红→金低饱和渐变**（按纬度或按到中心距离），陆地比海洋明显亮一档，轮廓清楚。
  - 海洋极深（近黑带品红调），可叠一层极淡经纬网格（graticule）增强"地球感"与立体感。
  - 球体边缘加**品红大气辉光**（atmosphere），让球有体积感、轮廓更立挺。
- 若点阵密度高影响性能：dashboard 变体可高密度，hero 变体中密度，移动端降一档。

## 2. 节点：立体光柱 + 脉冲光环（解决问题 1 的"显数据"+ 立体感）
参照蓝色大屏那种"从地表升起的光柱"：
- 每个国家节点 = **垂直光柱**（globe.gl `pointsData` + `pointAltitude` 按 `merchants` 拉高 + `pointRadius` 给一定面积）+ **底部脉冲光环**（`ringsData`：`ringColor` 渐隐、`ringMaxRadius` + `ringPropagationSpeed` 做呼吸扩散）。
- 颜色：常规节点品红、重点/中国金色；光柱顶端更亮。
- **有面积**是关键——光柱/光环给足可悬浮的命中区，解决之前"细到 hover 不中"。
- 重点国家（merchants 高的前几名 + 中国）才给脉冲环，避免全屏脉冲杂乱。

## 3. 贸易弧线：立体流动弧（解决问题 2）
- 弧线重做：**加粗**（`arcStroke` 给可见宽度）+ **辉光感**（高亮色 + 适当透明度叠加）+ **流动动画**（`arcDashLength` / `arcDashGap` / `arcDashAnimateTime` 做流动光点/光带，像数据在传输）。
- 主弧品红、次弧金，交替；CN→各需求国。
- 弧线高度（`arcAltitude`）适中，形成立体抛物线而非贴地直线。

## 4. hover / 交互（解决问题 1 的"停转"）
- 开启 `enablePointerInteraction`（globe.gl 默认开，确认开着）。
- **onHover(node)**：
  - 有节点：`controls().autoRotate = false`（停转）；该节点光柱/光环放大、加亮；显 tooltip。
  - 无节点（移开）：恢复 `autoRotate = true`。
- **tooltip**：用 globe.gl 的 `pointLabel`（或自定义 HTML tooltip）显示：`旗帜 + 国名(随 locale) + 商户数 + (dashboard 变体加)月交易额`。tooltip 跟随光标、不被边缘裁切、深色卡 + 品红/金描边。
- **onClick(node)**：保留现有逻辑（hero：写 countryFilter；dashboard：高亮 + 联动数据卡）。
- `hoverPrecision`：调高 Line/Points 的 hover 命中精度，确保光柱好点中。
- 桌面 hover；移动端用 tap 触发 tooltip（无 hover）。

## 5. 两个变体参数（hero vs dashboard）
| | hero（首页） | dashboard（大屏） |
|---|---|---|
| 大陆点密度 | 中高 | 高 |
| 自转 | 慢速自转，hover 停 | 略快自转，hover 停 |
| 光柱 | 适中高度 | 更高更亮、更多脉冲环 |
| tooltip | 旗帜+国名+商户数 | 加月交易额(mock) |
| 尺寸 | 右侧约 55% 区 | 中央大居中 |
- 两变体**共用一个 GlobeCanvas**，靠 props 区分，避免两套代码。
- **首页地球与大屏地球风格统一**（这也呼应之前 P2 的"两地球再统一"项，本次一并做掉）。

## 6. Fallback（HeroGlobeFallback 同步升级）
- 静态降级图也要体现新风格：清晰点阵球 + 几个静态光柱 + 静态弧 + 品红大气辉光，别再是稀疏黑球。SSR/移动端/错误边界降级时用。

## 7. 性能 / 降级
- 点阵高密度 + 光柱 + 脉冲 + 流动弧会增加开销：
  - 用 `pointsMerge`/合批减少 draw call；脉冲环只给重点国家。
  - 移动端降密度、减脉冲、或直接静态 fallback。
  - `prefers-reduced-motion`：停自转、停弧流动、停脉冲、tooltip 仍可用（静态查看）。
- 保留 dynamic(ssr:false) + 错误边界（崩溃→静态 fallback，不白屏）。
- three/globe 仍单一共享 chunk，hero 与 dashboard 不重复打包。

## 8. i18n
- tooltip 文案走 i18n（国名已在 countries 的 nameZh/Ru/En；标签如"商户数""月交易额"补 key：`globe.tooltip.merchants/gmv`）。俄文不溢出。

## 9. 验收标准
- [ ] **问题1**：桌面 hover 任一国家节点 → 地球停转 + 节点放大高亮 + tooltip 显(旗帜/国名/商户数[/大屏加交易额])；移开恢复自转；移动端 tap 出 tooltip。
- [ ] **问题2**：贸易弧线明显加粗、有辉光、有流动光点/光带，立体抛物线，主品红次金。
- [ ] **问题3**：点阵大陆密度足够、陆地比海洋亮、大气辉光在，**一眼能看出是地球且分得清大陆轮廓**。
- [ ] 节点为立体光柱 + 重点国家底部脉冲光环（像蓝色大屏），中国金色高亮。
- [ ] hero 与 dashboard 共用 GlobeCanvas、风格统一；两变体参数差异生效。
- [ ] Fallback 升级为新风格点阵球（非黑球）；SSR/移动/错误降级正常。
- [ ] reduced-motion 停转/停流动/停脉冲且 tooltip 可用；移动端降级不卡。
- [ ] three/globe 不重复打包；hover 命中流畅不抖动；tooltip 不被裁切。
- [ ] 配色全程品红/金/深色，无蓝；tsc/build/SSR 通过、无运行时报错。

> 安全红线不变：纯展示、本地数据、无网络请求。