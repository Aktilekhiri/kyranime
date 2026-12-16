"use client";

import { useRef } from "react";

/** Кнопка слегка тянется за курсором (только мышь). Область реакции чуть шире самой кнопки. */
export function Magnetic({ children }: { children: React.ReactNode }) {
  const zone = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={zone}
      className="-m-4 inline-block p-4"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !zone.current || !inner.current) return;
        const r = zone.current.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * 0.3;
        const y = (e.clientY - (r.top + r.height / 2)) * 0.4;
        inner.current.style.transform = `translate(${x}px, ${y}px)`;
      }}
      onPointerLeave={() => {
        if (inner.current) inner.current.style.transform = "";
      }}
    >
      <div ref={inner} className="transition-transform duration-200 ease-out">
        {children}
      </div>
    </div>
  );
}
