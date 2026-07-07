import { EventsBrowser } from "@/components/events/EventsBrowser";
import { listEvents } from "@/lib/api";

export const metadata = { title: "展会会议" };
export const dynamic = "force-dynamic";

// 展会会议列表（CFP 风）。数据来自后端，客户端继续本地筛选/视图切换。
export default async function EventsPage() {
  const events = await listEvents();
  return <EventsBrowser events={events} />;
}
