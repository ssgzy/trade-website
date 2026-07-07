"use client";

/**
 * 地球降级（静态，无 WebGL/无网络）：高密点阵球 + 静态光柱 + 流光弧 + 经纬网格。
 * 用于 SSR/加载前、移动端、错误边界降级。配色墨绿/金/深色，与 WebGL 版风格统一。
 */

// 节点（百分比定位）；col=是否画光柱
const NODES = [
  { top: "31%", left: "46%", gold: true, size: 8, col: 22 }, // 中国（金，最高光柱）
  { top: "40%", left: "62%", gold: false, size: 6, col: 14 },
  { top: "52%", left: "38%", gold: false, size: 5, col: 10 },
  { top: "37%", left: "33%", gold: false, size: 5, col: 12 },
  { top: "60%", left: "56%", gold: true, size: 5, col: 9 },
  { top: "46%", left: "70%", gold: false, size: 5, col: 10 },
  { top: "27%", left: "57%", gold: false, size: 4, col: 0 },
  { top: "64%", left: "44%", gold: false, size: 4, col: 0 },
];

// 从中国出发的静态弧（SVG 百分比坐标）
const ARCS = [
  { d: "M46 31 Q60 17 71 27", gold: false },
  { d: "M46 31 Q39 13 32 24", gold: true },
  { d: "M46 31 Q59 41 71 47", gold: false },
  { d: "M46 31 Q42 49 37 59", gold: true },
];

export function HeroGlobeFallback() {
  const sphereMask =
    "radial-gradient(circle at 38% 34%, #000 58%, transparent 73%)";
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="relative aspect-square w-[82%] max-w-[480px]">
        {/* 大气辉光 */}
        <div
          className="absolute inset-[-15%] rounded-full blur-2xl"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(85,199,181,0.36), transparent 64%)",
          }}
          aria-hidden
        />
        {/* 球体底色（海洋极深，带墨绿调） */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 36% 30%, #173f3a 0%, #10201d 46%, #080c0b 100%)",
            boxShadow:
              "inset -26px -32px 64px rgba(0,0,0,0.7), 0 0 64px rgba(85,199,181,0.22)",
          }}
          aria-hidden
        />
        {/* 经纬网格（极淡，增强地球感） */}
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 h-full w-full"
          fill="none"
          aria-hidden
          style={{
            maskImage: sphereMask,
            WebkitMaskImage: sphereMask,
          }}
        >
          {[18, 30, 42].map((ry, i) => (
            <ellipse
              key={i}
              cx="50"
              cy="50"
              rx="42"
              ry={ry}
              stroke="rgba(142,232,217,0.12)"
              strokeWidth="0.3"
            />
          ))}
          {[12, 26, 42].map((rx, i) => (
            <ellipse
              key={i}
              cx="50"
              cy="50"
              rx={rx}
              ry="42"
              stroke="rgba(142,232,217,0.10)"
              strokeWidth="0.3"
            />
          ))}
          <circle cx="50" cy="50" r="42" stroke="rgba(142,232,217,0.14)" strokeWidth="0.3" />
        </svg>
        {/* 高密点阵大陆 —— 墨绿层 */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(85,199,181,0.62) 0.9px, transparent 1.5px)",
            backgroundSize: "8px 8px",
            maskImage: sphereMask,
            WebkitMaskImage: sphereMask,
          }}
          aria-hidden
        />
        {/* 高密点阵大陆 —— 金层（错位混合） */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(216,171,68,0.42) 0.9px, transparent 1.5px)",
            backgroundSize: "8px 8px",
            backgroundPosition: "4px 5px",
            maskImage: sphereMask,
            WebkitMaskImage: sphereMask,
          }}
          aria-hidden
        />
        {/* 流光弧（辉光底 + 亮虚线芯） */}
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 h-full w-full"
          fill="none"
          aria-hidden
        >
          {ARCS.map((a, i) => (
            <path
              key={"g" + i}
              d={a.d}
              stroke={a.gold ? "#F0D586" : "#55C7B5"}
              strokeWidth={2.2}
              strokeLinecap="round"
              opacity={0.18}
            />
          ))}
          {ARCS.map((a, i) => (
            <path
              key={"c" + i}
              d={a.d}
              stroke={a.gold ? "#FFE8A8" : "#8EE8D9"}
              strokeWidth={0.7}
              strokeLinecap="round"
              strokeDasharray="2 2.5"
              opacity={0.95}
            />
          ))}
        </svg>
        {/* 静态光柱 */}
        {NODES.filter((n) => n.col > 0).map((n, i) => (
          <span
            key={"col" + i}
            className="absolute rounded-full"
            style={{
              top: n.top,
              left: n.left,
              width: 2,
              height: n.col,
              transform: "translate(-50%, -100%)",
              background: `linear-gradient(to top, ${n.gold ? "#FFE8A8" : "#8EE8D9"}, transparent)`,
              boxShadow: `0 0 8px ${n.gold ? "#F0D586" : "#55C7B5"}`,
            }}
            aria-hidden
          />
        ))}
        {/* 发光节点 */}
        {NODES.map((n, i) => (
          <span
            key={i}
            className="absolute rounded-full"
            style={{
              top: n.top,
              left: n.left,
              width: n.size,
              height: n.size,
              transform: "translate(-50%, -50%)",
              background: n.gold ? "#FFE8A8" : "#8EE8D9",
              boxShadow: `0 0 12px ${n.gold ? "#F0D586" : "#55C7B5"}`,
            }}
            aria-hidden
          />
        ))}
        {/* 边缘高光 */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 36% 30%, rgba(255,255,255,0.08), transparent 40%)",
          }}
          aria-hidden
        />
      </div>
    </div>
  );
}
