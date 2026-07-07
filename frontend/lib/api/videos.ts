import type { Video } from "@/lib/types";
import { videos } from "@/lib/data";
import { toVideo } from "./adapters";
import { apiGet, type PageResponse } from "./http";
import type { VideoDto } from "./types";

export interface VideoListParams {
  category?: string; // 后端枚举大写：FACTORY/LINE/TEST/LIVE
  country?: string;
  live?: boolean;
}

export async function listVideos(params: VideoListParams = {}): Promise<Video[]> {
  try {
    const page = await apiGet<PageResponse<VideoDto>>("/api/videos", { ...params, size: 500 });
    return page.content.map(toVideo);
  } catch {
    return videos.filter((video) => {
      if (params.category && video.category !== params.category.toLowerCase()) return false;
      if (params.country && video.country !== params.country) return false;
      if (params.live !== undefined && !!video.live !== params.live) return false;
      return true;
    });
  }
}
