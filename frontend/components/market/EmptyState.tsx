import { PackageOpen } from "lucide-react";

/** 空态。 */
export function EmptyState({
  title,
  desc,
  action,
}: {
  title: string;
  desc?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-20 text-center">
      <PackageOpen className="size-10 text-fg-faint" />
      <p className="mt-4 font-semibold text-fg">{title}</p>
      {desc && <p className="mt-1 max-w-sm text-sm text-fg-muted">{desc}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
