"use client";

import { useEffect, useRef, useState } from "react";

const COLLAPSED = 96; // ≈ 4 строки

/** Длинный текст сворачивается до 4 строк и плавно раскрывается. Повторное нажатие посреди анимации разворачивает её обратно. */
export function ExpandText({ text, more, less, className = "" }: { text: string; more: string; less: string; className?: string }) {
  const box = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [full, setFull] = useState(0);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setFull(el.scrollHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [text]);

  const long = full > COLLAPSED + 8;
  return (
    <div className={className}>
      <div className="relative">
        <p ref={box} className="overflow-hidden transition-[max-height] duration-300 ease-out" style={long ? { maxHeight: open ? full : COLLAPSED } : undefined}>
          {text}
        </p>
        {long && (
          <span
            aria-hidden
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-ink to-transparent transition-opacity duration-300 ${open ? "opacity-0" : "opacity-100"}`}
          />
        )}
      </div>
      {long && (
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="mt-1 text-sm font-semibold text-neon transition active:scale-95">
          {open ? less : more}
        </button>
      )}
    </div>
  );
}
