import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/** 金色信用星（0–5，支持半星视觉）。 */
export function Rating({
  value,
  className,
  showValue = true,
}: {
  value: number;
  className?: string;
  showValue?: boolean;
}) {
  const full = Math.round(value);
  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      <span className="flex">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={cn(
              "size-3.5",
              i < full ? "fill-accent text-accent" : "text-fg-faint",
            )}
          />
        ))}
      </span>
      {showValue && (
        <span className="text-xs font-medium text-accent">
          {value.toFixed(1)}
        </span>
      )}
    </span>
  );
}
