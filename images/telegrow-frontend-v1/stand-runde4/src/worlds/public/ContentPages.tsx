import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  ExternalLink,
  Heart,
  LockKeyhole,
  MessageSquare,
  Newspaper,
  Radio,
} from "lucide-react";
import { getNews } from "@/api/news";
import { getLinkCategories } from "@/api/links";
import { createForumReply, getForumThreads } from "@/api/forum";
import { useApiResource } from "@/api/useApiResource";
import { useSession } from "@/api/session";
import { IS_DEMO } from "@/api/mode";
import { ApiError } from "@/api/client";
import {
  Badge,
  Button,
  Card,
  Container,
  DataState,
  EmptyState,
  Notice,
  PageHeader,
  SkeletonCard,
  Tabs,
  Textarea,
  buttonClassName,
} from "@/design";
import { imageForCategory, imageProps, imageUrl } from "@/shared/imagery";
import {
  formatDate,
  formatDateTime,
  formatNumber,
  textOrNone,
} from "@/shared/format";
import type { ForumThread, NewsItem } from "@/api/types";

function NewsCard({
  item,
  featured = false,
  index = 0,
}: {
  item: NewsItem;
  featured?: boolean;
  index?: number;
}) {
  const absoluteUrl =
    item.url && /^https?:\/\//i.test(item.url) ? item.url : null;
  return (
    <Card
      as="article"
      className={
        featured
          ? "directory-feature flex flex-col p-4 lg:col-span-2 sm:p-5"
          : "flex flex-col p-4 sm:p-5"
      }
    >
      <img
        {...imageProps(imageForCategory(item.category, index))}
        className="news-cover"
      />
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="outline">{textOrNone(item.category)}</Badge>
        <span className="font-mono text-[11px] text-outline">
          {formatDate(item.published_at)}
        </span>
      </div>
      <h2 className="mt-2.5 text-xl leading-6 text-on-surface">{item.title}</h2>
      <p className="mt-2 text-sm leading-6 text-on-surface-variant">
        {textOrNone(item.summary)}
      </p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant/40 pt-3">
        <p className="mt-2 text-xs text-outline">
          Quelle:{" "}
          <span className="text-on-surface-variant">
            {textOrNone(item.source)}
          </span>
          {absoluteUrl ? (
            <a
              href={absoluteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-2 inline-flex min-h-11 items-center gap-1 text-secondary hover:underline"
            >
              Original <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          ) : (
            <span className="ml-2">· Originalpfad in den Quelldaten</span>
          )}
        </p>
        <span className="mt-2 inline-flex items-center gap-1.5 font-mono text-[10px] text-outline">
          <Newspaper className="size-3.5" aria-hidden="true" />{" "}
          {formatDateTime(item.published_at)}
        </span>
      </div>
    </Card>
  );
}

export function NewsPage() {
  const news = useApiResource(getNews, []);
  const [category, setCategory] = useState("all");
  const categories = useMemo(() => {
    const items = news.data ?? [];
    const counts = new Map<string, number>();
    for (const item of items) {
      const value = item.category ?? "Ohne Kategorie";
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    return [
      { id: "all", label: "Alle", count: items.length },
      ...[...counts.entries()].map(([label, count]) => ({
        id: label,
        label,
        count,
      })),
    ];
  }, [news.data]);

  const selectedCategory = categories.some((item) => item.id === category)
    ? category
    : "all";

  return (
    <Container>
      <PageHeader
        eyebrow="News"
        image={imageUrl("news-devblog")}
        title="Meldungen mit Quelle und Datum."
        description="Neuigkeiten aus der Datenquelle, neueste zuerst. Links werden nur geöffnet, wenn eine vollständige Original-URL vorliegt; externe Bilder laden wir nicht."
      />
      <div className="mt-6">
        <DataState
          status={news.status}
          data={news.data}
          error={news.error}
          onRetry={news.retry}
          isEmpty={(data) => data.length === 0}
          emptyTitle="Noch keine News"
          emptyDescription="Die Nachrichtenquelle meldet derzeit keine Einträge."
          emptyAction={
            <Button variant="secondary" onClick={news.retry}>
              Erneut versuchen
            </Button>
          }
          loading={
            <div className="grid gap-3 lg:grid-cols-2">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          }
        >
          {(data) => {
            const filtered =
              selectedCategory === "all"
                ? data
                : data.filter(
                    (item) =>
                      (item.category ?? "Ohne Kategorie") === selectedCategory,
                  );
            return (
              <>
                <Tabs
                  items={categories}
                  value={selectedCategory}
                  onChange={setCategory}
                  label="News nach Kategorie filtern"
                />
                <p className="mt-3 font-mono text-[11px] text-outline">
                  {formatNumber(filtered.length)} Meldungen
                </p>
                {filtered.length === 0 ? (
                  <EmptyState
                    title="Keine Meldungen in dieser Kategorie"
                    description="Wähle eine andere Kategorie."
                  />
                ) : (
                  <div className="mt-4 grid gap-3 lg:grid-cols-2">
                    {filtered.map((item, index) => (
                      <NewsCard
                        key={item.id}
                        item={item}
                        featured={index === 0}
                        index={index}
                      />
                    ))}
                  </div>
                )}
              </>
            );
          }}
        </DataState>
      </div>
    </Container>
  );
}

function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return "Quelle";
  }
}

export function WissenPage() {
  const categories = useApiResource(getLinkCategories, []);
  const [selected, setSelected] = useState("");

  return (
    <Container>
      <PageHeader
        eyebrow="Wissen"
        image={imageUrl("wissenschaft")}
        title="Kuratierte Quellen, nach Thema."
        description="Linksammlung zu Genetik, Anbau, Extraktion, Automatisierung und Recht. Die Auswahl ersetzt keine eigene Prüfung der Quelle."
        actions={
          <Badge tone="outline">
            {categories.data
              ? `${formatNumber(categories.data.length)} Kategorien`
              : "Quellen"}
          </Badge>
        }
      />
      <div className="mt-6">
        <DataState
          status={categories.status}
          data={categories.data}
          error={categories.error}
          onRetry={categories.retry}
          isEmpty={(data) => data.length === 0}
          emptyTitle="Keine Wissensquellen"
          emptyDescription="Die kuratierte Linksammlung ist derzeit leer."
          emptyAction={
            <Button variant="secondary" onClick={categories.retry}>
              Erneut versuchen
            </Button>
          }
          loading={
            <div className="grid gap-3 sm:grid-cols-2">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          }
        >
          {(data) => {
            const active =
              selected &&
              data.some((category) => category.category === selected)
                ? selected
                : (data[0]?.category ?? "");
            const activeCategory = data.find(
              (category) => category.category === active,
            );
            const totalLinks = data.reduce(
              (sum, category) => sum + category.links.length,
              0,
            );
            return (
              <>
                <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
                  <aside>
                    <div className="rounded-xl border border-outline-variant/70 bg-surface-container-low p-3">
                      <p className="px-2 pb-2 font-mono text-[10px] uppercase tracking-[0.12em] text-outline">
                        {formatNumber(totalLinks)} Links ·{" "}
                        {formatNumber(data.length)} Kategorien
                      </p>
                      <div className="grid gap-0.5">
                        {data.map((category) => {
                          const isActive = category.category === active;
                          return (
                            <button
                              key={category.category}
                              type="button"
                              aria-pressed={isActive}
                              onClick={() => setSelected(category.category)}
                              className={`flex min-h-11 items-center justify-between gap-2 rounded-md px-2.5 text-left text-sm ${
                                isActive
                                  ? "bg-surface-container-high text-secondary"
                                  : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                              }`}
                            >
                              <span>{category.category}</span>
                              <span className="mono-nums text-[10px] text-outline">
                                {category.links.length}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </aside>
                  <section
                    className="knowledge-index"
                    aria-labelledby="knowledge-links-heading"
                  >
                    <div className="knowledge-heading mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2
                          id="knowledge-links-heading"
                          className="text-xl text-on-surface"
                        >
                          {active}
                        </h2>
                        <p className="mt-1 text-sm text-on-surface-variant">
                          {activeCategory?.links.length ?? 0} Einträge · externe
                          Links öffnen im neuen Tab
                        </p>
                      </div>
                      <BookOpen
                        className="size-5 text-outline"
                        aria-hidden="true"
                      />
                    </div>
                    <img
                      {...imageProps(imageForCategory(active))}
                      className="knowledge-cover"
                      key={active}
                    />
                    <ul className="grid list-none gap-2 sm:grid-cols-2">
                      {activeCategory?.links.map((link) => (
                        <li key={`${activeCategory.category}-${link.url}`}>
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="material-surface flex min-h-[92px] flex-col justify-center rounded-lg border border-outline-variant/70 bg-surface-container-low p-4 transition-colors hover:border-outline hover:bg-surface-container"
                          >
                            <span className="flex items-start justify-between gap-2 text-sm font-medium text-on-surface">
                              {link.name}
                              <ExternalLink
                                className="mt-0.5 size-3.5 shrink-0 text-outline"
                                aria-hidden="true"
                              />
                            </span>
                            <span className="mt-1 break-all font-mono text-[10px] text-outline">
                              {hostOf(link.url)}
                            </span>
                            <span className="mt-1 text-xs leading-5 text-on-surface-variant">
                              {link.description
                                ? link.description
                                : "keine Angabe"}
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                    {!activeCategory || activeCategory.links.length === 0 ? (
                      <EmptyState
                        title="Keine Links in dieser Kategorie"
                        description="Für diese Kategorie sind keine Einträge hinterlegt."
                      />
                    ) : null}
                  </section>
                </div>
                <Notice tone="info" className="mt-5">
                  Links führen zu externen Anbietern. Für Inhalte, Angebote und
                  Datenschutz dort sind die jeweiligen Betreiber verantwortlich.
                  TeleGrow erhält keine Daten über deinen Besuch dieser Seiten.
                </Notice>
              </>
            );
          }}
        </DataState>
      </div>
    </Container>
  );
}

function ForumThreadCard({
  thread,
  initiallyOpen,
}: {
  thread: ForumThread;
  initiallyOpen: boolean;
}) {
  const session = useSession();
  const [open, setOpen] = useState(initiallyOpen);
  const [reply, setReply] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const publish = async () => {
    if (!reply.trim() || pending) return;
    setPending(true);
    setError(null);
    setSuccess(null);
    try {
      await createForumReply(thread.id, reply.trim());
      setSuccess("Antwort wurde übermittelt.");
      setReply("");
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Die Antwort konnte nicht gesendet werden.",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <Card as="article" className="p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="outline">{thread.category}</Badge>
        {thread.likes !== null ? (
          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-outline">
            <Heart className="size-3" aria-hidden="true" />{" "}
            {formatNumber(thread.likes)}
          </span>
        ) : null}
        {thread.replies.length > 0 ? (
          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-outline">
            <MessageSquare className="size-3" aria-hidden="true" />{" "}
            {thread.replies.length} Antworten
          </span>
        ) : (
          <span className="text-[10px] text-outline">noch keine Antworten</span>
        )}
      </div>
      <h2 className="mt-2.5 text-xl leading-6 text-on-surface">
        {thread.title}
      </h2>
      <p className="mt-1 text-xs text-outline">
        {thread.author} ·{" "}
        <span title="Zeitangabe aus den Startdaten">
          {textOrNone(thread.timestamp)}
        </span>
      </p>
      <p
        className={
          open
            ? "mt-3 whitespace-pre-wrap text-sm leading-6 text-on-surface-variant"
            : "mt-3 line-clamp-2 text-sm leading-6 text-on-surface-variant"
        }
      >
        {thread.content}
      </p>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-secondary hover:underline"
      >
        {open ? "Thread einklappen" : "Thread und Antworten lesen"}
        <ChevronDown
          className={`size-4 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div className="mt-2 border-t border-outline-variant/50 pt-4">
          {thread.replies.length > 0 ? (
            <ul className="list-none space-y-3">
              {thread.replies.map((item) => (
                <li
                  key={item.id}
                  className="rounded-lg border border-outline-variant/50 bg-surface-container p-3.5"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="flex size-7 items-center justify-center rounded-full border border-outline-variant bg-surface-container-high font-mono text-[10px] uppercase text-on-surface-variant"
                      aria-hidden="true"
                    >
                      {item.author.slice(0, 2)}
                    </span>
                    <p className="text-xs font-medium text-on-surface">
                      {item.author}
                    </p>
                    <p className="ml-auto text-[10px] text-outline">
                      {textOrNone(item.timestamp)}
                    </p>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-on-surface-variant">
                    {item.content}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-on-surface-variant">
              Zu diesem Thread liegen noch keine Antworten vor.
            </p>
          )}

          <div className="mt-4 border-t border-outline-variant/50 pt-4">
            {session ? (
              <div>
                <label
                  htmlFor={`reply-${thread.id}`}
                  className="text-sm font-medium text-on-surface"
                >
                  Antwort als {session.user.display_name}
                </label>
                <Textarea
                  id={`reply-${thread.id}`}
                  className="mt-1.5"
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  placeholder="Sachlich bleiben, keine persönlichen Daten teilen."
                  disabled={pending}
                />
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <Button
                    onClick={publish}
                    disabled={!reply.trim() || pending}
                    loading={pending}
                  >
                    Antwort veröffentlichen
                  </Button>
                  <span className="text-[11px] text-outline">
                    {IS_DEMO
                      ? "Demo: Beiträge werden nicht gespeichert."
                      : "Beitrag wird an die API übermittelt."}
                  </span>
                </div>
                {error ? (
                  <p
                    role="alert"
                    className="mt-2 text-xs leading-5 text-status-danger"
                  >
                    {error}
                  </p>
                ) : null}
                {success ? (
                  <p role="status" className="mt-2 text-xs text-status-ok">
                    {success}
                  </p>
                ) : null}
              </div>
            ) : (
              <div className="flex flex-col gap-3 rounded-lg border border-outline-variant/60 bg-surface-container p-3.5 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-start gap-2 text-xs leading-5 text-on-surface-variant">
                  <LockKeyhole
                    className="mt-0.5 size-3.5 shrink-0 text-outline"
                    aria-hidden="true"
                  />
                  Lesen ist ohne Konto möglich. Zum Schreiben musst du
                  angemeldet sein.
                </p>
                <Link
                  to="/login"
                  className={buttonClassName({
                    variant: "secondary",
                    size: "sm",
                  })}
                >
                  Anmelden
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </Card>
  );
}

export function ForumPage() {
  const threads = useApiResource(getForumThreads, []);
  const session = useSession();

  return (
    <Container>
      <PageHeader
        eyebrow="Forum"
        image={imageUrl("community-forum")}
        title="Lesen offen, schreiben angemeldet."
        description="Austausch zu Anbau, Messwerten und Dokumentation. Keine Kaufberatung, keine Konsumaufforderung. Startdaten, keine echten Nutzerprofile."
        actions={
          session ? (
            <Badge tone="accent" dot>
              Angemeldet als {session.user.display_name}
            </Badge>
          ) : (
            <Link
              to="/login"
              className={buttonClassName({ variant: "secondary" })}
            >
              <LockKeyhole className="size-4" aria-hidden="true" /> Zum
              Schreiben anmelden
            </Link>
          )
        }
      />
      <div className="mt-6">
        <DataState
          status={threads.status}
          data={threads.data}
          error={threads.error}
          onRetry={threads.retry}
          isEmpty={(data) => data.length === 0}
          emptyTitle="Noch keine Threads"
          emptyDescription="Das Forum enthält derzeit keine Startdaten."
          emptyAction={
            <Button variant="secondary" onClick={threads.retry}>
              Erneut versuchen
            </Button>
          }
          loading={
            <div className="space-y-3">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          }
        >
          {(data) => (
            <>
              <div className="mb-4 flex items-center gap-2 font-mono text-[11px] text-outline">
                <Radio className="size-3.5" aria-hidden="true" />{" "}
                {formatNumber(data.length)} Threads · offene Leseprobe
              </div>
              <div className="space-y-3">
                {data.map((thread, index) => (
                  <ForumThreadCard
                    key={thread.id}
                    thread={thread}
                    initiallyOpen={index === 0}
                  />
                ))}
              </div>
            </>
          )}
        </DataState>
      </div>
      <Notice tone="warning" className="mt-5" title="Schreiben in dieser Runde">
        {IS_DEMO
          ? "Die Demo zeigt den Schreibzugang, veröffentlicht aber keine Beiträge. Angemeldete Nutzer erhalten beim Absenden eine ehrliche Rückmeldung."
          : "Beiträge werden über die API veröffentlicht. Bitte teile keine personenbezogenen Daten."}
      </Notice>
    </Container>
  );
}
