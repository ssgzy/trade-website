import videosData from "@/data/videos.json";
import suppliersData from "@/data/suppliers.json";
import productsData from "@/data/products.json";
import demandsData from "@/data/demands.json";
import eventsData from "@/data/events.json";
import newsData from "@/data/news.json";
import notificationsData from "@/data/notifications.json";
import statsData from "@/data/stats.json";
import type {
  Video,
  Supplier,
  Product,
  Demand,
  EventItem,
  NewsItem,
  Notification,
  Stats,
} from "./types";
import { findCountry } from "./countries";

export const videos = videosData as Video[];
export const suppliers = suppliersData as Supplier[];
export const products = productsData as unknown as Product[];
export const demands = demandsData as Demand[];
export const events = eventsData as EventItem[];
export const news = newsData as unknown as NewsItem[];
export const notifications = notificationsData as Notification[];
export const stats = statsData as Stats;

export function getSupplier(id: string): Supplier | undefined {
  return suppliers.find((s) => s.id === id);
}

export function getProduct(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export function getVideo(id: string): Video | undefined {
  return videos.find((v) => v.id === id);
}

/** 视频 + 其供应商 + 国家（视频卡显示用）。 */
export interface VideoWithMeta {
  video: Video;
  supplier?: Supplier;
}
export function videosWithMeta(): VideoWithMeta[] {
  return videos.map((video) => ({
    video,
    supplier: getSupplier(video.supplierId),
  }));
}

/** 展会按开始日期升序，取前 n。 */
export function upcomingEvents(n = 3): EventItem[] {
  return [...events]
    .sort((a, b) => a.start.localeCompare(b.start))
    .slice(0, n);
}

/** 资讯按日期降序，置顶优先，取前 n。 */
export function latestNews(n = 3): NewsItem[] {
  return [...news]
    .sort((a, b) => {
      if (!!a.top !== !!b.top) return a.top ? -1 : 1;
      return b.date.localeCompare(a.date);
    })
    .slice(0, n);
}

export { findCountry };
