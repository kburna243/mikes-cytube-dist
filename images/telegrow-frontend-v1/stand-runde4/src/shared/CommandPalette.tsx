import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Command,
  Database,
  MapPin,
  Search,
  X,
} from "lucide-react";
import { getStrains } from "@/api/strains";
import { getClubs } from "@/api/clubs";
import { useApiResource } from "@/api/useApiResource";
import { Resource } from "@/design/Resource";

const pages = [
  ["Startseite", "/"],
  ["Sorten-Datenbank", "/strains"],
  ["Clubs in Deutschland", "/clubs"],
  ["Events", "/events"],
  ["Wissen", "/wissen"],
  ["News", "/news"],
  ["Forum", "/forum"],
  ["Grower-Hub", "/app"],
  ["Klima-Cockpit", "/app/klima"],
  ["Zelte", "/app/zelte"],
  ["Tagebuch", "/app/tagebuch"],
  ["Kitchen-Rechner", "/kitchen"],
  ["Support", "/support"],
  ["Anmelden", "/login"],
  ["Admin", "/admin"],
].map(([name, path]) => ({ name, path, type: "Seite", detail: path }));
function SearchContent({ close }: { close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const data = useApiResource(async () => {
    const [strains, clubs] = await Promise.all([getStrains(), getClubs()]);
    return { strains, clubs };
  });
  const results = useMemo(
    () =>
      [
        ...pages,
        ...(data.data?.strains.items.map((s) => ({
          name: s.name,
          path: `/strains/${s.id}`,
          type: "Sorte",
          detail: s.breeder ?? "keine Angabe",
        })) ?? []),
        ...(data.data?.clubs.map((c) => ({
          name: c.name,
          path: `/clubs?club=${c.id}`,
          type: "Club",
          detail: c.city ?? "keine Angabe",
        })) ?? []),
      ]
        .filter((item) =>
          `${item.name} ${item.detail} ${item.type}`
            .toLocaleLowerCase("de")
            .includes(query.toLocaleLowerCase("de")),
        )
        .slice(0, 40),
    [query, data.data],
  );
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement;
    dialog?.showModal();
    return () => {
      dialog?.close();
      if (previous instanceof HTMLElement && previous.isConnected)
        previous.focus();
    };
  }, []);
  useEffect(() => {
    setActive(0);
  }, [query]);
  const go = (path: string) => {
    close();
    navigate(path);
  };
  return (
    <dialog
      ref={ref}
      className="command-dialog"
      aria-label="TeleGrow durchsuchen"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          const next = Math.max(
            0,
            Math.min(
              results.length - 1,
              active + (e.key === "ArrowDown" ? 1 : -1),
            ),
          );
          setActive(next);
          document
            .getElementById(`command-${next}`)
            ?.scrollIntoView({ block: "nearest" });
        }
        if (
          e.key === "Enter" &&
          e.target instanceof HTMLInputElement &&
          results[active]
        ) {
          e.preventDefault();
          go(results[active].path);
        }
      }}
    >
      <div className="command-input">
        <Search size={20} />
        <input
          autoFocus
          value={query}
          aria-label="Sorten, Clubs und Seiten suchen"
          placeholder="Wohin möchtest du?"
          onChange={(e) => setQuery(e.target.value)}
          aria-controls="command-results"
          aria-activedescendant={
            results.length ? `command-${active}` : undefined
          }
          role="combobox"
          aria-expanded="true"
          aria-autocomplete="list"
        />
        <button
          className="icon-button"
          aria-label="Suche schließen"
          onClick={close}
        >
          <X size={17} />
        </button>
      </div>
      <div
        className="command-results"
        id="command-results"
        role="listbox"
        aria-label="Suchergebnisse"
      >
        {results.map((item, i) => {
          const Icon =
            item.type === "Sorte"
              ? Database
              : item.type === "Club"
                ? MapPin
                : Command;
          return (
            <button
              key={item.path}
              role="option"
              aria-selected={i === active}
              id={`command-${i}`}
              data-active={i === active}
              className="command-result"
              onMouseEnter={() => setActive(i)}
              onClick={() => go(item.path)}
            >
              <Icon size={17} />
              <span>
                <strong>{item.name}</strong>
                <small>
                  {item.type} / {item.detail}
                </small>
              </span>
              <ArrowUpRight size={15} />
            </button>
          );
        })}
        {!results.length && (
          <p className="resource-state">Keine Treffer für diese Suche.</p>
        )}
      </div>
      {data.status !== "success" && (
        <Resource resource={data}>{() => null}</Resource>
      )}
      <div className="command-footer">
        Pfeiltasten zum Navigieren · Enter zum Öffnen · Esc zum Schließen
      </div>
    </dialog>
  );
}
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    const show = () => setOpen(true);
    window.addEventListener("keydown", key);
    window.addEventListener("telegrow:search", show);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("telegrow:search", show);
    };
  }, []);
  return open ? <SearchContent close={() => setOpen(false)} /> : null;
}
