import { cn } from "@/lib/utils";

/** 统一卡壳：半透明深色面板 + 金色标题竖条 + 淡边 + 轻外发光。 */
export function DashCard({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border border-white/10 bg-white/[0.045] p-3 shadow-[0_0_24px_rgba(85,199,181,0.08)] backdrop-blur-sm transition-shadow hover:border-white/15 hover:shadow-[0_0_28px_rgba(85,199,181,0.14)]",
        className,
      )}
    >
      <div className="mb-2 flex items-center gap-2">
        <span className="h-3.5 w-1 rounded-pill bg-accent" />
        <h3 className="text-sm font-semibold text-fg">{title}</h3>
      </div>
      {children}
    </div>
  );
}
