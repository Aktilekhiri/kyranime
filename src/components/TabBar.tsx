"use client";

import { useEffect, useRef, useState } from "react";

/** Панель вкладок с «бегунком»: линия плавно переезжает под выбранную вкладку. */
export function TabBar({
  items,
  active,
  onChange,
  over,
}: {
  items: { key: string; label: React.ReactNode }[];
  active: string;
  onChange: (key: string) => void;
  over?: string | null;
}) {
  const box = useRef<HTMLDivElement>(null);
  const btns = useRef<Record<string, HTMLButtonElement | null>>({});
  const [bar, setBar] = useState<{ x: number; w: number } | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const measure = () => {
      const el = btns.current[active];
      if (el) setBar({ x: el.offsetLeft, w: el.offsetWidth });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (box.current) ro.observe(box.current);
    Object.values(btns.current).forEach((b) => b && ro.observe(b));
    return () => ro.disconnect();
  }, [active, items]);

  // Первый показ — без анимации, чтобы линия не «ехала» с нуля
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // Выбранная вкладка плавно докручивается к центру (только внутри самой панели)
  useEffect(() => {
    const el = btns.current[active];
    const c = box.current;
    if (el && c && c.scrollWidth > c.clientWidth) c.scrollTo({ left: el.offsetLeft - (c.clientWidth - el.offsetWidth) / 2, behavior: "smooth" });
  }, [active]);

  return (
    <div ref={box} role="tablist" className="relative -mx-4 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      {items.map((it) => (
        <button
          key={it.key}
          ref={(el) => {
            btns.current[it.key] = el;
          }}
          type="button"
          role="tab"
          data-drop={it.key}
          aria-selected={it.key === active}
          onClick={() => onChange(it.key)}
          className={`shrink-0 px-4 py-2.5 text-base font-semibold transition active:scale-95 ${it.key === active ? "text-snow" : "text-snow-dim hover:text-snow"} ${over === it.key ? "rounded-lg bg-neon/15 text-neon" : ""}`}
        >
          {it.label}
        </button>
      ))}
      {bar && (
        <span
          aria-hidden
          className={`pointer-events-none absolute bottom-0 left-0 h-0.5 rounded-full bg-neon ${ready ? "transition-[transform,width] duration-300 ease-out" : ""}`}
          style={{ width: bar.w, transform: `translateX(${bar.x}px)` }}
        />
      )}
    </div>
  );
}

/** Куда ехать панели: вперёд по списку вкладок — справа, назад — слева. */
export function useSlideClass(keys: string[], active: string) {
  const prev = useRef(active);
  const cls = useRef("");
  if (prev.current !== active) {
    cls.current = keys.indexOf(active) > keys.indexOf(prev.current) ? "slide-r" : "slide-l";
    prev.current = active;
  }
  return cls.current;
}
