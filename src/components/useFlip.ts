"use client";

import { useLayoutEffect, useRef } from "react";

/** FLIP: перед изменением вызови snapshot() — элементы после перерисовки плавно «доедут» со старых мест.
 *  Старт берётся с текущего (даже недоехавшего) положения, поэтому новое действие посреди анимации не ломает её. */
export function useFlip() {
  const nodes = useRef(new Map<string, HTMLElement>());
  const before = useRef(new Map<string, DOMRect>());
  const entering = useRef(new Set<string>());

  useLayoutEffect(() => {
    if (before.current.size === 0 && entering.current.size === 0) return;
    const run = (el: HTMLElement, frames: Keyframe[]) => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      el.animate(frames, { duration: 350, easing: "cubic-bezier(.2,.8,.2,1)" }).id = "flip";
    };
    nodes.current.forEach((el, id) => {
      el.getAnimations().filter((a) => a.id === "flip").forEach((a) => a.cancel());
      const a = before.current.get(id);
      if (a) {
        const b = el.getBoundingClientRect();
        const dx = a.left - b.left;
        const dy = a.top - b.top;
        if (dx || dy) run(el, [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }]);
      } else if (entering.current.has(id)) {
        run(el, [{ opacity: 0, transform: "scale(.8)" }, { opacity: 1, transform: "none" }]);
      }
    });
    before.current.clear();
    entering.current.clear();
  });

  return {
    ref: (id: string) => (el: HTMLElement | null) => {
      if (el) nodes.current.set(id, el);
      else nodes.current.delete(id);
    },
    snapshot: () => {
      before.current.clear();
      nodes.current.forEach((el, id) => before.current.set(id, el.getBoundingClientRect()));
    },
    enter: (id: string) => {
      entering.current.add(id);
    },
  };
}
