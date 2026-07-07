import { notFound } from "next/navigation";
import { EventDetail } from "@/components/events/EventDetail";
import { ApiError, getEvent, listEvents } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  try {
    const event = await getEvent(id);
    return { title: event.title };
  } catch {
    return { title: "展会详情" };
  }
}

export default async function EventItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let event;
  try {
    event = await getEvent(id);
  } catch (e) {
    if (e instanceof ApiError && e.code === 404) notFound();
    throw e;
  }

  // 相关展会：同行业或同国，排除自身，取 3
  const all = await listEvents().catch(() => []);
  const related = all
    .filter((x) => x.id !== event.id && (x.industry === event.industry || x.country === event.country))
    .slice(0, 3);

  return <EventDetail event={event} related={related} />;
}
