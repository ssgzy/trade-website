"use client";

import * as React from "react";

/**
 * 自动聚焦：观察 feed 滚动容器内带 data-vid 的子项，
 * 选「在视口内 intersectionRatio 最高且 ≥ 阈值」的那条为 activeId。
 * 列表变化（idsKey 变）时重建观察。
 *
 * @param rootRef  滚动容器 ref（作为 IO 的 root）
 * @param idsKey   当前列表 id 序列的字符串（变化时重建）
 */
export function useActiveVideo(
  rootRef: React.RefObject<HTMLElement | null>,
  idsKey: string,
  threshold = 0.6,
): string | null {
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const ratios = React.useRef<Map<string, number>>(new Map());

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    ratios.current.clear();
    const items = Array.from(
      root.querySelectorAll<HTMLElement>("[data-vid]"),
    );
    if (items.length === 0) return;

    // 初始默认聚焦第一条，避免空窗
    setActiveId((prev) => prev ?? items[0].dataset.vid ?? null);

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const id = (e.target as HTMLElement).dataset.vid;
          if (id) ratios.current.set(id, e.isIntersecting ? e.intersectionRatio : 0);
        }
        let best: string | null = null;
        let bestRatio = threshold;
        ratios.current.forEach((r, id) => {
          if (r >= bestRatio) {
            bestRatio = r;
            best = id;
          }
        });
        if (best) setActiveId(best);
      },
      { root, threshold: [0, 0.25, 0.5, 0.6, 0.75, 0.9, 1] },
    );

    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // idsKey 变化时重建观察
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rootRef, idsKey, threshold]);

  return activeId;
}
