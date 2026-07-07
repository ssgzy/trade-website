"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Check } from "lucide-react";
import { STAGES, stageIndex } from "@/lib/orders";
import type { OrderStage } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * 9 步状态机流程条：done 打勾(金) / active 脉冲(品红) / pending 灰；连接线品红填充到当前。
 * 横向，移动端可横滑。点击步骤回调（用于弹"这一步做什么"）。
 */
export function StageBar({
  stage,
  activeKey,
  onStepClick,
  reduced = false,
}: {
  stage: OrderStage;
  activeKey?: OrderStage;
  onStepClick?: (s: OrderStage) => void;
  reduced?: boolean;
}) {
  const t = useTranslations("trade.stage");
  const cur = stageIndex(stage);

  return (
    <div className="flex items-start overflow-x-auto no-scrollbar pb-1">
      {STAGES.map((st, i) => {
        const status = i < cur ? "done" : i === cur ? "active" : "pending";
        const selected = activeKey === st.key;
        const Icon = st.icon;
        return (
          <React.Fragment key={st.key}>
            {i > 0 && (
              <div
                className={cn(
                  "mt-4 h-0.5 w-5 shrink-0 sm:w-8",
                  i <= cur ? "bg-cta" : "bg-border",
                )}
              />
            )}
            <button
              type="button"
              onClick={() => onStepClick?.(st.key)}
              aria-current={status === "active"}
              className="flex w-16 shrink-0 flex-col items-center gap-1.5 focus:outline-none"
            >
              <span
                className={cn(
                  "relative flex size-9 items-center justify-center rounded-full border-2 transition-colors",
                  status === "done" &&
                    "border-accent bg-accent/15 text-accent",
                  status === "active" &&
                    "border-cta bg-cta text-white shadow-glow",
                  status === "pending" &&
                    "border-border bg-surface text-fg-faint",
                  selected && "ring-2 ring-magenta-bright/60 ring-offset-2 ring-offset-base",
                )}
              >
                {status === "done" ? (
                  <Check className="size-4" />
                ) : (
                  <Icon className="size-4" />
                )}
                {status === "active" && !reduced && (
                  <span className="absolute inset-0 animate-ping rounded-full bg-cta/40" />
                )}
              </span>
              <span
                className={cn(
                  "text-center text-[11px] leading-tight",
                  status === "pending" ? "text-fg-faint" : "text-fg",
                )}
              >
                {t(st.key)}
              </span>
            </button>
          </React.Fragment>
        );
      })}
    </div>
  );
}
