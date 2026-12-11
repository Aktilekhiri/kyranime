import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Comments } from "@/components/Comments";
import { EpisodeFrame } from "@/components/EpisodeFrame";
import {
  countCommentsByUsers,
  getProgress,
  markEpisodeOpened,
  getTitleBySlug,
  listComments,
  listDubs,
  listEpisodes,
} from "@/lib/data";
import { episodeHref, resolveDubs } from "@/lib/dubs";
import { safeAspect } from "@/lib/social";
import { getDict, getLocale, pick } from "@/lib/i18n";
import { getViewer, isAdminEmail } from "@/lib/supabase/server";
import { bunnyEmbedUrl } from "@/lib/video";

type Params = Promise<{ slug: string; ep: string }>;

/** Адрес серии: /watch/<slug>/<сезон>-<номер>, например /watch/one-piece/1-12 */
function parseEp(ep: string): { season: number; number: number } | null {
  const m = /^(\d+)-(\d+)$/.exec(ep);
  return m ? { season: Number(m[1]), number: Number(m[2]) } : null;
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug, ep } = await params;
  const title = await getTitleBySlug(slug);
  const parsed = parseEp(ep);
  if (!title || !parsed) return { title: "Кыргызча аниме" };
  const description = `${title.title_ru} ${parsed.number} серия кыргызча: смотреть онлайн бесплатно. ${title.title_ky}, ${parsed.number}-серия кыргыз тилинде.`;
  return {
    title: `${title.title_ru} ${parsed.number} серия кыргызча`,
    description,
    keywords: [`${title.title_ru} ${parsed.number} серия кыргызча`, `${title.title_ru} кыргызча`, `${title.title_ky} кыргыз тилинде`, "аниме кыргызча"],
    alternates: { canonical: `/watch/${title.slug}/${ep}` },
    openGraph: { title: `${title.title_ru} ${parsed.number} серия кыргызча`, description, images: title.poster_url ? [title.poster_url] : undefined },
  };
}

export default async function WatchPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<{ dub?: string; csort?: string }>;
}) {
  const { slug, ep } = await params;
  const { dub: wantedDub, csort: csortRaw } = await searchParams;
  const csort = csortRaw === "old" || csortRaw === "top" ? csortRaw : "new";
  const parsed = parseEp(ep);
  const title = await getTitleBySlug(slug);
  if (!title || !parsed) notFound();

  const [allEpisodes, dubList] = await Promise.all([
    listEpisodes(title.id),
    listDubs(title.id),
  ]);
  const view = resolveDubs(dubList, allEpisodes, wantedDub);
  const { episodes } = view;
  const sameEp = (e: { season: number; number: number }) =>
    e.season === parsed.season && e.number === parsed.number;
  const index = episodes.findIndex(sameEp);
  if (index === -1) {
    // В выбранной озвучке этой серии нет: открываем её в другой озвучке, если там есть
    const elsewhere = view.all.find(sameEp);
    if (elsewhere) redirect(episodeHref(title.slug, elsewhere));
    notFound();
  }

  const episode = episodes[index];
  const prev = episodes[index - 1];
  const next = episodes[index + 1];
  const href = (e: {
    season: number;
    number: number;
    dub_id?: string | null;
  }) => episodeHref(title.slug, e);
  // Эта же серия в других озвучках (для переключателя)
  const versions = view.dubs
    .map((d) => ({
      dub: d,
      episode: view.all.find((e) => e.dub_id === d.id && sameEp(e)),
    }))
    .filter(
      (
        v,
      ): v is {
        dub: (typeof view.dubs)[number];
        episode: (typeof view.all)[number];
      } => Boolean(v.episode),
    );

  const locale = await getLocale();
  const t = getDict(locale);
  const user = await getViewer();
  const embedSrc = bunnyEmbedUrl(episode.hls_url);
  const aspect = safeAspect(episode.aspect);
  const [startAt, comments] = await Promise.all([
    user ? getProgress(user.id, episode.id) : Promise.resolve(0),
    listComments(
      title.id,
      { season: episode.season, number: episode.number },
      user?.id,
    ),
  ]);
  if (user) await markEpisodeOpened(user.id, episode.id, startAt);
  const commentCounts = await countCommentsByUsers([...new Set(comments.map((c) => c.user_id))]);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
      <div className="min-w-0 space-y-6">
        <div className="text-sm">
          <Link prefetch={false}
            href={`/anime/${title.slug}`}
            className="text-snow-dim hover:text-snow"
          >
            ← {t.backToTitle}
          </Link>
        </div>

        <div>
          <h1 className="text-2xl font-bold">{pick(title, "title", locale)}</h1>
          <p className="text-snow-dim">
            {t.season} {episode.season} · {episode.number} {t.episode}
            {pick(episode, "name", locale) &&
              ` · ${pick(episode, "name", locale)}`}
          </p>
        </div>

        {versions.length > 1 && (
          <div className="space-y-2">
            <p className="text-sm text-snow-dim">{t.dubbedBy}:</p>
            <div className="flex flex-wrap gap-2">
              {versions.map(({ dub, episode: e }) => (
                <Link prefetch={false}
                  key={dub.id}
                  href={href(e)}
                  replace
                  aria-current={dub.id === episode.dub_id ? "page" : undefined}
                  className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                    dub.id === episode.dub_id
                      ? "border-neon bg-neon text-ink"
                      : "border-ink-300 hover:border-snow"
                  }`}
                >
                  {dub.studio_name}
                </Link>
              ))}
            </div>
          </div>
        )}

        <EpisodeFrame
          key={episode.id}
          embedSrc={embedSrc}
          src={episode.hls_url}
          title={`${pick(title, "title", locale)} · ${episode.number}`}
          episodeId={episode.id}
          startAt={startAt}
          canSave={Boolean(user)}
          aspect={aspect}
          prevHref={prev ? href(prev) : null}
          nextHref={next ? href(next) : null}
          outroSec={episode.outro_sec ?? null}
          labels={{
            prev: t.prevEpisode,
            next: t.nextEpisode,
            nextIn: t.nextIn,
            watchNow: t.watchNow,
            cancel: t.cancel,
            fullscreen: t.fullscreen,
          }}
        />

        <div className="flex flex-wrap gap-3">
          {prev && (
            <Link prefetch={false} href={href(prev)} className="btn-ghost">
              ← {t.prevEpisode}
            </Link>
          )}
          {next && (
            <Link prefetch={false} href={href(next)} className="btn-primary">
              {t.nextEpisode} →
            </Link>
          )}
        </div>

        <section>
          <h2 className="mb-3 text-lg font-bold">{t.episodes}</h2>
          <div className="flex flex-wrap gap-2">
            {episodes.map((e) => (
              <Link prefetch={false}
                key={e.id}
                href={href(e)}
                aria-current={e.id === episode.id ? "page" : undefined}
                className={`min-w-10 rounded-lg border px-3 py-2 text-center text-sm font-medium transition ${
                  e.id === episode.id
                    ? "border-neon bg-neon text-ink"
                    : "border-ink-300 hover:border-snow"
                }`}
              >
                {e.number}
              </Link>
            ))}
          </div>
        </section>
      </div>

      <aside className="min-w-0">
        <Comments
          heading={t.episodeComments}
          comments={comments}
          titleId={title.id}
          slug={title.slug}
          episode={{ season: episode.season, number: episode.number }}
          viewerId={user?.id ?? null}
          isAdmin={isAdminEmail(user?.email)}
          t={t}
          counts={commentCounts}
          csort={csort}
          basePath={`/watch/${title.slug}/${ep}${wantedDub ? `?dub=${encodeURIComponent(wantedDub)}` : ""}`}
        />
      </aside>
    </div>
  );
}
