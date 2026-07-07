"use client";

import * as React from "react";
import { useReducedMotion } from "framer-motion";

/**
 * 数字滚动：进入视口时触发一次（IntersectionObserver），rAF 缓动到目标值。
 * prefers-reduced-motion 时直接返回终值。
 * 返回 [ref, value]：把 ref 挂到要观察的元素上。
 */
export function useCountUp(
  target: number,
  { duration = 1600 }: { duration?: number } = {},
): [React.RefObject<HTMLSpanElement | null>, number] {
  const ref = React.useRef<HTMLSpanElement | null>(null);
  const reduced = useReducedMotion();
  const [value, setValue] = React.useState(0);
  const started = React.useRef(false);

  React.useEffect(() => {
    if (started.current) return;
    const el = ref.current;
    if (!el) return;

    if (reduced) {
      setValue(target);
      started.current = true;
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || started.current) return;
        started.current = true;
        io.disconnect();

        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min((now - start) / duration, 1);
          // easeOutCubic
          const eased = 1 - Math.pow(1 - t, 3);
          setValue(Math.round(target * eased));
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [target, duration, reduced]);

  return [ref, value];
}
