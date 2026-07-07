// ============ 全局基础类型 ============

export type Role = "demand" | "supply"; // 默认 demand（买家）
export type Locale = "zh" | "ru" | "en"; // 默认 zh
export type Theme = "dark" | "light"; // 默认 dark

/** 国家所属区域分组（spec §8.1） */
export type Region =
  | "core"
  | "centralAsia"
  | "europe"
  | "caucasus"
  | "westAsia"
  | "seAsia"
  | "other"
  | "eastAsia";

/** 国家在平台中的供需角色 */
export type CountryRole = "demand" | "supply" | "both";

export interface Country {
  code: string; // ISO2
  nameZh: string;
  nameRu: string;
  nameEn: string;
  flag: string; // emoji
  region: Region;
  role: CountryRole;
  lat: number;
  lng: number;
  merchants: number;
}

// ============ 业务数据类型（spec §8.3，内容后续逐节填充） ============

/** 短视频分类（discover 顶部 Tab 过滤用） */
export type VideoCategory = "factory" | "line" | "test" | "live";

export interface Video {
  id: string;
  title: string;
  supplierId: string;
  country: string;
  industry: string;
  productId?: string;
  cover: string;
  src?: string;
  live?: boolean;
  category?: VideoCategory;
  likes?: number;
  liveViewers?: number;
}

export interface PriceTier {
  minQty: number;
  price: string;
}

export interface Product {
  id: string;
  title: string;
  priceRange: string;
  moq: string;
  supplierId: string;
  country: string;
  industry: string;
  hasVideo: boolean;
  cover: string;
  specs?: Record<string, string>;
  priceTiers?: PriceTier[];
}

export interface Supplier {
  id: string;
  name: string;
  country: string;
  verified: boolean;
  industries: string[];
  banner: string;
  rating?: number;
  since?: number;
  yearsExporting?: number;
  mainCategories?: string[];
}

/** 买家采购需求（/match 卖家态「需求找货」用） */
export interface Demand {
  id: string;
  country: string;
  industry: string;
  qty: string;
  budget: string;
  note: string;
}

export interface AgendaItem {
  date: string;
  time: string;
  topic: string;
}

export interface EventItem {
  id: string;
  title: string;
  city: string;
  country: string;
  start: string;
  end?: string;
  industry: string;
  status: "报名中" | "即将开始" | "已结束";
  lat: number;
  lng: number;
  organizer?: string;
  venue?: string;
  scale?: string;
  industries?: string[];
  agenda?: AgendaItem[];
  intro?: string;
  cover?: string;
}

/** 文章正文结构化段落（安全渲染，不注入 HTML） */
export type NewsBlock =
  | { type: "h2"; text: string }
  | { type: "p"; text: string }
  | { type: "quote"; text: string }
  | { type: "ul"; items: string[] };

export type NewsCategory = "公告" | "政策" | "资讯" | "活动";

export interface NewsItem {
  id: string;
  cat: NewsCategory;
  title: string;
  summary: string;
  date: string;
  top?: boolean;
  hot?: boolean;
  body?: NewsBlock[];
}

export interface Stats {
  countries: number;
  merchants: number;
  products: number;
  gmv: string;
  byCountry?: Record<string, number>;
  byIndustry: Record<string, number>;
}

/** 通知（铃铛用，spec §8.2） */
export type NotificationCategory =
  | "公告"
  | "政策"
  | "交易"
  | "展会"
  | "审核"
  | "活动";

export interface Notification {
  id: string;
  cat: NotificationCategory;
  title: string;
  time: string;
  unread: boolean;
  link?: string;
}

// ============ 交易 / 工作台（里程碑 8） ============

/** 订单 9 步状态机 */
export type OrderStage =
  | "inquiry" // 询盘
  | "quote" // 报价/议价
  | "contract" // 合同签署
  | "settlement" // 跨境结算
  | "consolidate" // 集货验货
  | "shipping" // 运输分拨
  | "customs" // 进出口通关
  | "insurance" // 保险
  | "completed"; // 完成

/** 四流时间线中的一步（由 stage 派生） */
export interface FlowStep {
  key: string;
  status: "done" | "active" | "pending";
  time?: string;
}

export type InquiryStatus = "pending" | "replied" | "converted" | "closed";

export interface Inquiry {
  id: string;
  productId?: string;
  supplierId: string;
  buyerCountry: string;
  qty: string;
  targetPrice?: string;
  message?: string;
  status: InquiryStatus;
  createdAt: string;
  /** 买家发起方（演示用：标记是「我发出的」还是「我收到的」由 role 视角决定） */
  fromBuyer?: boolean;
}

export interface Order {
  id: string;
  title: string;
  productId?: string;
  supplierId: string;
  buyerCountry: string;
  stage: OrderStage;
  amount: string;
  qty: string;
  createdAt: string;
  updatedAt: string;
}

/** 演示登录用户 */
export interface DemoUser {
  id?: string; // 后端 userId（真实登录后写入；demo 登录可空）
  name: string;
  role: Role;
  country: string;
  supplierId?: string; // 卖家绑定的供应商档案
  admin?: boolean; // 后端 role===ADMIN（管理端 /admin 守卫用）
}

/** 工作台采购需求（来自 /match RFQ，演示） */
export interface MyDemand {
  id: string;
  industry: string;
  country: string;
  qty: string;
  status: "open" | "matched" | "closed";
  createdAt: string;
}
