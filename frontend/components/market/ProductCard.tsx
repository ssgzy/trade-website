"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { PlayCircle } from "lucide-react";
import type { Product, Supplier } from "@/lib/types";
import { getSupplier } from "@/lib/catalog";
import { coverGradient } from "@/lib/gradients";
import { SupplierBadge } from "./SupplierBadge";
import { cn } from "@/lib/utils";

/** 市场商品卡：封面渐变兜底 + 有视频▶角标 + 价格/MOQ + 供应商。点击→/market/[id]。 */
export function ProductCard({
  product,
  supplier: supplierProp,
  className,
}: {
  product: Product;
  /** 供应商（接 API 后由父级传入）；缺省回退本地 mock 查询。 */
  supplier?: Supplier;
  className?: string;
}) {
  const t = useTranslations("product");
  const supplier = supplierProp ?? getSupplier(product.supplierId);

  return (
    <Link
      href={`/market/${product.id}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-lg border border-border bg-surface transition-all duration-200 hover:-translate-y-1 hover:border-cta hover:shadow-glow",
        className,
      )}
    >
      {/* 封面 */}
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <div
          className="absolute inset-0"
          style={{ background: coverGradient(product.id) }}
          aria-hidden
        />
        {product.hasVideo && (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-pill bg-black/45 px-2 py-0.5 text-[11px] text-white">
            <PlayCircle className="size-3.5" />
            {t("relatedVideo")}
          </span>
        )}
      </div>

      {/* 信息 */}
      <div className="flex flex-1 flex-col gap-2 p-3">
        <p className="line-clamp-2 text-sm font-medium text-fg">
          {product.title}
        </p>
        <div className="mt-auto space-y-0.5">
          <p className="text-sm font-semibold text-accent">
            {product.priceRange}
          </p>
          <p className="text-xs text-fg-muted">
            {t("moq")}: {product.moq}
          </p>
        </div>
        {supplier && (
          <div className="border-t border-border pt-2">
            <SupplierBadge supplier={supplier} />
          </div>
        )}
      </div>
    </Link>
  );
}
