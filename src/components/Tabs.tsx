"use client";

import { useState } from "react";
import { TabBar, useSlideClass } from "./TabBar";

/** Вкладки без перехода по страницам: нажатие не прокручивает вверх. */
export function Tabs({ tabs }: { tabs: { key: string; label: string; count?: number; panel: React.ReactNode }[] }) {
  const [active, setActive] = useState(tabs[0]?.key);
  const slide = useSlideClass(tabs.map((t) => t.key), active);
  return (
    <div className="space-y-5">
      <TabBar
        active={active}
        onChange={setActive}
        items={tabs.map((tab) => ({
          key: tab.key,
          label: (
            <>
              {tab.label}
              {tab.count ? <span className="ml-1.5 text-sm font-normal text-snow-dim">{tab.count}</span> : null}
            </>
          ),
        }))}
      />
      <div key={active} className={slide}>
        {tabs.find((tab) => tab.key === active)?.panel}
      </div>
    </div>
  );
}
