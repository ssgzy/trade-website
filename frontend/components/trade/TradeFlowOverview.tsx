"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useReducedMotion } from "framer-motion";
import { StageBar } from "./StageBar";
import { STAGES } from "@/lib/orders";
import type { OrderStage } from "@/lib/types";

/** 顶部闭环总览（科普视图）：9 步 + 点击任一步弹「平台做什么」说明。 */
export function TradeFlowOverview({ stage }: { stage: OrderStage }) {
  const t = useTranslations("trade");
  const tStage = useTranslations("trade.stage");
  const tDesc = useTranslations("trade.stageDesc");
  const reduced = !!useReducedMotion();
  const [selected, setSelected] = React.useState<OrderStage>(stage);

  // 当前订单阶段变化时同步默认选中
  React.useEffect(() => setSelected(stage), [stage]);

  const selectedMeta = STAGES.find((s) => s.key === selected);
  const SelIcon = selectedMeta?.icon;

  return (
    <section className="rounded-lg border border-border bg-surface p-4 sm:p-5">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <span className="h-4 w-1 rounded-pill bg-accent" />
          {t("overviewTitle")}
        </h2>
        <span className="text-xs text-fg-faint">{t("overviewHint")}</span>
      </div>

      <div className="mt-3">
        <StageBar
          stage={stage}
          activeKey={selected}
          onStepClick={setSelected}
          reduced={reduced}
        />
      </div>

      {/* 选中步骤说明 */}
      <div className="mt-3 flex items-start gap-3 rounded-md border border-border bg-elevated/60 p-3">
        {SelIcon && (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-cta/15 text-magenta-bright">
            <SelIcon className="size-5" />
          </span>
        )}
        <div>
          <p className="text-sm font-semibold text-fg">{tStage(selected)}</p>
          <p className="mt-0.5 text-sm text-fg-muted">{tDesc(selected)}</p>
        </div>
      </div>
    </section>
  );
}
