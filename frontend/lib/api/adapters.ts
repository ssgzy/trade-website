import type {
  DemoUser,
  EventItem,
  Inquiry,
  InquiryStatus,
  NewsBlock,
  NewsCategory,
  NewsItem,
  Notification,
  NotificationCategory,
  Order,
  OrderStage,
  Product,
  Role,
  Supplier,
  Video,
  VideoCategory,
} from "@/lib/types";
import type {
  ArticleDto,
  EventDto,
  InquiryDto,
  NotificationDto,
  OrderDto,
  ProductDto,
  SupplierDto,
  UserDto,
  VideoDto,
} from "./types";

/**
 * 后端 DTO → 现有前端类型（lib/types.ts）。
 * 把英文枚举/字段名（countryCode/startDate/category）转回前端期望的中文/小写形态，
 * 使页面与组件渲染逻辑零改动。
 */

const VIDEO_CAT: Record<string, VideoCategory> = {
  FACTORY: "factory",
  LINE: "line",
  TEST: "test",
  LIVE: "live",
};

const EVENT_STATUS: Record<string, EventItem["status"]> = {
  OPEN: "报名中",
  SOON: "即将开始",
  ENDED: "已结束",
};

const ARTICLE_CAT: Record<string, NewsCategory> = {
  ANNOUNCEMENT: "公告",
  POLICY: "政策",
  NEWS: "资讯",
  ACTIVITY: "活动",
};

export function toProduct(d: ProductDto): Product {
  return {
    id: d.id,
    title: d.title,
    priceRange: d.priceRange ?? "",
    moq: d.moq ?? "",
    supplierId: d.supplierId ?? "",
    country: d.countryCode ?? "",
    industry: d.industry ?? "",
    hasVideo: d.hasVideo,
    cover: d.cover ?? "",
    specs: d.specs ?? undefined,
    priceTiers: d.priceTiers ?? undefined,
  };
}

export function toSupplier(d: SupplierDto): Supplier {
  return {
    id: d.id,
    name: d.name,
    country: d.countryCode ?? "",
    verified: d.verified,
    industries: d.industries ?? [],
    banner: d.banner ?? "",
    rating: d.rating ?? undefined,
    since: d.since ?? undefined,
  };
}

export function toVideo(d: VideoDto): Video {
  return {
    id: d.id,
    title: d.title,
    supplierId: d.supplierId ?? "",
    country: d.countryCode ?? "",
    industry: d.industry ?? "",
    productId: d.productId ?? undefined,
    cover: d.cover ?? "",
    src: d.src ?? undefined,
    live: d.live,
    category: d.category ? VIDEO_CAT[d.category] : undefined,
    likes: d.likes,
    liveViewers: d.liveViewers ?? undefined,
  };
}

export function toEvent(d: EventDto): EventItem {
  return {
    id: d.id,
    title: d.title,
    city: d.city ?? "",
    country: d.countryCode ?? "",
    start: d.startDate ?? "",
    end: d.endDate ?? undefined,
    industry: d.industry ?? "",
    status: d.status ? EVENT_STATUS[d.status] : "报名中",
    lat: d.lat ?? 0,
    lng: d.lng ?? 0,
    organizer: d.organizer ?? undefined,
    venue: d.venue ?? undefined,
    scale: d.scale ?? undefined,
    industries: d.industries ?? undefined,
    agenda: d.agenda ?? undefined,
    intro: d.intro ?? undefined,
    cover: d.cover ?? undefined,
  };
}

export function toNews(d: ArticleDto): NewsItem {
  return {
    id: d.id,
    cat: d.category ? ARTICLE_CAT[d.category] : "资讯",
    title: d.title,
    summary: d.summary ?? "",
    date: d.date ?? "",
    top: d.top || undefined,
    hot: d.hot || undefined,
    body: (d.body as NewsBlock[] | null) ?? undefined,
  };
}

// ===== 交易 / 账户（批次2）=====

/** 后端角色 → 前端 demand/supply（ADMIN 暂归 demand，管理端 UI 阶段4）。 */
function toRole(role: string | null): Role {
  return role === "SELLER" ? "supply" : "demand";
}

const INQUIRY_STATUS: Record<string, InquiryStatus> = {
  PENDING: "pending",
  REPLIED: "replied",
  CONVERTED: "converted",
  CLOSED: "closed",
};

/** 后端 UserDto → 前端 DemoUser（supplierId 由调用方在登录后解析后补）。 */
export function toDemoUser(d: UserDto, supplierId?: string): DemoUser {
  return {
    id: d.id,
    name: d.name ?? d.email,
    role: toRole(d.role),
    country: d.countryCode ?? "",
    supplierId,
    admin: d.role === "ADMIN",
  };
}

export function toInquiry(d: InquiryDto, fromBuyer?: boolean): Inquiry {
  return {
    id: d.id,
    productId: d.productId ?? undefined,
    supplierId: d.supplierId ?? "",
    buyerCountry: d.buyerCountry ?? "",
    qty: d.qty ?? "",
    targetPrice: d.targetPrice ?? undefined,
    message: d.message ?? undefined,
    status: d.status ? INQUIRY_STATUS[d.status] : "pending",
    createdAt: (d.createdAt ?? "").slice(0, 10),
    fromBuyer,
  };
}

/** stage 大写→小写（与前端 OrderStage 一致）。 */
function toStage(stage: string | null): OrderStage {
  return (stage ?? "INQUIRY").toLowerCase() as OrderStage;
}

export function toOrder(d: OrderDto): Order {
  const created = (d.createdAt ?? "").slice(0, 10);
  return {
    id: d.id,
    title: d.title,
    productId: d.productId ?? undefined,
    supplierId: d.supplierId ?? "",
    buyerCountry: d.buyerCountry ?? "",
    stage: toStage(d.stage),
    amount: d.amount ?? "",
    qty: d.qty ?? "",
    createdAt: created,
    updatedAt: created,
  };
}

const NOTIF_CAT: Record<string, NotificationCategory> = {
  ANNOUNCEMENT: "公告",
  POLICY: "政策",
  TRADE: "交易",
  EVENT: "展会",
  AUDIT: "审核",
  ACTIVITY: "活动",
};

export function toNotification(d: NotificationDto): Notification {
  return {
    id: d.id,
    cat: d.category ? NOTIF_CAT[d.category] : "公告",
    title: d.title,
    time: (d.time ?? "").slice(0, 10),
    unread: !d.read,
    link: d.link ?? undefined,
  };
}
