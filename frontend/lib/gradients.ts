/**
 * 占位封面：按 seed 生成确定性 CSS 渐变。
 * 用低饱和材质色替代旧品红块，保证市场页更接近真实商品图的阅读节奏。
 */
const PALETTES: [string, string][] = [
  ["#e7ebe7", "#b8c6be"],
  ["#d8d0be", "#8e7442"],
  ["#c9d8d2", "#35655d"],
  ["#ece8df", "#9a8b70"],
  ["#dfe5e1", "#5d716b"],
  ["#cab98f", "#2d3835"],
];

function hash(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** 返回可直接用于 style.background 的渐变字符串。 */
export function coverGradient(seed: string): string {
  const [a, b] = PALETTES[hash(seed) % PALETTES.length];
  const angle = 120 + (hash(seed + "x") % 100);
  return `radial-gradient(circle at 28% 22%, rgba(255,255,255,0.46), transparent 34%), linear-gradient(${angle}deg, ${a} 0%, ${b} 100%)`;
}
