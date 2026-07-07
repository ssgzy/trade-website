import { products, suppliers, videos } from "./data";
import type { Product, Supplier, Video } from "./types";

export { products, suppliers, videos };

/** 平台覆盖的主要行业（与现有数据一致）。 */
export const INDUSTRIES = [
  "机电",
  "建材",
  "轻工",
  "照明",
  "纺织",
  "塑料制品",
  "物流",
] as const;

export type Industry = (typeof INDUSTRIES)[number];

// ---------- 查询 / 联表 ----------
export function getProduct(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}
export function getSupplier(id: string): Supplier | undefined {
  return suppliers.find((s) => s.id === id);
}
export function getProductsBySupplier(id: string): Product[] {
  return products.filter((p) => p.supplierId === id);
}
export function getVideosBySupplier(id: string): Video[] {
  return videos.filter((v) => v.supplierId === id);
}
export function getVideosByProduct(id: string): Video[] {
  return videos.filter((v) => v.productId === id);
}

/** 把 MOQ 字符串（如「5000 件」「现货」）解析成数字，无法解析返回 0。 */
export function moqToNumber(moq: string): number {
  const m = moq.replace(/[,，]/g, "").match(/\d+/);
  return m ? parseInt(m[0], 10) : 0;
}

export interface ProductFilter {
  country?: string[] | null; // ISO2 列表
  industry?: string[] | null;
  verifiedOnly?: boolean;
  hasVideo?: boolean;
  moqMax?: number | null; // 仅保留 MOQ ≤ 此值
  q?: string; // 关键词（标题/行业/供应商名）
}

/** 过滤数据源选项：可注入商品列表与供应商查询（接 API 后由调用方传入；缺省用本地 mock）。 */
export interface ProductDataOpts {
  source?: Product[];
  getSupplier?: (id: string) => Supplier | undefined;
}

/** 多维过滤商品。默认作用于本地 mock；传 opts 可作用于任意数据源（如 API 拉取的列表）。 */
export function filterProducts(filter: ProductFilter = {}, opts: ProductDataOpts = {}): Product[] {
  const { country, industry, verifiedOnly, hasVideo, moqMax, q } = filter;
  const query = q?.trim().toLowerCase();
  const source = opts.source ?? products;
  const lookup = opts.getSupplier ?? getSupplier;

  return source.filter((p) => {
    if (country && country.length && !country.includes(p.country)) return false;
    if (industry && industry.length && !industry.includes(p.industry))
      return false;
    if (hasVideo && !p.hasVideo) return false;
    if (verifiedOnly && !lookup(p.supplierId)?.verified) return false;
    if (moqMax != null && moqToNumber(p.moq) > moqMax) return false;
    if (query) {
      const supplier = lookup(p.supplierId);
      const hay = `${p.title} ${p.industry} ${supplier?.name ?? ""}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });
}

/** 相似推荐：同行业优先，其次同国家，排除自身。 */
export function similarProducts(product: Product, n = 4): Product[] {
  const scored = products
    .filter((p) => p.id !== product.id)
    .map((p) => ({
      p,
      score:
        (p.industry === product.industry ? 2 : 0) +
        (p.country === product.country ? 1 : 0),
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, n).map((x) => x.p);
}

/** 排序键（/market 用）。 */
export type SortKey = "recommend" | "priceAsc" | "moqAsc";
export function sortProducts(
  list: Product[],
  key: SortKey,
  getSupplierFn: (id: string) => Supplier | undefined = getSupplier,
): Product[] {
  const arr = [...list];
  if (key === "moqAsc") return arr.sort((a, b) => moqToNumber(a.moq) - moqToNumber(b.moq));
  if (key === "priceAsc") {
    const firstNum = (s: string) => {
      const m = s.replace(/[,，]/g, "").match(/\d+(\.\d+)?/);
      return m ? parseFloat(m[0]) : Number.MAX_SAFE_INTEGER;
    };
    return arr.sort((a, b) => firstNum(a.priceRange) - firstNum(b.priceRange));
  }
  // recommend：有视频优先 + 认证优先
  return arr.sort((a, b) => {
    const score = (p: Product) =>
      (p.hasVideo ? 2 : 0) + (getSupplierFn(p.supplierId)?.verified ? 1 : 0);
    return score(b) - score(a);
  });
}
