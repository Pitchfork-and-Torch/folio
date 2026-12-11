import { useEffect, useLayoutEffect, useMemo } from "react";
import { PAGE_HEIGHT } from "./data/desks";
import { A11yOverlay } from "./overlay/A11yOverlay";
import { Hud } from "./overlay/Hud";
import { bindMouse } from "./scene/CameraRig";
import { GrainOverlay, World } from "./scene/World";
import { useScroller } from "./scroll/useScroller";
import { useFolio } from "./store/folio";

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

export function App() {
  const webgl = useMemo(() => hasWebGL(), []);
  useScroller();
  const reduced = useFolio((s) => s.reduced);
  const setReduced = useFolio((s) => s.setReduced);
  const setBooted = useFolio((s) => s.setBooted);

  useLayoutEffect(() => {
    if (!webgl) document.documentElement.classList.add("no-webgl");
  }, [webgl]);

  useEffect(() => {
    if (!webgl) return;
    document.documentElement.classList.add("has-js");
    const fallback = document.querySelector(".plain-fallback");
    if (fallback) {
      fallback.setAttribute("inert", "");
      fallback.setAttribute("aria-hidden", "true");
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setReduced(mq.matches);
      document.documentElement.dataset.reduced = mq.matches ? "true" : "false";
      if (mq.matches) setBooted(true);
    };
    apply();
    mq.addEventListener("change", apply);
    const unbind = bindMouse();
    return () => {
      mq.removeEventListener("change", apply);
      unbind();
    };
  }, [setReduced, setBooted, webgl]);

  if (!webgl) return null;

  return (
    <>
      <A11yOverlay />
      <div id="scroll-container">
        <div id="scroll-height" style={{ height: `calc(${PAGE_HEIGHT} * 100svh)` }} />
      </div>
      {reduced ? (
        <div className="poster" role="img" aria-label="Still of the night scriptorium">
          <img src="/poster.jpg" alt="" />
        </div>
      ) : (
        <World />
      )}
      <GrainOverlay />
      <Hud />
    </>
  );
}
