import type { Order, Inquiry, DemoUser, MyDemand } from "./types";

// ===== 演示初始数据（store 初始值；resetDemo 还原到此） =====

export const BUYER_USER: DemoUser = {
  name: "Demo Buyer · 演示买家",
  role: "demand",
  country: "KZ",
};

export const SELLER_USER: DemoUser = {
  name: "宁波恒丰塑胶制品",
  role: "supply",
  country: "CN",
  supplierId: "s1",
};

export const INITIAL_ORDERS: Order[] = [
  {
    id: "o1",
    title: "高精度注塑结构件 · 出口哈萨克斯坦",
    productId: "p1",
    supplierId: "s1",
    buyerCountry: "KZ",
    stage: "shipping",
    amount: "¥48.6万",
    qty: "120,000 件",
    createdAt: "2026-05-02",
    updatedAt: "2026-05-26",
  },
  {
    id: "o2",
    title: "IP66 LED 路灯 · 莫斯科项目",
    productId: "p2",
    supplierId: "s2",
    buyerCountry: "RU",
    stage: "quote",
    amount: "¥126万",
    qty: "2,000 套",
    createdAt: "2026-05-18",
    updatedAt: "2026-05-22",
  },
  {
    id: "o3",
    title: "全棉针织面料 · 塔什干长约",
    productId: "p4",
    supplierId: "s4",
    buyerCountry: "UZ",
    stage: "completed",
    amount: "¥72万",
    qty: "50,000 米",
    createdAt: "2026-03-10",
    updatedAt: "2026-04-28",
  },
  {
    id: "o4",
    title: "五金工具组套 · 迪拜海外仓",
    productId: "p5",
    supplierId: "s5",
    buyerCountry: "AE",
    stage: "settlement",
    amount: "¥31万",
    qty: "8,000 套",
    createdAt: "2026-05-10",
    updatedAt: "2026-05-24",
  },
];

export const INITIAL_INQUIRIES: Inquiry[] = [
  {
    id: "i1",
    productId: "p2",
    supplierId: "s2",
    buyerCountry: "KZ",
    qty: "500 套",
    targetPrice: "$60 / 套",
    message: "需要 IP66 防水路灯，含安装件，月度滚动采购。",
    status: "pending",
    createdAt: "2026-05-25",
    fromBuyer: true,
  },
  {
    id: "i2",
    productId: "p4",
    supplierId: "s4",
    buyerCountry: "KZ",
    qty: "10,000 米",
    message: "全棉针织面料，多色现货，看样。",
    status: "replied",
    createdAt: "2026-05-20",
    fromBuyer: true,
  },
  {
    id: "i3",
    productId: "p1",
    supplierId: "s1",
    buyerCountry: "RU",
    qty: "50,000 件",
    targetPrice: "¥3.2 / 件",
    message: "注塑结构件，可定制开模。",
    status: "pending",
    createdAt: "2026-05-24",
    fromBuyer: true,
  },
  {
    id: "i4",
    productId: "p7",
    supplierId: "s1",
    buyerCountry: "AE",
    qty: "20,000 个",
    message: "食品级保鲜容器，需 FDA 认证。",
    status: "pending",
    createdAt: "2026-05-23",
    fromBuyer: false,
  },
  {
    id: "i5",
    productId: "p17",
    supplierId: "s1",
    buyerCountry: "UZ",
    qty: "12,000 米",
    message: "PVC 给水管材，DN50-DN110。",
    status: "replied",
    createdAt: "2026-05-19",
    fromBuyer: false,
  },
];

export const INITIAL_FAVORITES: string[] = ["p2", "p9", "p13"];
export const INITIAL_FOLLOWS: string[] = ["s2", "s4"];
export const INITIAL_EVENTS: string[] = ["e1", "e6"];

export const INITIAL_DEMANDS: MyDemand[] = [
  {
    id: "d-my1",
    industry: "建材",
    country: "KZ",
    qty: "2 货柜/月",
    status: "open",
    createdAt: "2026-05-21",
  },
  {
    id: "d-my2",
    industry: "照明",
    country: "RU",
    qty: "5,000 套",
    status: "matched",
    createdAt: "2026-05-12",
  },
];
