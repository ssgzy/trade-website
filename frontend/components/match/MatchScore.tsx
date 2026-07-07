"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

/** 匹配度环形评分（品红，0–100）。 */
export function MatchScore({
  score,
  size = 60,
  className,
}: {
  score: number;
  size?: number;
  className?: string;
}) {
  const t = useTranslations("match");
  const r = (size - 8) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - score / 100);

  return (
    <div
      className={cn("relative shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--border)"
          strokeWidth={5}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--cta)"
          strokeWidth={5}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-sm font-bold text-fg">{score}%</span>
        <span className="text-[9px] leading-none text-fg-faint">
          {t("score")}
        </span>
      </div>
    </div>
  );
}
