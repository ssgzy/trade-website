"use client";

import * as React from "react";
import { useTranslations, useLocale } from "next-intl";
import { BadgeCheck, Send, Plus } from "lucide-react";
import { Container } from "@/components/common/Container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { VideoCard } from "@/components/common/VideoCard";
import { InquiryDrawer } from "@/components/discover/InquiryDrawer";
import { ProductCard } from "./ProductCard";
import { Rating } from "./Rating";
import { EmptyState } from "./EmptyState";
import { toast } from "@/components/ui/toast";
import type { Supplier, Product, Video, Locale } from "@/lib/types";
import { findCountry, localizedName } from "@/lib/countries";
import { coverGradient } from "@/lib/gradients";
import { useAppStore } from "@/lib/store";
import { useDemoStore } from "@/lib/demo-store";

export function SupplierProfile({
  supplier,
  factoryVideos,
  products,
}: {
  supplier: Supplier;
  factoryVideos: Video[];
  products: Product[];
}) {
  const t = useTranslations("supplier");
  const td = useTranslations("discover");
  const locale = useLocale() as Locale;
  const role = useAppStore((s) => s.role);
  const isDemand = role === "demand";
  const [open, setOpen] = React.useState(false);

  // 关注接入演示 store（mounted 门控避免水合不一致）
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  const follows = useDemoStore((s) => s.follows);
  const toggleFollow = useDemoStore((s) => s.toggleFollow);
  const following = mounted && follows.includes(supplier.id);
  const country = findCountry(supplier.country);

  return (
    <>
      {/* Banner 头 */}
      <div
        className="relative"
        style={{ background: coverGradient("banner-" + supplier.id) }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-base/90 to-base/30" />
        <Container className="relative py-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-fg sm:text-3xl">
                  {supplier.name}
                </h1>
                {supplier.verified && (
                  <BadgeCheck className="size-6 text-accent" />
                )}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {country && (
                  <span className="inline-flex items-center gap-1 rounded-pill bg-elevated px-2.5 py-1 text-xs text-fg-muted">
                    {country.flag} {localizedName(country, locale)}
                  </span>
                )}
                {supplier.industries.map((ind) => (
                  <Badge key={ind} variant="outline">
                    {ind}
                  </Badge>
                ))}
                {supplier.rating && <Rating value={supplier.rating} />}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="md"
                onClick={() => {
                  toggleFollow(supplier.id);
                  toast(following ? t("unfollowed") : t("followed"), "info");
                }}
                className={following ? "border-accent text-accent" : ""}
              >
                {following ? (
                  <BadgeCheck className="size-4" />
                ) : (
                  <Plus className="size-4" />
                )}
                {following ? t("following") : t("follow")}
              </Button>
              <Button size="md" onClick={() => setOpen(true)}>
                <Send className="size-4" />
                {isDemand ? t("inquiry") : td("supplyHint.cta")}
              </Button>
            </div>
          </div>
        </Container>
      </div>

      <Container className="py-8">
        {/* 概览条（金色关键数字点缀） */}
        <div className="grid grid-cols-2 gap-4 rounded-lg border border-border bg-surface p-5 sm:grid-cols-4">
          <Stat label={t("rating")} value={supplier.rating?.toFixed(1) ?? "—"} />
          <Stat label={t("since")} value={supplier.since ?? "—"} />
          <Stat
            label={t("yearsExporting")}
            value={
              supplier.yearsExporting
                ? t("yearsUnit", { n: supplier.yearsExporting })
                : "—"
            }
          />
          <Stat label={t("products")} value={products.length} />
        </div>

        {/* 🔑 验厂视频墙 */}
        {factoryVideos.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 text-lg font-bold">{t("factoryVideos")}</h2>
            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
              {factoryVideos.map((v) => (
                <VideoCard key={v.id} video={v} supplier={supplier} />
              ))}
            </div>
          </section>
        )}

        {/* 商品列表 */}
        <section className="mt-10">
          <h2 className="mb-4 text-lg font-bold">{t("products")}</h2>
          {products.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <EmptyState title={t("products")} />
          )}
        </section>
      </Container>

      <InquiryDrawer
        supplier={supplier}
        subjectTitle={supplier.name}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="stat-number text-xl font-bold">{value}</p>
      <p className="mt-0.5 text-xs text-fg-muted">{label}</p>
    </div>
  );
}
