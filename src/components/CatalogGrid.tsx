"use client";

import { useEffect, useState } from "react";
import { useFlip } from "./useFlip";

export type SortKey = "new" | "rating" | "name" | "year";

/** Сетка каталога: при смене сортировки карточки плавно переезжают на новые места. */
export function CatalogGrid({
  items,
  orders,
  initial,
  sorts,
}: {
  items: { id: string; node: React.ReactNode }[];
  orders: Record<SortKey, string[]>;
  initial: SortKey;
  sorts: { key: SortKey; label: string }[];
}) {
  const [sort, setSort] = useState<SortKey>(initial);
  const flip = useFlip();
  const nodes = new Map(items.map((i) => [i.id, i.node]));

  useEffect(() => setSort(initial), [initial]);

  function choose(key: SortKey) {
    if (key === sort) return;
    flip.snapshot();
    setSort(key);
    // Адрес обновляем без перехода, а скрытое поле формы фильтров запоминает выбор
    const url = new URL(location.href);
    if (key === "new") url.searchParams.delete("sort");
    else url.searchParams.set("sort", key);
    history.replaceState(null, "", url);
    const field = document.getElementById("f-sort") as HTMLInputElement | null;
    if (field) field.value = key;
  }

  return (
    <div className="space-y-4">
      <div role="group" className="-mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {sorts.map((s) => (
          <button
            key={s.key}
            type="button"
            aria-pressed={s.key === sort}
            onClick={() => choose(s.key)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition active:scale-95 ${
              s.key === sort ? "border-snow text-snow" : "border-ink-300 text-snow-dim hover:border-snow hover:text-snow"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {orders[sort].map((id) => (
          <div key={id} ref={flip.ref(id)}>
            {nodes.get(id)}
          </div>
        ))}
      </div>
    </div>
  );
}
