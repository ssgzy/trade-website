import { suppliers, getProductsBySupplier, getVideosBySupplier } from "./catalog";
import { countries } from "./countries";
import type { Supplier, Product, Country } from "./types";

// ===== 纯前端规则匹配（演示）。接口形状预留换真 LLM：matchQuery(text) → {parsed, results} =====

/** 行业同义词表（中/俄/英），值为规范行业名（与数据一致）。 */
const INDUSTRY_SYNONYMS: Record<string, string[]> = {
  机电: ["机电", "五金", "工具", "泵", "阀", "紧固件", "machinery", "hardware", "tool", "pump", "оборудование", "инструмент", "насос"],
  建材: ["建材", "防水", "瓷砖", "石膏", "保温", "卷材", "管材", "building", "construction", "tile", "waterproof", "insulation", "стройматериал", "плитк", "гидроизол"],
  轻工: ["轻工", "日用", "家居", "小商品", "收纳", "light industry", "household", "homeware", "товары", "быт"],
  照明: ["照明", "灯", "led", "路灯", "工矿灯", "lighting", "lamp", "light", "освещение", "свет", "фонар"],
  纺织: ["纺织", "面料", "针织", "布", "textile", "fabric", "knit", "ткан", "текстиль"],
  塑料制品: ["塑料", "注塑", "pvc", "管材", "容器", "plastic", "injection", "пластик"],
  物流: ["物流", "海外仓", "代发", "仓储", "logistics", "warehouse", "fulfil", "логистик", "склад"],
};

/** 国家短名/别名（补充 countries 的中俄英全名匹配）。 */
const COUNTRY_ALIASES: Record<string, string[]> = {
  KZ: ["哈萨克", "kazakh", "казах", "алматы", "阿拉木图"],
  RU: ["俄", "russia", "russian", "росси", "москва", "莫斯科"],
  AE: ["迪拜", "阿联酋", "dubai", "uae", "emirat", "оаэ"],
  UZ: ["乌兹别克", "uzbek", "узбек", "ташкент"],
  TR: ["土耳其", "turkey", "türkiye", "turk", "турци", "стамбул"],
  VN: ["越南", "vietnam", "viet", "вьетнам"],
  KG: ["吉尔吉斯", "kyrgyz", "кыргыз"],
  CN: ["中国", "china", "китай"],
};

const QTY_UNITS = "货柜|集装箱|个|件|套|吨|米|张|台|箱|пар|шт|контейнер|ton|tonne|set|pcs|pc|m|container|units?";
const KEYWORD_LIST = ["防水", "出口", "认证", "现货", "直播", "环保", "waterproof", "export", "certified", "stock", "оптом"];

export interface ParsedQuery {
  industry?: string;
  country?: Country;
  quantity?: string;
  keywords: string[];
  raw: string;
}

export interface MatchReason {
  key: "industry" | "country" | "verified" | "video" | "keyword" | "rating";
  vals?: Record<string, string | number>;
}

export interface MatchResult {
  supplier: Supplier;
  topProduct?: Product;
  hasVideo: boolean;
  score: number; // 0-100
  reasons: MatchReason[];
}

export interface MatchOutput {
  parsed: ParsedQuery;
  results: MatchResult[];
  fallback: boolean; // 未解析出行业/国家时为降级推荐
}

/** 解析自然语言（中/俄/英）。 */
export function parseQuery(text: string): ParsedQuery {
  const lower = text.toLowerCase();

  let industry: string | undefined;
  for (const [canon, syns] of Object.entries(INDUSTRY_SYNONYMS)) {
    if (syns.some((s) => lower.includes(s.toLowerCase()))) {
      industry = canon;
      break;
    }
  }

  let country: Country | undefined;
  for (const c of countries) {
    const names = [c.nameZh, c.nameEn.toLowerCase(), c.nameRu.toLowerCase()];
    const aliases = (COUNTRY_ALIASES[c.code] ?? []).map((a) => a.toLowerCase());
    if (
      text.includes(c.nameZh) ||
      names.some((n) => n && lower.includes(n)) ||
      aliases.some((a) => lower.includes(a))
    ) {
      country = c;
      break;
    }
  }

  const qtyMatch = text.match(
    new RegExp(`(\\d[\\d,，.]*)\\s*(${QTY_UNITS})`, "i"),
  );
  const quantity = qtyMatch ? `${qtyMatch[1]} ${qtyMatch[2]}` : undefined;

  const keywords = KEYWORD_LIST.filter((k) =>
    lower.includes(k.toLowerCase()),
  );

  return { industry, country, quantity, keywords, raw: text };
}

function scoreSupplier(s: Supplier, parsed: ParsedQuery) {
  const reasons: MatchReason[] = [];
  let score = 0;

  const supplierProducts = getProductsBySupplier(s.id);
  const cats = [...s.industries, ...(s.mainCategories ?? [])];

  // 行业命中
  if (parsed.industry && cats.includes(parsed.industry)) {
    score += 40;
    reasons.push({ key: "industry", vals: { industry: parsed.industry } });
  }

  // 可发该国
  if (parsed.country) {
    if (s.country === parsed.country.code) {
      score += 25;
    } else {
      score += 16; // 出口型供应商可发货
    }
    reasons.push({ key: "country", vals: { country: parsed.country.code } });
  }

  // 认证
  if (s.verified) {
    score += 15;
    reasons.push({ key: "verified" });
  }

  // 有验厂视频
  const vids = getVideosBySupplier(s.id);
  if (vids.length > 0) {
    score += 10;
    reasons.push({ key: "video" });
  }

  // 关键词命中标题/品类
  const hay = `${cats.join(" ")} ${supplierProducts.map((p) => p.title).join(" ")}`.toLowerCase();
  const hitKw = parsed.keywords.find((k) => hay.includes(k.toLowerCase()));
  if (hitKw) {
    score += 10;
    reasons.push({ key: "keyword", vals: { kw: hitKw } });
  }

  // 评分微调（打破平局，体现信用）
  if (s.rating) score += Math.round((s.rating - 4) * 4);

  score = Math.max(0, Math.min(100, score));

  // 代表商品：优先匹配行业
  const topProduct =
    supplierProducts.find((p) => p.industry === parsed.industry) ??
    supplierProducts[0];

  return { supplier: s, topProduct, hasVideo: vids.length > 0, score, reasons };
}

/** 主入口：自然语言 → 解析 + 打分排序结果。 */
export function matchQuery(text: string, topN = 6): MatchOutput {
  const parsed = parseQuery(text);
  const fallback = !parsed.industry && !parsed.country;

  let scored = suppliers
    .map((s) => scoreSupplier(s, parsed))
    .sort((a, b) => b.score - a.score);

  if (fallback) {
    // 无有效解析：按信用推荐
    scored = [...suppliers]
      .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
      .map((s) => scoreSupplier(s, parsed));
  } else {
    // 只保留有正向命中的（至少行业或国家），不足再补
    const positive = scored.filter((r) => r.reasons.length > 0);
    scored = positive.length >= 3 ? positive : scored;
  }

  return { parsed, results: scored.slice(0, topN), fallback };
}
