"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Search, Sparkles, SlidersHorizontal } from "lucide-react";
import { Container } from "@/components/common/Container";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ProductCard } from "./ProductCard";
import { EmptyState } from "./EmptyState";
import {
  FilterSidebar,
  EMPTY_FILTER,
  type MarketFilter,
} from "./FilterSidebar";
import { filterProducts, sortProducts, type SortKey } from "@/lib/catalog";
import { useAppStore } from "@/lib/store";
import type { Product, Supplier } from "@/lib/types";

/** /market 主交互体：搜索 + 筛选 + 排序 + 商品网格。数据由服务端页面传入（接 API）。 */
export function MarketBrowser({
  products,
  suppliers,
}: {
  products: Product[];
  suppliers: Supplier[];
}) {
  const t = useTranslations("market");
  const router = useRouter();
  const countryFilter = useAppStore((s) => s.countryFilter);

  // 供应商查询表（供过滤/排序/卡片复用）
  const supplierMap = React.useMemo(
    () => new Map(suppliers.map((s) => [s.id, s])),
    [suppliers],
  );
  const lookupSupplier = React.useCallback(
    (id: string) => supplierMap.get(id),
    [supplierMap],
  );

  // 进入时若 Header 已选国家，则预选（与 countryFilter 联动）
  const [filter, setFilter] = React.useState<MarketFilter>(() => ({
    ...EMPTY_FILTER,
    countries: countryFilter !== "all" ? [countryFilter] : [],
  }));
  const [query, setQuery] = React.useState("");
  const [sort, setSort] = React.useState<SortKey>("recommend");

  // Header 国家筛选变化时同步预选
  React.useEffect(() => {
    setFilter((f) => ({
      ...f,
      countries: countryFilter !== "all" ? [countryFilter] : [],
    }));
  }, [countryFilter]);

  const results = React.useMemo(() => {
    const list = filterProducts(
      {
        country: filter.countries,
        industry: filter.industries,
        verifiedOnly: filter.verifiedOnly,
        hasVideo: filter.hasVideo,
        moqMax: filter.moqMax,
        q: query,
      },
      { source: products, getSupplier: lookupSupplier },
    );
    return sortProducts(list, sort, lookupSupplier);
  }, [filter, query, sort, products, lookupSupplier]);

  // 自然语言（含空格的长句）→ 跳智能匹配
  const onSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (q.length > 8 && /\s|采购|需要|要找|find|need|ищу|нужн/i.test(q)) {
      router.push(`/match?q=${encodeURIComponent(q)}`);
    }
  };

  return (
    <Container className="py-8">
      {/* 搜索条 */}
      <form onSubmit={onSearchSubmit} className="flex gap-2">
        <div className="flex flex-1 items-center gap-2 rounded-pill border border-border bg-surface px-4">
          <Search className="size-4 shrink-0 text-fg-faint" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="h-11 w-full bg-transparent text-sm text-fg placeholder:text-fg-faint focus:outline-none"
          />
        </div>
        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={() =>
            router.push(
              query.trim()
                ? `/match?q=${encodeURIComponent(query.trim())}`
                : "/match",
            )
          }
          className="shrink-0 hover:border-accent hover:text-accent"
        >
          <Sparkles className="size-4" />
          <span className="hidden sm:inline">{t("smartMatch")}</span>
        </Button>
      </form>

      <div className="mt-6 flex gap-6">
        {/* 桌面左侧筛选 */}
        <aside className="hidden w-60 shrink-0 lg:block">
          <FilterSidebar filter={filter} onChange={setFilter} />
        </aside>

        <div className="min-w-0 flex-1">
          {/* 结果数 + 排序 + 移动筛选入口 */}
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-sm text-fg-muted">
              {t("resultCount", { n: results.length })}
            </p>
            <div className="flex items-center gap-2">
              {/* 移动筛选抽屉 */}
              <Sheet>
                <SheetTrigger className="inline-flex items-center gap-1.5 rounded-pill border border-border px-3 py-1.5 text-sm text-fg-muted hover:text-fg lg:hidden">
                  <SlidersHorizontal className="size-4" />
                  {t("filters.open")}
                </SheetTrigger>
                <SheetContent side="left" className="w-[86%] overflow-y-auto">
                  <SheetTitle>{t("filters.title")}</SheetTitle>
                  <div className="mt-4">
                    <FilterSidebar filter={filter} onChange={setFilter} />
                  </div>
                </SheetContent>
              </Sheet>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                aria-label={t("sort.label")}
                className="h-9 rounded-pill border border-border bg-surface px-3 text-sm text-fg focus:outline-none"
              >
                <option value="recommend">{t("sort.recommend")}</option>
                <option value="priceAsc">{t("sort.priceAsc")}</option>
                <option value="moqAsc">{t("sort.moqAsc")}</option>
              </select>
            </div>
          </div>

          {results.length === 0 ? (
            <EmptyState
              title={t("empty.title")}
              desc={t("empty.desc")}
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFilter(EMPTY_FILTER);
                    setQuery("");
                  }}
                >
                  {t("filters.reset")}
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
              {results.map((p) => (
                <ProductCard key={p.id} product={p} supplier={lookupSupplier(p.supplierId)} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Container>
  );
}
