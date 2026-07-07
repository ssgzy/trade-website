import { countries } from "./countries";
import { stats } from "./data";
import type { Region } from "./types";

// ===== 数据大屏数据层：全部本地汇总 / 常量 mock，零网络请求 =====

export const REGION_KEYS: Region[] = [
  "core",
  "centralAsia",
  "europe",
  "caucasus",
  "westAsia",
  "seAsia",
  "other",
];

/** 覆盖国家数 / 商户总数。 */
export const coverageCountries = countries.length;
export const merchantTotal = countries.reduce((s, c) => s + c.merchants, 0);

/** 商户数 Top N 国家。 */
export function topCountries(n = 8) {
  return [...countries]
    .sort((a, b) => b.merchants - a.merchants)
    .slice(0, n)
    .map((c) => ({ code: c.code, merchants: c.merchants, flag: c.flag }));
}

/** 按 region 汇总商户数。 */
export function merchantsByRegion(): { region: Region; merchants: number }[] {
  return REGION_KEYS.map((region) => ({
    region,
    merchants: countries
      .filter((c) => c.region === region)
      .reduce((s, c) => s + c.merchants, 0),
  }));
}

/** 行业分布（stats.byIndustry）。 */
export function industryShare(): { name: string; value: number }[] {
  return Object.entries(stats.byIndustry).map(([name, value]) => ({
    name,
    value,
  }));
}

/** 近 12 个月交易额趋势（mock，上升，单位：亿元）。 */
export function monthlyTrend(): { months: number[]; values: number[] } {
  const months = Array.from({ length: 12 }, (_, i) => i + 1);
  // 0.62 → 1.86 亿，带轻微波动的上升
  const values = months.map((m) => {
    const base = 0.62 + (m - 1) * 0.108;
    const wobble = ((m * 37) % 11) / 100; // 确定性"噪声"
    return Math.round((base + wobble) * 100) / 100;
  });
  return { months, values };
}

/** 大区销售完成情况（雷达三系列，mock，0–100）。 */
export function regionRadar() {
  const indicators = [
    { key: "core", max: 100 },
    { key: "centralAsia", max: 100 },
    { key: "europe", max: 100 },
    { key: "westAsia", max: 100 },
    { key: "seAsia", max: 100 },
    { key: "other", max: 100 },
  ];
  return {
    indicators,
    gmv: [92, 78, 64, 71, 83, 48],
    completion: [85, 70, 58, 66, 76, 52],
    target: [100, 90, 80, 85, 95, 70],
  };
}

/** 实时撮合滚动条目（mock）。 */
export interface Deal {
  from: string;
  to: string;
  category: string;
  amount: string;
}
export const liveDeals: Deal[] = [
  { from: "宁波", to: "阿拉木图", category: "注塑机", amount: "¥38万" },
  { from: "深圳", to: "莫斯科", category: "LED 路灯", amount: "¥126万" },
  { from: "义乌", to: "塔什干", category: "日用百货", amount: "¥9.6万" },
  { from: "广州", to: "迪拜", category: "五金工具", amount: "¥54万" },
  { from: "江苏", to: "明斯克", category: "针织面料", amount: "¥72万" },
  { from: "佛山", to: "巴库", category: "建筑陶瓷", amount: "¥88万" },
  { from: "杭州", to: "伊斯坦布尔", category: "光伏组件", amount: "¥210万" },
  { from: "青岛", to: "胡志明", category: "塑料管材", amount: "¥31万" },
  { from: "天津", to: "第比利斯", category: "保温材料", amount: "¥46万" },
  { from: "厦门", to: "河内", category: "电动工具", amount: "¥67万" },
];

/** 各国 mock 月交易额（地球 tooltip 用）。 */
export function monthlyGmvByCountry(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const c of countries) {
    // 与商户数正相关的确定性 mock
    const wan = Math.round(c.merchants * 1.8 + (c.merchants % 7) * 30);
    out[c.code] = wan >= 10000 ? `¥${(wan / 10000).toFixed(2)}亿` : `¥${wan}万`;
  }
  return out;
}

// ===== KPI =====
export const KPI = {
  /** 今日实时撮合额起始（元），前端定时器跳动 */
  realtimeStart: 3_820_000,
  /** 本月累计交易额（元） */
  monthlyTotal: 186_000_000,
  /** 计划完成率 % */
  completion: 78,
  countries: coverageCountries,
};

// ===== 格式化 =====
/** 元 → ¥X.XX亿 / ¥X.X万 / 千分位。 */
export function formatCNY(yuan: number): string {
  if (yuan >= 1e8) return `¥${(yuan / 1e8).toFixed(2)}亿`;
  if (yuan >= 1e4) return `¥${(yuan / 1e4).toFixed(1)}万`;
  return `¥${yuan.toLocaleString()}`;
}
export function formatNum(n: number): string {
  return n.toLocaleString();
}
export function formatPercent(n: number): string {
  return `${n}%`;
}
