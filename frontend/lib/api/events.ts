import type { EventItem } from "@/lib/types";
import { events } from "@/lib/data";
import { toEvent } from "./adapters";
import { apiGet, type PageResponse } from "./http";
import type { EventDto } from "./types";

export async function listEvents(): Promise<EventItem[]> {
  try {
    const page = await apiGet<PageResponse<EventDto>>("/api/events", { size: 500 });
    return page.content.map(toEvent);
  } catch {
    return events;
  }
}

export async function getEvent(id: string): Promise<EventItem> {
  try {
    const dto = await apiGet<EventDto>(`/api/events/${id}`);
    return toEvent(dto);
  } catch {
    const event = events.find((item) => item.id === id);
    if (!event) throw new Error("Event not found");
    return event;
  }
}
