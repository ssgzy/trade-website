"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { FileText, Truck, MessageSquare, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SupplierBadge } from "@/components/market/SupplierBadge";
import { toast } from "@/components/ui/toast";
import { getProduct, getSupplier } from "@/lib/catalog";
import { findCountry, localizedName } from "@/lib/countries";
import { coverGradient } from "@/lib/gradients";
import type { Order, Locale } from "@/lib/types";

/** 订单信息卡 + 单据/物流/联系（演示，无敏感信息）。 */
export function OrderInfoCard({ order }: { order: Order }) {
  const t = useTranslations("trade");
  const locale = useLocale() as Locale;
  const product = order.productId ? getProduct(order.productId) : undefined;
  const supplier = getSupplier(order.supplierId);
  const country = findCountry(order.buyerCountry);

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border bg-surface p-4">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <span className="h-3.5 w-1 rounded-pill bg-accent" />
          {t("orderInfo")}
        </h3>

        {/* 商品 */}
        {product && (
          <Link
            href={`/market/${product.id}`}
            className="flex items-center gap-3 rounded-md border border-border p-2.5 transition-colors hover:border-cta"
          >
            <span
              className="flex size-11 shrink-0 items-center justify-center rounded-md"
              style={{ background: coverGradient(product.id) }}
            >
              <Package className="size-5 text-white/80" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-fg">
                {product.title}
              </span>
              <span className="text-xs text-accent">{product.priceRange}</span>
            </span>
          </Link>
        )}

        {/* 供应商 */}
        {supplier && (
          <div className="mt-3">
            <SupplierBadge supplier={supplier} size="md" link />
          </div>
        )}

        {/* 字段 */}
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <Field label={t("buyerCountry")}>
            {country
              ? `${country.flag} ${localizedName(country, locale)}`
              : order.buyerCountry}
          </Field>
          <Field label={t("qty")}>{order.qty}</Field>
          <Field label={t("amount")}>
            <span className="font-semibold text-accent">{order.amount}</span>
          </Field>
          <Field label={t("updated")}>{order.updatedAt}</Field>
        </dl>
      </div>

      {/* 单据/操作 */}
      <div className="rounded-lg border border-border bg-surface p-4">
        <h3 className="mb-3 text-sm font-semibold">{t("docs.title")}</h3>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => toast(t("docs.contract"), "info")}
          >
            <FileText className="size-4" />
            {t("docs.contract")}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => toast(t("docs.logistics"), "info")}
          >
            <Truck className="size-4" />
            {t("docs.logistics")}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => toast(t("docs.contact"), "info")}
          >
            <MessageSquare className="size-4" />
            {t("docs.contact")}
          </Button>
        </div>
        <p className="mt-3 text-xs text-fg-faint">{t("docs.demoNote")}</p>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-xs text-fg-faint">{label}</dt>
      <dd className="mt-0.5 text-fg">{children}</dd>
    </div>
  );
}
