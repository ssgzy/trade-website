import type { NewsBlock } from "@/lib/types";

/**
 * 富正文安全渲染：按结构化段落 type 渲染原生元素。
 * 不使用 dangerouslySetInnerHTML，杜绝注入。
 */
export function ArticleBody({ blocks }: { blocks?: NewsBlock[] }) {
  if (!blocks || blocks.length === 0) return null;
  return (
    <div className="space-y-4 leading-relaxed text-fg-muted">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "h2":
            return (
              <h2
                key={i}
                className="flex items-center gap-2 pt-2 text-lg font-bold text-fg"
              >
                <span className="h-4 w-1 rounded-pill bg-accent" />
                {b.text}
              </h2>
            );
          case "quote":
            return (
              <blockquote
                key={i}
                className="border-l-2 border-cta pl-4 italic text-fg"
              >
                {b.text}
              </blockquote>
            );
          case "ul":
            return (
              <ul key={i} className="list-disc space-y-1.5 pl-5">
                {b.items.map((it, j) => (
                  <li key={j}>{it}</li>
                ))}
              </ul>
            );
          case "p":
          default:
            return <p key={i}>{b.text}</p>;
        }
      })}
    </div>
  );
}
