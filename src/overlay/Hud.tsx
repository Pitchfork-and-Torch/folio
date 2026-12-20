import { useEffect, useRef, useState, type MouseEvent } from "react";
import { DESKS, DESK_EXITS, GAUNTLET_FAMILIES, gauntletFamilyLine, type DeskId } from "../data/desks";
import { goToDesk } from "../scroll/useScroller";
import { useFolio } from "../store/folio";
import { A11yOverlay, SkipLink } from "./A11yOverlay";

const ANNOUNCE_DELAY_MS = 450;

function XFollow() {
  return (
    <a
      className="x-follow"
      href="https://x.com/suddenlyjon"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Follow @suddenlyjon on X (opens in a new tab)"
      title="Follow @suddenlyjon on X"
    >
      <span className="x-follow-mark" aria-hidden="true">
        <svg viewBox="0 0 16 16" width="11" height="11">
          <path
            fill="currentColor"
            d="M12.6.75h2.45l-5.35 6.11L16 15.25h-4.94L7.4 10.1l-4.5 5.15H.44l5.72-6.54L0 .75h5.06l3.4 4.49L12.6.75Zm-.86 13.03h1.36L4.34 2.13H2.88l8.86 11.65Z"
          />
        </svg>
      </span>
      <span className="x-follow-handle">@suddenlyjon</span>
    </a>
  );
}

function ExitMark() {
  return (
    <svg className="exit-mark" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
      <path d="M3 9 9 3M4.25 3H9v4.75" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

function NewTabNote() {
  return <span className="sr-only"> (opens in a new tab)</span>;
}

/** Walk to a desk on a plain click. Modified clicks keep their browser meaning. */
function walkTo(id: DeskId) {
  return (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    goToDesk(id);
  };
}

export function Hud() {
  const deskId = useFolio((s) => s.desk);
  const still = useFolio((s) => s.reduced || s.hallDown);
  const desk = DESKS.find((d) => d.id === deskId) ?? DESKS[0];
  const exits = DESK_EXITS[desk.id] ?? [];
  const navRef = useRef<HTMLElement>(null);

  // Screen readers hear a desk once the walk settles, not every desk passed on the way.
  const [spokenId, setSpokenId] = useState(desk.id);
  const spoken = DESKS.find((d) => d.id === spokenId) ?? desk;
  useEffect(() => {
    const timer = window.setTimeout(() => setSpokenId(desk.id), ANNOUNCE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [desk.id]);

  useEffect(() => {
    const nav = navRef.current;
    const link = nav?.querySelector<HTMLElement>('[data-active="true"]');
    if (!nav || !link || nav.scrollWidth <= nav.clientWidth) return;
    const left = link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2;
    nav.scrollTo({ left, behavior: still ? "auto" : "smooth" });
  }, [deskId, still]);

  return (
    <div className="hud" data-desk={desk.id}>
      <SkipLink />
      <header className="brand-island">
        <XFollow />
        <a className="wordmark" href="#enter" onClick={walkTo("threshold")}>
          Folio
        </a>
        <nav className="island-nav" aria-label="Hall" ref={navRef}>
          {DESKS.map((d) => (
            <a
              key={d.id}
              href={d.hash}
              data-active={d.id === deskId ? "true" : "false"}
              aria-current={d.id === deskId ? "page" : undefined}
              onClick={walkTo(d.id)}
            >
              {d.id === "threshold" ? "Enter" : d.title}
            </a>
          ))}
        </nav>
      </header>

      <A11yOverlay>
        <section className="dock" aria-label="Current desk">
          <article className="caption">
            <div className="caption-body" key={desk.id}>
              <p className="kicker">
                {desk.kicker}
                <span className="stamp">{desk.status}</span>
              </p>
              <h2>{desk.title}</h2>
              <p className="lede">{desk.lede}</p>
              {desk.id === "gauntlet" ? (
                <p className="families">
                  {GAUNTLET_FAMILIES.length} burned. {gauntletFamilyLine(" · ")}. All FAIL.
                </p>
              ) : null}
            </div>
            {desk.href ? (
              <a className="desk-link" href={desk.href} target="_blank" rel="noopener noreferrer">
                {desk.hrefLabel}
                <ExitMark />
                <NewTabNote />
              </a>
            ) : null}
          </article>

          {exits.length ? (
            <aside className="related" aria-label="Related notes">
              {exits.map((exit) => (
                <a key={exit.title} href={exit.href} target="_blank" rel="noopener noreferrer">
                  <strong>{exit.title}</strong>
                  <span className="related-note">{exit.note}</span>
                  <ExitMark />
                  <NewTabNote />
                </a>
              ))}
            </aside>
          ) : null}
        </section>
      </A11yOverlay>

      <footer className="hud-foot">
        <p className="hint">
          {still ? "Still rooms" : "Scroll"}
          <span className="hint-keys"> or arrow keys</span>
        </p>
        <ol className="ticks" aria-hidden="true">
          {DESKS.map((d) => (
            <li key={d.id} data-on={d.id === deskId ? "true" : "false"} />
          ))}
        </ol>
        <span className="foot-gap" />
        <a className="plain-link" href="/a11y">
          Accessibility
        </a>
      </footer>

      <p className="sr-only" role="status">
        {spoken.kicker}. {spoken.title}. {spoken.status}.
      </p>
    </div>
  );
}
