"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { BadgeCheck, Bookmark, Send, MapPin } from "lucide-react";
import { Container } from "@/components/common/Container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { InquiryDrawer } from "@/components/discover/InquiryDrawer";
import { SupplierBadge } from "./SupplierBadge";
import { Rating } from "./Rating";
import { ProductCard } from "./ProductCard";
import { toast } from "@/components/ui/toast";
import type { Product, Supplier, Video, Locale } from "@/lib/types";
import { findCountry, localizedName } from "@/lib/countries";
import { coverGradient } from "@/lib/gradients";
import { useAppStore } from "@/lib/store";
import { useDemoStore } from "@/lib/demo-store";

export function ProductDetail({
  product,
  supplier,
  relatedVideos,
  similar,
}: {
  product: Product;
  supplier?: Supplier;
  relatedVideos: Video[];
  similar: Product[];
}) {
  const t = useTranslations("product");
  const td = useTranslations("discover");
  const locale = useLocale() as Locale;
  const role = useAppStore((s) => s.role);
  const isDemand = role === "demand";

  const [open, setOpen] = React.useState(false);
  const [activeMedia, setActiveMedia] = React.useState(0);

  // 收藏接入演示 store（mounted 门控避免水合不一致）
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  const favorites = useDemoStore((s) => s.favorites);
  const toggleFavorite = useDemoStore((s) => s.toggleFavorite);
  const saved = mounted && favorites.includes(product.id);
  const country = findCountry(product.country);

  return (
    <Container className="py-8">
      <div className="grid gap-8 lg:grid-cols-2">
        {/* 左 · 媒体画廊 */}
        <div>
          <div
            className="relative aspect-square w-full overflow-hidden rounded-lg border border-border"
            style={{ background: coverGradient(product.id + activeMedia) }}
          >
            {relatedVideos.length > 0 && activeMedia === 0 && (
              <Link
                href="/discover"
                className="absolute inset-0 flex items-center justify-center"
              >
                <span className="flex size-16 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm">
                  <Send className="size-6 rotate-45 text-white" />
                </span>
              </Link>
            )}
          </div>
          {/* 缩略图条（首位为关联验厂视频） */}
          <div className="mt-3 flex gap-2">
            {[0, 1, 2, 3].map((i) => (
              <button
                key={i}
                onClick={() => setActiveMedia(i)}
                aria-label={
                  i === 0 && relatedVideos.length
                    ? t("relatedVideo")
                    : `media ${i}`
                }
                className={
                  "relative aspect-square w-16 shrink-0 overflow-hidden rounded-md border " +
                  (activeMedia === i ? "border-cta" : "border-border")
                }
                style={{ background: coverGradient(product.id + i) }}
              >
                {i === 0 && relatedVideos.length > 0 && (
                  <span className="absolute inset-0 flex items-center justify-center">
                    <Send className="size-4 rotate-45 text-white/90" />
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* 右 · 信息 + 操作 */}
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">{product.industry}</Badge>
            {supplier?.verified && (
              <Badge variant="accent">
                <BadgeCheck className="size-3.5" />
                {t("certified")}
              </Badge>
            )}
          </div>
          <h1 className="mt-3 text-2xl font-bold">{product.title}</h1>

          <p className="mt-3 text-2xl font-bold text-accent">
            {product.priceRange}
          </p>
          <p className="mt-1 text-sm text-fg-muted">
            {t("moq")}: {product.moq}
          </p>

          {/* 价格阶梯 */}
          {product.priceTiers && product.priceTiers.length > 0 && (
            <div className="mt-5">
              <h2 className="mb-2 text-sm font-semibold">{t("priceTier")}</h2>
              <div className="grid grid-cols-3 gap-2">
                {product.priceTiers.map((tier) => (
                  <div
                    key={tier.minQty}
                    className="rounded-md border border-border bg-surface p-2.5 text-center"
                  >
                    <p className="text-xs text-fg-muted">
                      {t("tierQty", { n: tier.minQty.toLocaleString() })}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-accent">
                      {tier.price}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 规格参数 */}
          {product.specs && (
            <div className="mt-5">
              <h2 className="mb-2 text-sm font-semibold">{t("specs")}</h2>
              <dl className="overflow-hidden rounded-md border border-border">
                {Object.entries(product.specs).map(([k, v], i) => (
                  <div
                    key={k}
                    className={
                      "flex text-sm " + (i % 2 ? "bg-surface" : "bg-transparent")
                    }
                  >
                    <dt className="w-1/3 px-3 py-2 text-fg-muted">{k}</dt>
                    <dd className="flex-1 px-3 py-2 text-fg">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* 发货地 */}
          {country && (
            <p className="mt-4 flex items-center gap-1.5 text-sm text-fg-muted">
              <MapPin className="size-4 text-fg-faint" />
              {t("shipFrom")}: {country.flag} {localizedName(country, locale)}
            </p>
          )}

          {/* CTA */}
          <div className="mt-6 flex gap-3">
            <Button size="md" className="flex-1" onClick={() => setOpen(true)}>
              <Send className="size-4" />
              {isDemand ? t("inquiry") : td("supplyHint.cta")}
            </Button>
            <Button
              variant="outline"
              size="md"
              onClick={() => {
                toggleFavorite(product.id);
                toast(saved ? "—" : t("favorited"), "info");
              }}
              className={saved ? "border-accent text-accent" : ""}
            >
              <Bookmark className={"size-4 " + (saved ? "fill-current" : "")} />
              {saved ? t("favorited") : t("favorite")}
            </Button>
          </div>

          {/* 供应商卡 */}
          {supplier && (
            <div className="mt-6 flex items-center justify-between rounded-lg border border-border bg-surface p-4">
              <SupplierBadge supplier={supplier} size="md" link />
              <div className="flex items-center gap-3">
                {supplier.rating && (
                  <Rating value={supplier.rating} showValue={false} />
                )}
                <Link
                  href={`/supplier/${supplier.id}`}
                  className="text-sm font-medium text-link hover:text-magenta-bright"
                >
                  {t("supplierPage")}
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 相似推荐 */}
      {similar.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-lg font-bold">{t("similar")}</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {similar.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <InquiryDrawer
        supplier={supplier}
        product={product}
        open={open}
        onOpenChange={setOpen}
      />
    </Container>
  );
}
