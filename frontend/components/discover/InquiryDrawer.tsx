"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import { BadgeCheck, ShieldCheck, Package } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import type { Video, Supplier, Product, Locale } from "@/lib/types";
import { getSupplier, getProduct } from "@/lib/data";
import { countries, localizedName } from "@/lib/countries";
import { coverGradient } from "@/lib/gradients";
import { useAppStore } from "@/lib/store";
import { createInquiry } from "@/lib/api";

/**
 * 发询盘抽屉（演示）。买家=完整询盘；卖家=弱化「联系供应商」。
 * 字段仅 数量/目标单价(可选)/收货国家/留言 —— 不含任何敏感信息、不发真实请求。
 *
 * 上下文三选一/可组合：
 * - `video`（/discover）：自动推导 supplier/product；
 * - `supplier` + `product?`（/market 详情、/supplier 主页、/match 结果）。
 */
export function InquiryDrawer({
  video,
  supplier: supplierProp,
  product: productProp,
  subjectTitle,
  open,
  onOpenChange,
}: {
  video?: Video | null;
  supplier?: Supplier | null;
  product?: Product | null;
  subjectTitle?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("discover");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const role = useAppStore((s) => s.role);
  const currentUser = useAppStore((s) => s.currentUser);
  const isDemand = role === "demand";

  const [qty, setQty] = React.useState("");
  const [price, setPrice] = React.useState("");
  const [country, setCountry] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  // 统一推导询盘对象（video 或直接传入）
  const supplier =
    supplierProp ?? (video ? getSupplier(video.supplierId) : undefined);
  const product =
    productProp ??
    (video?.productId ? getProduct(video.productId) : undefined);
  const subjectKey = video?.id ?? product?.id ?? supplier?.id ?? "none";
  const title = subjectTitle ?? video?.title ?? product?.title ?? supplier?.name ?? "";
  const subjectCountry = video?.country ?? product?.country ?? supplier?.country ?? "";

  // 打开/切换对象时重置
  React.useEffect(() => {
    if (open) {
      setQty("");
      setPrice("");
      setCountry("");
      setMessage("");
      setError("");
    }
  }, [open, subjectKey]);

  if (!supplier && !product && !video) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    // 卖家：仅「联系供应商」提示，不发询盘
    if (!isDemand) {
      onOpenChange(false);
      toast(t("supplyHint.success"), "success");
      return;
    }
    if (!qty.trim()) {
      setError(t("inquiry.qtyRequired"));
      return;
    }
    if (!supplier) return;
    // 未登录 → 引导去 /auth（不发起 401 请求）
    if (!currentUser) {
      toast(t("inquiry.loginRequired"), "info");
      onOpenChange(false);
      router.push("/auth");
      return;
    }
    setBusy(true);
    try {
      // 买家发询盘 → POST /api/inquiries（真写库）；后端按 token 强制 buyerId=当前买家
      await createInquiry({
        buyerId: currentUser.id ?? "self",
        supplierId: supplier.id,
        productId: product?.id,
        buyerCountry: country || subjectCountry || currentUser.country || "CN",
        qty,
        targetPrice: price || undefined,
        message: message || undefined,
      });
      onOpenChange(false);
      toast(t("inquiry.success"), "success");
    } catch {
      // 错误已由 http 层统一 toast（403/网络）；401 已跳转登录
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full overflow-y-auto sm:max-w-md"
      >
        <SheetTitle>
          {isDemand ? t("inquiry.title") : t("supplyHint.cta")}
        </SheetTitle>
        <SheetDescription className="sr-only">
          {t("inquiry.safeNote")}
        </SheetDescription>

        {/* 供应商 + 商品缩略 */}
        <div className="mt-2 flex items-center gap-3 rounded-md border border-border bg-surface p-3">
          <div
            className="flex size-10 items-center justify-center rounded-full text-sm font-bold text-white"
            style={{ background: coverGradient(supplier?.id ?? subjectCountry) }}
          >
            {(supplier?.name ?? subjectCountry).slice(0, 1)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-sm font-semibold">
                {supplier?.name ?? subjectCountry}
              </span>
              {supplier?.verified && (
                <BadgeCheck className="size-4 shrink-0 text-accent" />
              )}
            </div>
            <p className="truncate text-xs text-fg-muted">{title}</p>
          </div>
        </div>

        {product && (
          <div className="mt-3 flex items-center gap-3 rounded-md border border-border p-3">
            <div
              className="flex size-12 items-center justify-center rounded-md"
              style={{ background: coverGradient(product.id) }}
              aria-hidden
            >
              <Package className="size-5 text-white/80" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{product.title}</p>
              <p className="text-xs text-accent">{product.priceRange}</p>
            </div>
          </div>
        )}

        {/* 表单（买家完整；卖家仅留言 + 联系） */}
        <form onSubmit={submit} className="mt-5 space-y-4">
          {isDemand && (
            <>
              <Field label={t("inquiry.qty")} required>
                <Input
                  type="number"
                  min={1}
                  inputMode="numeric"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  placeholder={t("inquiry.qtyPlaceholder")}
                />
              </Field>
              <Field label={t("inquiry.price")}>
                <Input
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder={t("inquiry.pricePlaceholder")}
                />
              </Field>
              <Field label={t("inquiry.country")}>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta-bright/60"
                >
                  <option value="">—</option>
                  {countries.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {localizedName(c, locale)}
                    </option>
                  ))}
                </select>
              </Field>
            </>
          )}

          <Field label={t("inquiry.message")}>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t("inquiry.messagePlaceholder")}
            />
          </Field>

          {error && <p className="text-sm text-magenta-bright">{error}</p>}

          {/* 安全提示 */}
          <p className="flex items-start gap-1.5 text-xs text-fg-faint">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-accent" />
            {t("inquiry.safeNote")}
          </p>

          <div className="flex gap-3 pt-1">
            <Button type="submit" size="md" className="flex-1" disabled={busy}>
              {isDemand ? t("inquiry.submit") : t("supplyHint.cta")}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => onOpenChange(false)}
            >
              {t("inquiry.cancel")}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-fg">
        {label}
        {required && <span className="ml-0.5 text-magenta-bright">*</span>}
      </span>
      {children}
    </label>
  );
}
