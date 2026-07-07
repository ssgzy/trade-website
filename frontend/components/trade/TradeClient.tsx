"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useReducedMotion } from "framer-motion";
import { ArrowRight, RotateCcw, CheckCircle2 } from "lucide-react";
import { Container } from "@/components/common/Container";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/market/EmptyState";
import { toast } from "@/components/ui/toast";
import { TradeFlowOverview } from "./TradeFlowOverview";
import { StageBar } from "./StageBar";
import { FourFlowsPanel } from "./FourFlowsPanel";
import { OrderInfoCard } from "./OrderInfoCard";
import { LoginGate } from "@/components/common/LoginGate";
import { useAppStore } from "@/lib/store";
import { advanceOrder as apiAdvance, listOrders } from "@/lib/api";
import { isLastStage, nextStage, progress } from "@/lib/orders";
import type { Order } from "@/lib/types";

export function TradeClient({ initialOrderId }: { initialOrderId?: string }) {
  const t = useTranslations("trade");
  const tStage = useTranslations("trade.stage");
  const role = useAppStore((s) => s.role);
  const currentUser = useAppStore((s) => s.currentUser);
  const reduced = !!useReducedMotion();

  // 水合门控：挂载前显骨架，避免登录态不一致
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  // 我的订单（按 token 角色 scope）
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [selectedId, setSelectedId] = React.useState<string | null>(
    initialOrderId ?? null,
  );
  const [advancing, setAdvancing] = React.useState(false);

  const loggedIn = !!currentUser;

  const reload = React.useCallback(() => {
    if (!loggedIn) {
      setLoading(false);
      return;
    }
    setLoading(true);
    listOrders()
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [loggedIn]);

  React.useEffect(() => {
    if (mounted) reload();
  }, [mounted, reload]);

  if (!mounted || loading) return <TradeSkeleton />;
  if (!loggedIn) return <LoginGate />;

  if (orders.length === 0) {
    return (
      <Container className="py-8">
        <Header t={t} />
        <div className="mt-6">
          <EmptyState
            title={t("empty.title")}
            desc={t("empty.desc")}
            action={
              <Button asChild size="md">
                <Link href="/market">{t("empty.cta")}</Link>
              </Button>
            }
          />
        </div>
      </Container>
    );
  }

  const order =
    orders.find((o) => o.id === selectedId) ??
    orders.find((o) => o.stage !== "completed") ??
    orders[0];

  const done = isLastStage(order.stage);
  const advanceLabel =
    role === "demand" ? t("advanceBuyer") : t("advanceSeller");

  // 推进：POST /api/orders/{id}/advance → 用返回订单更新本地态（四流由 stage 自动刷新）
  const onAdvance = async () => {
    if (done || advancing) return;
    const next = nextStage(order.stage);
    setAdvancing(true);
    try {
      const updated = await apiAdvance(order.id);
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      toast(t("advanced", { stage: tStage(next) }), "success");
    } catch {
      // http 层已统一 toast（403/网络）；401 已跳转
    } finally {
      setAdvancing(false);
    }
  };

  return (
    <Container className="py-8">
      <Header t={t} />

      <div className="mt-6 space-y-6">
        <TradeFlowOverview stage={order.stage} />

        {/* 订单详情 */}
        <section className="rounded-lg border border-border bg-surface p-4 sm:p-5">
          {/* 选单 + 操作 */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <select
              value={order.id}
              onChange={(e) => setSelectedId(e.target.value)}
              aria-label={t("selectOrder")}
              className="h-10 max-w-full rounded-md border border-border bg-base px-3 text-sm text-fg focus:outline-none"
            >
              {orders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.title} · {tStage(o.stage)}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2">
              {done ? (
                <span className="inline-flex items-center gap-1.5 rounded-pill bg-accent/15 px-3 py-2 text-sm font-medium text-accent">
                  <CheckCircle2 className="size-4" />
                  {t("completed")}
                </span>
              ) : (
                <Button size="md" onClick={onAdvance} disabled={advancing}>
                  {advanceLabel}
                  <ArrowRight className="size-4" />
                </Button>
              )}
              <Button
                variant="outline"
                size="md"
                onClick={() => reload()}
                aria-label={t("refresh")}
              >
                <RotateCcw className="size-4" />
                <span className="hidden sm:inline">{t("refresh")}</span>
              </Button>
            </div>
          </div>

          {/* 进度 + 状态机条 */}
          <div className="mt-4">
            <div className="mb-2 flex items-center justify-between text-xs text-fg-muted">
              <span>{t("progress")}</span>
              <span className="font-medium text-accent">
                {progress(order.stage)}%
              </span>
            </div>
            <div className="mb-4 h-1.5 overflow-hidden rounded-pill bg-border">
              <div
                className="h-full rounded-pill bg-cta transition-all duration-300"
                style={{ width: `${progress(order.stage)}%` }}
              />
            </div>
            <StageBar stage={order.stage} reduced={reduced} />
          </div>
        </section>

        {/* 四流 + 信息 */}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <FourFlowsPanel order={order} />
          <OrderInfoCard order={order} />
        </div>
      </div>
    </Container>
  );
}

function Header({ t }: { t: (k: string) => string }) {
  return (
    <header>
      <h1 className="text-2xl font-bold sm:text-3xl">{t("title")}</h1>
      <p className="mt-2 text-fg-muted">{t("subtitle")}</p>
    </header>
  );
}

function TradeSkeleton() {
  return (
    <Container className="py-8">
      <div className="h-8 w-48 animate-pulse rounded bg-elevated" />
      <div className="mt-2 h-4 w-72 animate-pulse rounded bg-elevated" />
      <div className="mt-6 h-40 animate-pulse rounded-lg border border-border bg-surface" />
      <div className="mt-6 h-36 animate-pulse rounded-lg border border-border bg-surface" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="h-64 animate-pulse rounded-lg border border-border bg-surface" />
        <div className="h-64 animate-pulse rounded-lg border border-border bg-surface" />
      </div>
    </Container>
  );
}
