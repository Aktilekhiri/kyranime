import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AnimeCard } from "@/components/AnimeCard";
import { ListBoard } from "@/components/ListBoard";
import { LIST_STATUSES, listHistory, listMyLists } from "@/lib/data";
import { getDict, getLocale, pick } from "@/lib/i18n";
import { getUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Список" };
export const dynamic = "force-dynamic";

export default async function ListPage() {
  const user = await getUser();
  if (!user) redirect("/login");
  const locale = await getLocale();
  const t = getDict(locale);
  const [lists, history] = await Promise.all([listMyLists(user.id), listHistory(user.id)]);

  const names = {
    watching: t.listWatching,
    planned: t.listPlanned,
    completed: t.listCompleted,
    on_hold: t.listOnHold,
    dropped: t.listDropped,
  };

  const historyNode =
    history.length === 0 ? (
          <p className="text-snow-dim">{t.historyEmpty}</p>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {history.map((h) => {
              const name = pick(h.title, "title", locale);
              return (
                <li key={h.episode.id}>
                  <Link prefetch={false} href={`/watch/${h.title.slug}/${h.episode.season}-${h.episode.number}`} className="group flex items-center gap-4">
                    <div className="relative aspect-[2/3] w-16 shrink-0 overflow-hidden rounded-lg border border-ink-200 bg-ink-100">
                      {h.title.poster_url && <Image src={h.title.poster_url} alt={name} fill sizes="64px" className="object-cover" />}
                    </div>
                    <div className="min-w-0">
                      <p className="line-clamp-2 font-semibold group-hover:text-neon">{name}</p>
                      <p className="text-sm text-snow-dim">
                        {h.episode.number}
                        {t.episodeShort}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        );

  const cards: Record<string, React.ReactNode> = {};
  for (const key of LIST_STATUSES) for (const title of lists[key]) cards[title.id] = <AnimeCard title={title} locale={locale} />;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">{t.myList}</h1>
      <ListBoard
        statuses={LIST_STATUSES.map((key) => ({ key, label: names[key] }))}
        initial={Object.fromEntries(LIST_STATUSES.map((key) => [key, lists[key].map((x) => ({ id: x.id, slug: x.slug }))]))}
        cards={cards}
        history={historyNode}
        texts={{ empty: t.listEmpty, hint: t.dragHint, history: t.history, movedTo: t.movedTo, removed: t.removedFromList, undo: t.undo, dropRemove: t.dropRemove }}
      />
    </div>
  );
}
