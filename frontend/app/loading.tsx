import { Container } from "@/components/common/Container";

/**
 * 路由级加载骨架（服务端取数等待时显示，复用 animate-pulse 风格）。
 * 仅在 await 数据的页面出现；纯客户端页面不触发。
 */
export default function Loading() {
  return (
    <Container className="py-10 sm:py-14">
      <div className="h-8 w-56 animate-pulse rounded bg-elevated" />
      <div className="mt-3 h-4 w-80 max-w-full animate-pulse rounded bg-elevated" />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="card-elev p-5">
            <div className="aspect-video w-full animate-pulse rounded-md bg-elevated" />
            <div className="mt-4 h-4 w-3/4 animate-pulse rounded bg-elevated" />
            <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-elevated" />
          </div>
        ))}
      </div>
    </Container>
  );
}
