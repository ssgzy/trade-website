"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import {
  ArrowRight,
  Upload,
  Plus,
  CalendarDays,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/market/EmptyState";
import { ProductCard } from "@/components/market/ProductCard";
import { SupplierBadge } from "@/components/market/SupplierBadge";
import { VideoCard } from "@/components/common/VideoCard";
import { toast } from "@/components/ui/toast";
import { useDemoStore } from "@/lib/demo-store";
import { SELLER_USER } from "@/lib/demo-data";
import { convertInquiry, replyInquiry } from "@/lib/api";
import {
  getProduct,
  getSupplier,
  getProductsBySupplier,
  getVideosBySupplier,
} from "@/lib/catalog";
import { getEvent } from "@/lib/events";
import { progress } from "@/lib/orders";
import { findCountry, localizedName } from "@/lib/countries";
import type { Locale, Inquiry, Order } from "@/lib/types";

const SHOP_ID = SELLER_USER.supplierId!;

function Empty({ msg, cta, href }: { msg: string; cta: string; href: string }) {
  return (
    <EmptyState
      title={msg}
      action={
        <Button asChild size="sm" variant="outline">
          <Link href={href}>{cta}</Link>
        </Button>
      }
    />
  );
}

// ---------- 询盘行（买家发出 / 卖家收到 共用渲染） ----------
function InquiryRow({
  q,
  seller,
  onChanged,
}: {
  q: Inquiry;
  seller: boolean;
  onChanged?: () => void;
}) {
  const t = useTranslations("workspace.inquiry");
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  const product = q.productId ? getProduct(q.productId) : undefined;
  const supplier = getSupplier(q.supplierId);

  const statusVariant =
    q.status === "converted"
      ? "accent"
      : q.status === "replied"
        ? "magenta"
        : "outline";

  // 卖家回复 → PUT /api/inquiries/{id}
  const onReply = async () => {
    setBusy(true);
    try {
      await replyInquiry(q.id);
      toast(t("replied"), "success");
      onChanged?.();
    } catch {
      /* http 层已提示 */
    } finally {
      setBusy(false);
    }
  };

  // 转订单 → POST /api/inquiries/{id}/convert
  const onConvert = async () => {
    setBusy(true);
    try {
      const order = await convertInquiry(q.id);
      toast(t("converted"), "success");
      onChanged?.();
      router.push(`/trade?order=${order.id}`);
    } catch {
      /* http 层已提示 */
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-fg">
            {product?.title ?? q.supplierId}
          </p>
          <p className="mt-1 text-xs text-fg-muted">
            {supplier?.name} · {q.qty}
            {q.targetPrice ? ` · ${q.targetPrice}` : ""}
          </p>
          {q.message && (
            <p className="mt-1 line-clamp-1 text-xs text-fg-faint">
              {q.message}
            </p>
          )}
        </div>
        <Badge variant={statusVariant}>{t(`status.${q.status}`)}</Badge>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {seller && q.status === "pending" && (
          <Button size="sm" variant="outline" onClick={onReply} disabled={busy}>
            {t("reply")}
          </Button>
        )}
        {q.status === "converted" ? (
          <Button asChild size="sm" variant="ghost">
            <Link href="/trade">{t("viewOrder")}</Link>
          </Button>
        ) : (
          <Button size="sm" onClick={onConvert} disabled={busy}>
            {t("convert")}
            <ArrowRight className="size-4" />
          </Button>
        )}
      </div>
    </div>
  );
}

/** 买家：我的询盘（数据由 workspace 传入，已按 token 角色 scope） */
export function WsInquiryList({
  inquiries,
  onChanged,
}: {
  inquiries: Inquiry[];
  onChanged?: () => void;
}) {
  const te = useTranslations("workspace.empty");
  if (inquiries.length === 0)
    return <Empty msg={te("inquiries")} cta={te("goMarket")} href="/market" />;
  return (
    <div className="space-y-3">
      {inquiries.map((q) => (
        <InquiryRow key={q.id} q={q} seller={false} onChanged={onChanged} />
      ))}
    </div>
  );
}

/** 卖家：收到的询盘 */
export function WsReceivedInquiries({
  inquiries,
  onChanged,
}: {
  inquiries: Inquiry[];
  onChanged?: () => void;
}) {
  const te = useTranslations("workspace.empty");
  if (inquiries.length === 0)
    return <Empty msg={te("received")} cta={te("goDiscover")} href="/discover" />;
  return (
    <div className="space-y-3">
      {inquiries.map((q) => (
        <InquiryRow key={q.id} q={q} seller onChanged={onChanged} />
      ))}
    </div>
  );
}

/** 订单列表（买卖共用，数据由 workspace 传入） */
export function WsOrderList({ orders }: { orders: Order[] }) {
  const t = useTranslations("workspace.order");
  const tStage = useTranslations("trade.stage");
  const te = useTranslations("workspace.empty");
  if (orders.length === 0)
    return <Empty msg={te("orders")} cta={te("goMarket")} href="/market" />;
  return (
    <div className="space-y-3">
      {orders.map((o) => (
        <Link
          key={o.id}
          href={`/trade?order=${o.id}`}
          className="block rounded-lg border border-border bg-surface p-4 transition-colors hover:border-cta"
        >
          <div className="flex items-center justify-between gap-3">
            <p className="truncate text-sm font-medium text-fg">{o.title}</p>
            <span className="shrink-0 text-sm font-semibold text-accent">
              {o.amount}
            </span>
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs text-fg-muted">
            <Badge variant="outline">{tStage(o.stage)}</Badge>
            <span>{o.qty}</span>
            <span className="ml-auto inline-flex items-center gap-1 text-link">
              {t("view")} <ArrowRight className="size-3.5" />
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-pill bg-border">
            <div
              className="h-full rounded-pill bg-cta"
              style={{ width: `${progress(o.stage)}%` }}
            />
          </div>
        </Link>
      ))}
    </div>
  );
}

/** 买家：收藏 */
export function WsFavorites() {
  const te = useTranslations("workspace.empty");
  const favorites = useDemoStore((s) => s.favorites);
  const products = favorites.map(getProduct).filter(Boolean);
  if (products.length === 0)
    return <Empty msg={te("favorites")} cta={te("goMarket")} href="/market" />;
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {products.map((p) => p && <ProductCard key={p.id} product={p} />)}
    </div>
  );
}

/** 买家：关注的供应商 */
export function WsFollows() {
  const t = useTranslations("workspace.follow");
  const te = useTranslations("workspace.empty");
  const follows = useDemoStore((s) => s.follows);
  const toggleFollow = useDemoStore((s) => s.toggleFollow);
  if (follows.length === 0)
    return <Empty msg={te("suppliers")} cta={te("goSupplier")} href="/supplier/s1" />;
  return (
    <div className="space-y-3">
      {follows.map((id) => {
        const s = getSupplier(id);
        if (!s) return null;
        return (
          <div
            key={id}
            className="flex items-center justify-between rounded-lg border border-border bg-surface p-4"
          >
            <SupplierBadge supplier={s} size="md" link />
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                toggleFollow(id);
                toast(t("unfollowed"), "info");
              }}
            >
              <X className="size-4" />
              {t("unfollow")}
            </Button>
          </div>
        );
      })}
    </div>
  );
}

/** 买家：采购需求 */
export function WsDemands() {
  const te = useTranslations("workspace.empty");
  const locale = useLocale() as Locale;
  const demands = useDemoStore((s) => s.myDemands);
  if (demands.length === 0)
    return <Empty msg={te("demands")} cta={te("goMatch")} href="/match" />;
  return (
    <div className="space-y-3">
      {demands.map((d) => {
        const c = findCountry(d.country);
        return (
          <div
            key={d.id}
            className="flex items-center justify-between rounded-lg border border-border bg-surface p-4"
          >
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <Badge variant="outline">{d.industry}</Badge>
              {c && (
                <span className="text-fg-muted">
                  {c.flag} {localizedName(c, locale)}
                </span>
              )}
              <span className="text-fg-muted">· {d.qty}</span>
            </div>
            <span className="text-xs text-fg-faint">{d.createdAt}</span>
          </div>
        );
      })}
    </div>
  );
}

/** 我报名的展会（买卖共用） */
export function WsMyEvents() {
  const te = useTranslations("workspace.empty");
  const locale = useLocale() as Locale;
  const ids = useDemoStore((s) => s.registeredEvents);
  const events = ids.map(getEvent).filter(Boolean);
  if (events.length === 0)
    return <Empty msg={te("events")} cta={te("goEvents")} href="/events" />;
  return (
    <div className="space-y-3">
      {events.map(
        (e) =>
          e && (
            <Link
              key={e.id}
              href={`/events/${e.id}`}
              className="flex items-center justify-between rounded-lg border border-border bg-surface p-4 transition-colors hover:border-cta"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-fg">
                  {e.title}
                </p>
                <p className="mt-1 flex items-center gap-1 text-xs text-fg-muted">
                  <CalendarDays className="size-3.5 text-fg-faint" />
                  {findCountry(e.country)?.flag} {e.city} · {e.start}
                </p>
              </div>
              <ArrowRight className="size-4 shrink-0 text-fg-faint" />
            </Link>
          ),
      )}
    </div>
  );
}

/** 卖家：我的视频 */
export function WsMyVideos() {
  const t = useTranslations("workspace.upload");
  const videos = getVideosBySupplier(SHOP_ID);
  return (
    <div>
      <Button
        variant="outline"
        size="sm"
        className="mb-4"
        onClick={() => toast(t("done"), "success")}
      >
        <Upload className="size-4" />
        {t("video")}
      </Button>
      <div className="flex flex-wrap gap-4">
        {videos.map((v) => (
          <VideoCard key={v.id} video={v} supplier={getSupplier(v.supplierId)} />
        ))}
      </div>
    </div>
  );
}

/** 卖家：我的商品 */
export function WsMyProducts() {
  const t = useTranslations("workspace.upload");
  const products = getProductsBySupplier(SHOP_ID);
  return (
    <div>
      <Button
        variant="outline"
        size="sm"
        className="mb-4"
        onClick={() => toast(t("done"), "success")}
      >
        <Plus className="size-4" />
        {t("product")}
      </Button>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
