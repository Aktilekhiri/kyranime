"use client";

import { useOptimistic } from "react";
import { toggleFavorite } from "@/app/actions";

/** «+» превращается в «✓»: две палочки поворачиваются и укорачиваются. Состояние меняется сразу, не дожидаясь сервера. */
export function FavoriteButton({ titleId, slug, active, addLabel, removeLabel }: { titleId: string; slug: string; active: boolean; addLabel: string; removeLabel: string }) {
  const [on, setOn] = useOptimistic(active, (_: boolean, next: boolean) => next);
  async function action(fd: FormData) {
    setOn(!on);
    await toggleFavorite(fd);
  }
  const bar = "absolute left-[7px] top-[2px] h-3 w-0.5 rounded-full bg-current transition-transform duration-300 ease-out";
  return (
    <form action={action}>
      <input type="hidden" name="title_id" value={titleId} />
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="active" value={active ? "1" : "0"} />
      <button type="submit" className="btn-ghost" aria-pressed={on}>
        <span aria-hidden className={`relative inline-block h-4 w-4 ${on ? "text-neon" : ""}`}>
          <i className={bar} style={{ transform: on ? "translate(1.75px, 0.25px) rotate(40deg) scaleY(.85)" : "translate(0, 0) rotate(0deg) scaleY(1)" }} />
          <i className={bar} style={{ transform: on ? "translate(-3.25px, 2.25px) rotate(-45deg) scaleY(.42)" : "translate(0, 0) rotate(90deg) scaleY(1)" }} />
        </span>
        {on ? removeLabel : addLabel}
      </button>
    </form>
  );
}
