"use client";

import { useEffect, useState } from "react";
import { DEFAULT_THEME, THEMES, type Theme } from "@/lib/theme";

// Цвета кружков не зависят от текущей темы: показывают, какая тема будет
const SWATCH: Record<Theme, string> = {
  dark: "linear-gradient(135deg, #0a0a0a 55%, #22ff88 55%)",
  light: "linear-gradient(135deg, #ffffff 55%, #0052ff 55%)",
  blue: "linear-gradient(135deg, #08143c 55%, #ffd60a 55%)",
};

type Labels = { theme: string } & Record<Theme, string>;

/** Переключатель темы: меняет атрибут на <html> и cookie прямо в браузере, без запроса к серверу.
 *  При загрузке тему из cookie ставит скрипт в корневом layout. */
export function ThemeSwitch({ labels, className = "" }: { labels: Labels; className?: string }) {
  const [current, setCurrent] = useState<Theme | null>(null);

  useEffect(() => {
    const value = document.documentElement.dataset.theme as Theme;
    setCurrent(THEMES.includes(value) ? value : DEFAULT_THEME);
  }, []);

  function choose(theme: Theme) {
    document.documentElement.dataset.theme = theme;
    document.cookie = `theme=${theme}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    setCurrent(theme);
  }

  return (
    <div role="group" aria-label={labels.theme} className={`items-center gap-1.5 ${className}`}>
      {THEMES.map((theme) => (
        <button
          key={theme}
          type="button"
          onClick={() => choose(theme)}
          title={labels[theme]}
          aria-label={labels[theme]}
          aria-pressed={current === theme}
          style={{ background: SWATCH[theme] }}
          className={`size-8 rounded-full border-2 transition ${
            current === theme ? "border-neon" : "border-ink-300 hover:border-snow"
          }`}
        />
      ))}
    </div>
  );
}
