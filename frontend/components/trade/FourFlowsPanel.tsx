"use client";

import { useTranslations } from "next-intl";
import { Check } from "lucide-react";
import { buildFlows, FLOW_KEYS, type FlowKey } from "@/lib/orders";
import type { Order, FlowStep } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * 🔑 四流合一面板：订单流 / 资金流 / 物流 / 合同流 四条竖向时间线。
 * done ✓(金) / active •(品红脉冲) / pending ○(灰)。移动端横滑，桌面四列。
 */
export function FourFlowsPanel({ order }: { order: Order }) {
  const t = useTranslations("trade.flow");
  const flows = buildFlows(order);

  return (
    <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2 lg:grid lg:grid-cols-4 lg:overflow-visible">
      {FLOW_KEYS.map((flow) => (
        <div
          key={flow}
          className="min-w-[240px] shrink-0 snap-start rounded-lg border border-border bg-surface p-4 lg:min-w-0"
        >
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <span className="h-3.5 w-1 rounded-pill bg-accent" />
            {t(flow)}
          </h3>
          <FlowTimeline flow={flow} steps={flows[flow]} />
        </div>
      ))}
    </div>
  );
}

function FlowTimeline({ flow, steps }: { flow: FlowKey; steps: FlowStep[] }) {
  const t = useTranslations(`trade.flowStep.${flow}`);
  return (
    <ol>
      {steps.map((step, i) => {
        const last = i === steps.length - 1;
        return (
          <li key={step.key} className="relative flex gap-3 pb-4 last:pb-0">
            {!last && (
              <span
                className={cn(
                  "absolute left-[11px] top-6 h-[calc(100%-1rem)] w-px",
                  step.status === "done" ? "bg-accent/50" : "bg-border",
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border-2",
                step.status === "done" &&
                  "border-accent bg-accent/15 text-accent",
                step.status === "active" && "border-cta bg-cta text-white",
                step.status === "pending" &&
                  "border-border bg-surface text-fg-faint",
              )}
            >
              {step.status === "done" ? (
                <Check className="size-3.5" />
              ) : (
                <span
                  className={cn(
                    "size-2 rounded-full",
                    step.status === "active"
                      ? "animate-pulse bg-white"
                      : "bg-fg-faint",
                  )}
                />
              )}
            </span>
            <div className="min-w-0">
              <p
                className={cn(
                  "text-sm",
                  step.status === "pending"
                    ? "text-fg-faint"
                    : "font-medium text-fg",
                )}
              >
                {t(step.key)}
              </p>
              {step.time && (
                <p className="text-xs text-fg-faint">{step.time}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
