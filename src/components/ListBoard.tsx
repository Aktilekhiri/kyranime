"use client";

import { useEffect, useRef, useState } from "react";
import { setListStatus } from "@/app/actions";
import { TabBar, useSlideClass } from "./TabBar";
import { useFlip } from "./useFlip";

type Item = { id: string; slug: string };
type Lists = Record<string, Item[]>;
type Toast = { id: number; text: string; undo: () => void; show: boolean };

export type ListBoardTexts = {
  empty: string;
  hint: string;
  history: string;
  movedTo: string; // «Перенесено: {list}»
  removed: string;
  undo: string;
  dropRemove: string;
};

/** Мои списки: карточку можно перетащить на другую вкладку (на телефоне — зажать и вести) или в корзину.
 *  После переноса внизу появляется «Отменить», и карточка возвращается на своё место. */
export function ListBoard({
  statuses,
  initial,
  cards,
  history,
  texts,
}: {
  statuses: { key: string; label: string }[];
  initial: Lists;
  cards: Record<string, React.ReactNode>;
  history: React.ReactNode;
  texts: ListBoardTexts;
}) {
  const [lists, setLists] = useState<Lists>(initial);
  const [active, setActive] = useState(statuses[0].key);
  const [over, setOver] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const flip = useFlip();
  const slide = useSlideClass([...statuses.map((s) => s.key), "history"], active);
  const justDragged = useRef(false);
  const timers = useRef<{ hide?: ReturnType<typeof setTimeout>; drop?: ReturnType<typeof setTimeout> }>({});
  const labelOf = (key: string) => statuses.find((s) => s.key === key)?.label ?? key;

  useEffect(() => () => clearTimeout(timers.current.hide), []);

  function persist(item: Item, status: string) {
    const fd = new FormData();
    fd.set("title_id", item.id);
    fd.set("slug", item.slug);
    fd.set("status", status);
    void setListStatus(fd);
  }

  function showToast(text: string, undo: () => void) {
    clearTimeout(timers.current.hide);
    const id = Date.now();
    setToast({ id, text, undo, show: false });
    requestAnimationFrame(() => setToast((t) => (t && t.id === id ? { ...t, show: true } : t)));
    timers.current.hide = setTimeout(() => hideToast(id), 6000);
  }
  function hideToast(id: number) {
    setToast((t) => (t && t.id === id ? { ...t, show: false } : t));
    setTimeout(() => setToast((t) => (t && t.id === id ? null : t)), 300);
  }

  function move(item: Item, from: string, to: string) {
    const index = lists[from].findIndex((x) => x.id === item.id);
    flip.snapshot();
    setLists((l) => ({ ...l, [from]: l[from].filter((x) => x.id !== item.id), ...(to !== "none" ? { [to]: [item, ...l[to]] } : {}) }));
    persist(item, to);
    showToast(to === "none" ? texts.removed : texts.movedTo.replace("{list}", labelOf(to)), () => {
      flip.snapshot();
      flip.enter(item.id);
      setLists((l) => {
        const back = l[from].filter((x) => x.id !== item.id);
        back.splice(Math.min(index, back.length), 0, item);
        return { ...l, [from]: back, ...(to !== "none" ? { [to]: l[to].filter((x) => x.id !== item.id) } : {}) };
      });
      setActive(from);
      persist(item, from);
    });
  }

  function onDown(e: React.PointerEvent<HTMLDivElement>, item: Item) {
    if (e.button !== 0) return;
    const el = e.currentTarget;
    const touch = e.pointerType !== "mouse";
    const sx = e.clientX;
    const sy = e.clientY;
    const rect = el.getBoundingClientRect();
    const from = active;
    let ghost: HTMLElement | null = null;
    let target: string | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const place = (x: number, y: number) => {
      if (!ghost) return;
      ghost.style.transform = `translate(${x - sx}px, ${y - sy}px) scale(1.06) rotate(2deg)`;
      const key = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-drop]")?.dataset.drop ?? null;
      target = key && key !== from && (key === "none" || key in lists) ? key : null;
      setOver(target);
    };
    const begin = (x: number, y: number) => {
      ghost = el.cloneNode(true) as HTMLElement;
      ghost.style.cssText = `position:fixed;left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;margin:0;z-index:100;pointer-events:none;opacity:.95;box-shadow:0 16px 40px rgb(0 0 0 / .5);border-radius:12px;transition:box-shadow .2s`;
      document.body.appendChild(ghost);
      el.style.opacity = ".3";
      setDragging(true);
      if (touch) navigator.vibrate?.(15);
      place(x, y);
    };
    const stop = (ev: Event) => ev.preventDefault();
    const cleanup = () => {
      clearTimeout(timer);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("touchmove", stop);
    };
    const onMove = (ev: PointerEvent) => {
      if (!ghost) {
        const d = Math.hypot(ev.clientX - sx, ev.clientY - sy);
        if (touch && d > 8) return cleanup(); // палец поехал сразу — это прокрутка, а не перетаскивание
        if (!touch && d > 6) begin(ev.clientX, ev.clientY);
        return;
      }
      place(ev.clientX, ev.clientY);
    };
    const onUp = (ev: PointerEvent) => {
      cleanup();
      if (!ghost) return;
      const g = ghost;
      const to = ev.type === "pointerup" ? target : null;
      justDragged.current = true;
      setTimeout(() => (justDragged.current = false), 80);
      setDragging(false);
      setOver(null);
      if (to) {
        const t = document.querySelector<HTMLElement>(`[data-drop="${to}"]`)?.getBoundingClientRect();
        const dx = t ? t.left + t.width / 2 - (rect.left + rect.width / 2) : 0;
        const dy = t ? t.top + t.height / 2 - (rect.top + rect.height / 2) : 0;
        g.animate([{ transform: g.style.transform }, { transform: `translate(${dx}px, ${dy}px) scale(.15)`, opacity: 0 }], { duration: 280, easing: "ease-in" }).finished.then(() => g.remove(), () => g.remove());
        move(item, from, to);
      } else {
        g.animate([{ transform: g.style.transform }, { transform: "none" }], { duration: 220, easing: "ease-out" }).finished.then(
          () => {
            g.remove();
            el.style.opacity = "";
          },
          () => {
            g.remove();
            el.style.opacity = "";
          },
        );
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    if (touch) {
      window.addEventListener("touchmove", stop, { passive: false });
      timer = setTimeout(() => begin(sx, sy), 350);
    }
  }

  const items = lists[active];
  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <TabBar
          active={active}
          onChange={setActive}
          over={over}
          items={[
            ...statuses.map((s) => ({
              key: s.key,
              label: (
                <>
                  {s.label}
                  {lists[s.key].length ? <span className="ml-1.5 text-sm font-normal text-snow-dim">{lists[s.key].length}</span> : null}
                </>
              ),
            })),
            { key: "history", label: texts.history },
          ]}
        />
        <p className="text-xs text-snow-dim">{texts.hint}</p>
      </div>

      <div key={active} className={slide}>
        {active === "history" ? (
          history
        ) : items.length === 0 ? (
          <p className="text-snow-dim">{texts.empty}</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {items.map((item) => (
              <div
                key={item.id}
                ref={flip.ref(item.id)}
                onPointerDown={(e) => onDown(e, item)}
                onDragStart={(e) => e.preventDefault()}
                onContextMenu={(e) => e.preventDefault()}
                onClickCapture={(e) => {
                  if (justDragged.current) {
                    e.preventDefault();
                    e.stopPropagation();
                  }
                }}
                className="cursor-grab select-none [-webkit-touch-callout:none]"
              >
                {cards[item.id]}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Корзина: появляется только во время перетаскивания */}
      <div
        data-drop="none"
        className={`fixed inset-x-4 bottom-24 z-[90] mx-auto max-w-md rounded-xl border px-4 py-3 text-center text-sm font-semibold transition duration-300 ${
          dragging ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
        } ${over === "none" ? "border-neon bg-neon/15 text-neon" : "border-ink-300 bg-ink-100 text-snow-dim"}`}
      >
        {texts.dropRemove}
      </div>

      {toast && (
        <div
          role="status"
          className={`fixed inset-x-4 bottom-24 z-[95] mx-auto flex max-w-md items-center justify-between gap-4 rounded-xl border border-ink-300 bg-ink-100 px-4 py-3 text-sm shadow-lg transition duration-300 ${
            toast.show ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          }`}
        >
          <span>{toast.text}</span>
          <button
            type="button"
            className="shrink-0 font-semibold text-neon transition active:scale-95"
            onClick={() => {
              clearTimeout(timers.current.hide);
              toast.undo();
              hideToast(toast.id);
            }}
          >
            {texts.undo}
          </button>
        </div>
      )}
    </div>
  );
}
