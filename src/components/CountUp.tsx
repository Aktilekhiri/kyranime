"use client";

import { useEffect, useRef } from "react";

/** Число «набегает» от прежнего значения до нового. Без JS и при reduced-motion показывается сразу итог. */
export function CountUp({ value, prefix = "" }: { value: number; prefix?: string }) {
  const el = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);
  useEffect(() => {
    const node = el.current;
    if (!node) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shown.current = value;
      return;
    }
    const from = shown.current;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min((now - t0) / 900, 1);
      shown.current = Math.round(from + (value - from) * (1 - Math.pow(1 - p, 3)));
      node.textContent = prefix + shown.current;
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, prefix]);
  return (
    <span ref={el}>
      {prefix}
      {value}
    </span>
  );
}
