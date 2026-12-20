import type { ReactNode } from "react";
import { DESKS, RELATED } from "../data/desks";

export function SkipLink() {
  return (
    <a
      className="a11y-skip"
      href="#main"
      onClick={(e) => {
        e.preventDefault();
        document.getElementById("main")?.focus();
      }}
    >
      Skip to desks
    </a>
  );
}

/**
 * Main landmark of the hall. The visible caption comes first so the skip link
 * lands next to it. The full dossier follows for screen readers only.
 */
export function A11yOverlay({ children }: { children: ReactNode }) {
  return (
    <main id="main" className="hud-main" tabIndex={-1}>
      <h1 className="sr-only">Folio</h1>
      {children}
      <div id="desks" className="sr-only">
        <h2>All desks</h2>
        <nav aria-label="Research desks">
          <ul>
            {DESKS.map((d) => (
              <li key={d.id}>
                <a href={d.hash} tabIndex={-1}>
                  {d.title}
                </a>
              </li>
            ))}
            <li>
              <a href="/a11y" tabIndex={-1}>
                Accessibility statement
              </a>
            </li>
          </ul>
        </nav>
        {DESKS.map((d) => (
          <section key={d.id} id={d.hash.slice(1)} aria-labelledby={`${d.id}-h`}>
            <h3 id={`${d.id}-h`}>{d.title}</h3>
            <p>{d.lede}</p>
            <ul>
              {d.facts.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            {d.href ? (
              <p>
                <a href={d.href} tabIndex={-1}>
                  {d.hrefLabel}
                </a>
              </p>
            ) : null}
          </section>
        ))}
        <section aria-labelledby="related-h">
          <h3 id="related-h">Related</h3>
          <ul>
            {RELATED.map((r) => (
              <li key={r.title}>
                <a href={r.href} tabIndex={-1}>
                  {r.title}
                </a>{" "}
                - {r.note}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
