"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Heart, Bookmark, Share2, Send, Package } from "lucide-react";
import type { Video, Supplier } from "@/lib/types";
import { useAppStore } from "@/lib/store";
import { coverGradient } from "@/lib/gradients";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

/** 圆形操作钮（带 aria-label + 计数/文字）。 */
function ActionButton({
  label,
  onClick,
  active,
  className,
  caption,
  children,
}: {
  label: string;
  onClick?: () => void;
  active?: boolean;
  className?: string;
  caption?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-1">
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        aria-pressed={active}
        className={cn(
          "flex size-11 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm transition-colors hover:bg-black/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-magenta-bright/60",
          className,
        )}
      >
        {children}
      </button>
      {caption && (
        <span className="text-[11px] font-medium text-white/85">{caption}</span>
      )}
    </div>
  );
}

/**
 * 视频操作列（竖排圆钮）：头像 / 点赞 / 收藏 / 分享 / 发询盘(品红) / 关联商品。
 * 双端：买家=发询盘；卖家=联系供应商（弱化），均开 InquiryDrawer。
 */
export function VideoActions({
  video,
  supplier,
  onInquiry,
}: {
  video: Video;
  supplier?: Supplier;
  onInquiry: () => void;
}) {
  const t = useTranslations("discover");
  const role = useAppStore((s) => s.role);

  const [liked, setLiked] = React.useState(false);
  const [favorited, setFavorited] = React.useState(false);
  const likeCount = (video.likes ?? 0) + (liked ? 1 : 0);

  const share = () => {
    const url =
      typeof window !== "undefined" ? window.location.href : "/discover";
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    toast(t("share.copied"), "info");
  };

  const isDemand = role === "demand";

  return (
    <div className="flex flex-col items-center gap-4">
      {/* 供应商头像 */}
      <Link
        href={`/supplier/${video.supplierId}`}
        aria-label={t("actions.supplier")}
        className="flex size-11 items-center justify-center rounded-full border-2 border-white/70 text-sm font-bold text-white"
        style={{ background: coverGradient(video.supplierId) }}
      >
        {(supplier?.name ?? video.country).slice(0, 1)}
      </Link>

      <ActionButton
        label={t("actions.like")}
        onClick={() => setLiked((v) => !v)}
        active={liked}
        caption={likeCount.toLocaleString()}
        className={liked ? "text-magenta-bright" : ""}
      >
        <Heart className={cn("size-5", liked && "fill-current")} />
      </ActionButton>

      <ActionButton
        label={t("actions.favorite")}
        onClick={() => setFavorited((v) => !v)}
        active={favorited}
        className={favorited ? "text-accent" : ""}
      >
        <Bookmark className={cn("size-5", favorited && "fill-current")} />
      </ActionButton>

      <ActionButton label={t("actions.share")} onClick={share}>
        <Share2 className="size-5" />
      </ActionButton>

      {/* 主 CTA：发询盘（买家）/ 联系供应商（卖家弱化） */}
      <ActionButton
        label={isDemand ? t("actions.inquiry") : t("supplyHint.cta")}
        onClick={onInquiry}
        caption={isDemand ? t("actions.inquiry") : t("supplyHint.cta")}
        className={
          isDemand
            ? "size-12 bg-cta hover:bg-magenta"
            : "border border-white/30 bg-black/40"
        }
      >
        <Send className="size-5" />
      </ActionButton>

      {/* 关联商品（有 productId 才显） */}
      {video.productId && (
        <div className="flex flex-col items-center gap-1">
          <Link
            href={`/market/${video.productId}`}
            aria-label={t("actions.product")}
            className="flex size-11 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm transition-colors hover:bg-black/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-magenta-bright/60"
          >
            <Package className="size-5" />
          </Link>
          <span className="text-[11px] font-medium text-white/85">
            {t("actions.product")}
          </span>
        </div>
      )}
    </div>
  );
}
