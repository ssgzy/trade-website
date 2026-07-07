import {
  MessageSquare,
  FileText,
  FileSignature,
  Wallet,
  PackageCheck,
  Truck,
  Stamp,
  ShieldCheck,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";
import type { OrderStage, FlowStep, Order } from "./types";

// ===== 订单 9 步状态机（两页共用，纯前端） =====

export interface StageMeta {
  key: OrderStage;
  icon: LucideIcon;
}

/** 顺序 + 图标；label/desc 走 i18n（trade.stage.* / trade.stageDesc.*）。 */
export const STAGES: StageMeta[] = [
  { key: "inquiry", icon: MessageSquare },
  { key: "quote", icon: FileText },
  { key: "contract", icon: FileSignature },
  { key: "settlement", icon: Wallet },
  { key: "consolidate", icon: PackageCheck },
  { key: "shipping", icon: Truck },
  { key: "customs", icon: Stamp },
  { key: "insurance", icon: ShieldCheck },
  { key: "completed", icon: CheckCircle2 },
];

export const STAGE_ORDER: OrderStage[] = STAGES.map((s) => s.key);

export function stageIndex(stage: OrderStage): number {
  return STAGE_ORDER.indexOf(stage);
}

export function nextStage(stage: OrderStage): OrderStage {
  const i = stageIndex(stage);
  return i < 0 || i >= STAGE_ORDER.length - 1 ? stage : STAGE_ORDER[i + 1];
}

export function isLastStage(stage: OrderStage): boolean {
  return stage === "completed";
}

/** 进度 0–100。 */
export function progress(stage: OrderStage): number {
  return Math.round((stageIndex(stage) / (STAGE_ORDER.length - 1)) * 100);
}

// ===== 四流时间线：由 stage 派生（不存储不手改，推进自动一致） =====

interface FlowDef {
  key: string;
  stage: OrderStage; // 关联的阶段
}

/** 四流各自的步骤 → 关联阶段。label 走 i18n（trade.flowStep.<flow>.<key>）。 */
export const FLOW_DEFS: Record<
  "order" | "funds" | "logistics" | "contract",
  FlowDef[]
> = {
  order: [
    { key: "placed", stage: "inquiry" },
    { key: "quoted", stage: "quote" },
    { key: "confirmed", stage: "contract" },
    { key: "done", stage: "completed" },
  ],
  funds: [
    { key: "deposit", stage: "settlement" },
    { key: "escrow", stage: "shipping" },
    { key: "balance", stage: "completed" },
  ],
  logistics: [
    { key: "consolidate", stage: "consolidate" },
    { key: "shipping", stage: "shipping" },
    { key: "customs", stage: "customs" },
  ],
  contract: [
    { key: "signed", stage: "contract" },
    { key: "insured", stage: "insurance" },
  ],
};

export type FlowKey = keyof typeof FLOW_DEFS;
export const FLOW_KEYS: FlowKey[] = ["order", "funds", "logistics", "contract"];

function addDays(date: string, days: number): string {
  const d = new Date(date + "T00:00:00");
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function stepsFor(defs: FlowDef[], order: Order): FlowStep[] {
  const cur = stageIndex(order.stage);
  return defs.map((def) => {
    const si = stageIndex(def.stage);
    const status: FlowStep["status"] =
      si < cur ? "done" : si === cur ? "active" : "pending";
    return {
      key: def.key,
      status,
      // done/active 给一个推导的时间（基于创建日 + 阶段序号）
      time: status === "pending" ? undefined : addDays(order.createdAt, si),
    };
  });
}

/** 由订单当前 stage 计算四流时间线。 */
export function buildFlows(order: Order): Record<FlowKey, FlowStep[]> {
  return {
    order: stepsFor(FLOW_DEFS.order, order),
    funds: stepsFor(FLOW_DEFS.funds, order),
    logistics: stepsFor(FLOW_DEFS.logistics, order),
    contract: stepsFor(FLOW_DEFS.contract, order),
  };
}
