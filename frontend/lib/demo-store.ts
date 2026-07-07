import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Order, Inquiry, MyDemand } from "./types";
import { nextStage } from "./orders";
import { getProduct } from "./catalog";
import {
  INITIAL_ORDERS,
  INITIAL_INQUIRIES,
  INITIAL_FAVORITES,
  INITIAL_FOLLOWS,
  INITIAL_EVENTS,
  INITIAL_DEMANDS,
} from "./demo-data";

const TODAY = "2026-05-30";

interface DemoState {
  orders: Order[];
  inquiries: Inquiry[];
  favorites: string[];
  follows: string[];
  registeredEvents: string[];
  myDemands: MyDemand[];

  advanceOrder: (id: string) => void;
  replyInquiry: (id: string) => void;
  /** 询盘转订单，返回新订单 id（用于跳转 /trade?order=）。 */
  convertInquiryToOrder: (id: string) => string | null;
  addInquiry: (
    payload: Omit<Inquiry, "id" | "status" | "createdAt" | "fromBuyer">,
  ) => void;
  toggleFavorite: (id: string) => void;
  toggleFollow: (id: string) => void;
  registerEvent: (id: string) => void;
  resetDemo: () => void;
}

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}`;
}

function toggle(arr: string[], v: string): string[] {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}

export const useDemoStore = create<DemoState>()(
  persist(
    (set, get) => ({
      orders: INITIAL_ORDERS,
      inquiries: INITIAL_INQUIRIES,
      favorites: INITIAL_FAVORITES,
      follows: INITIAL_FOLLOWS,
      registeredEvents: INITIAL_EVENTS,
      myDemands: INITIAL_DEMANDS,

      advanceOrder: (id) =>
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === id
              ? { ...o, stage: nextStage(o.stage), updatedAt: TODAY }
              : o,
          ),
        })),

      replyInquiry: (id) =>
        set((s) => ({
          inquiries: s.inquiries.map((q) =>
            q.id === id ? { ...q, status: "replied" } : q,
          ),
        })),

      convertInquiryToOrder: (id) => {
        const q = get().inquiries.find((x) => x.id === id);
        if (!q) return null;
        const product = q.productId ? getProduct(q.productId) : undefined;
        const orderId = uid("o");
        const order: Order = {
          id: orderId,
          title: product?.title ?? "新订单",
          productId: q.productId,
          supplierId: q.supplierId,
          buyerCountry: q.buyerCountry,
          stage: "quote",
          amount: q.targetPrice ?? "待报价",
          qty: q.qty,
          createdAt: TODAY,
          updatedAt: TODAY,
        };
        set((s) => ({
          orders: [order, ...s.orders],
          inquiries: s.inquiries.map((x) =>
            x.id === id ? { ...x, status: "converted" } : x,
          ),
        }));
        return orderId;
      },

      addInquiry: (payload) =>
        set((s) => ({
          inquiries: [
            {
              ...payload,
              id: uid("i"),
              status: "pending",
              createdAt: TODAY,
              fromBuyer: true,
            },
            ...s.inquiries,
          ],
        })),

      toggleFavorite: (id) =>
        set((s) => ({ favorites: toggle(s.favorites, id) })),
      toggleFollow: (id) => set((s) => ({ follows: toggle(s.follows, id) })),
      registerEvent: (id) =>
        set((s) => ({
          registeredEvents: s.registeredEvents.includes(id)
            ? s.registeredEvents
            : [...s.registeredEvents, id],
        })),

      resetDemo: () =>
        set({
          orders: INITIAL_ORDERS,
          inquiries: INITIAL_INQUIRIES,
          favorites: INITIAL_FAVORITES,
          follows: INITIAL_FOLLOWS,
          registeredEvents: INITIAL_EVENTS,
          myDemands: INITIAL_DEMANDS,
        }),
    }),
    { name: "eurasia-demo-store" },
  ),
);
