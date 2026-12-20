import { useEffect, useLayoutEffect, useMemo } from "react";
import { Boundary } from "./Boundary";
import { PAGE_HEIGHT } from "./data/desks";
import { Hud } from "./overlay/Hud";
import { bindMouse } from "./scene/CameraRig";
import { GrainOverlay, World } from "./scene/World";
import { useScroller } from "./scroll/useScroller";
import { useFolio } from "./store/folio";

/** Longest the veil waits on slow textures before the HUD shows anyway. */
const VEIL_LIMIT_MS = 8000;

const root = document.documentElement;

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/** The hall takes the page. The plain dossier leaves the tab order and the accessibility tree. */
function enterHall() {
  root.classList.remove("no-webgl", "hall-failed");
  root.classList.add("has-js");
  root.dataset.hall = "open";
  const fallback = document.querySelector<HTMLElement>(".plain-fallback");
  if (fallback) {
    fallback.setAttribute("inert", "");
    fallback.setAttribute("aria-hidden", "true");
    fallback.hidden = true;
  }
}

/** The hall cannot run here. The plain dossier becomes the page again. */
function leaveHall(reason: "no-webgl" | "hall-failed") {
  root.classList.remove("has-js", "is-lit");
  root.classList.add(reason);
  delete root.dataset.hall;
  const fallback = document.querySelector<HTMLElement>(".plain-fallback");
  if (fallback) {
    fallback.removeAttribute("inert");
    fallback.removeAttribute("aria-hidden");
    fallback.hidden = false;
  }
}

function Poster() {
  return (
    <div className="poster" role="img" aria-label="Still of the night scriptorium">
      <img src="/poster.jpg" alt="" />
    </div>
  );
}

function HallPage() {
  const webgl = useMemo(() => hasWebGL(), []);
  useScroller();
  const booted = useFolio((s) => s.booted);
  const reduced = useFolio((s) => s.reduced);
  const hallDown = useFolio((s) => s.hallDown);
  const setReduced = useFolio((s) => s.setReduced);
  const setBooted = useFolio((s) => s.setBooted);
  const setHallDown = useFolio((s) => s.setHallDown);

  useLayoutEffect(() => {
    if (!webgl) leaveHall("no-webgl");
  }, [webgl]);

  useEffect(() => {
    if (!webgl) return;
    enterHall();
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setReduced(mq.matches);
      root.dataset.reduced = mq.matches ? "true" : "false";
      if (mq.matches) setBooted(true);
    };
    apply();
    mq.addEventListener("change", apply);
    const unbind = bindMouse();
    const veilLimit = window.setTimeout(() => setBooted(true), VEIL_LIMIT_MS);
    return () => {
      mq.removeEventListener("change", apply);
      unbind();
      window.clearTimeout(veilLimit);
    };
  }, [setReduced, setBooted, webgl]);

  useEffect(() => {
    if (webgl) root.classList.toggle("is-lit", booted);
  }, [booted, webgl]);

  if (!webgl) return null;

  const onHallDown = () => {
    setHallDown(true);
    setBooted(true);
  };

  return (
    <>
      <div id="scroll-container" tabIndex={-1}>
        <div id="scroll-height" style={{ height: `calc(${PAGE_HEIGHT} * 100svh)` }} />
      </div>
      {reduced || hallDown ? (
        <Poster />
      ) : (
        <Boundary onFail={onHallDown}>
          <World />
        </Boundary>
      )}
      <GrainOverlay />
      <Hud />
    </>
  );
}

export function App() {
  return (
    <Boundary onFail={() => leaveHall("hall-failed")}>
      <HallPage />
    </Boundary>
  );
}
