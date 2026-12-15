"use client";

import { useState } from "react";

/** Иконка; подпись выезжает при наведении (на телефоне видна всегда) и после копирования. */
export function ShareButton({ title, label, copied }: { title: string; label: string; copied: string }) {
  const [done, setDone] = useState(false);
  async function share() {
    const url = window.location.href.split("#")[0];
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
    } catch {
      return; // человек закрыл окно «Поделиться»
    }
    try {
      await navigator.clipboard.writeText(url);
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    } catch {}
  }
  return (
    <button type="button" onClick={share} className="btn-ghost group !gap-0" aria-label={label}>
      <span aria-hidden>{done ? "✓" : "↗"}</span>
      <span
        className={`grid transition-[grid-template-columns] duration-300 ease-out [@media(hover:none)]:grid-cols-[1fr] group-hover:grid-cols-[1fr] group-focus-visible:grid-cols-[1fr] ${done ? "grid-cols-[1fr]" : "grid-cols-[0fr]"}`}
      >
        <span className="min-w-0 overflow-hidden whitespace-nowrap">
          <span className="pl-2">{done ? copied : label}</span>
        </span>
      </span>
    </button>
  );
}
