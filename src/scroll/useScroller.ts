import Lenis from "lenis";
import { useEffect } from "react";
import { DESKS, type DeskId } from "../data/desks";
import {
  deskByHash,
  readLastDeskHash,
  scrollProgress,
  syncDeskFromProgress,
  useFolio,
} from "../store/folio";

const WALK_LERP = 0.11;
const STILL_LERP = 1;
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

let lenisRef: Lenis | null = null;

/** Desk a programmatic walk is heading for. Lets repeated key presses chain. */
let headingFor: DeskId | null = null;

export function getLenis() {
  return lenisRef;
}

export function scrollToHash(hash: string) {
  const desk = deskByHash(hash);
  const lenis = lenisRef;
  if (!desk || !lenis) return;
  const limit = lenis.limit || 1;
  const t = desk.id === "threshold" ? 0 : (desk.range.start + desk.range.end) / 2;
  headingFor = desk.id;
  lenis.scrollTo(t * limit, {
    immediate: window.matchMedia(REDUCED_QUERY).matches,
    onComplete: () => {
      headingFor = null;
    },
  });
}

export function goToDesk(id: DeskId) {
  const desk = DESKS.find((d) => d.id === id);
  if (!desk) return;
  history.replaceState(null, "", desk.hash);
  scrollToHash(desk.hash);
}

export function stepDesk(delta: 1 | -1) {
  const from = headingFor ?? useFolio.getState().desk;
  const index = DESKS.findIndex((d) => d.id === from);
  const next = DESKS[Math.min(DESKS.length - 1, Math.max(0, index + delta))];
  if (next.id !== from) goToDesk(next.id);
}

function isTypingTarget(target: EventTarget | null) {
  return target instanceof Element && target.closest("input, textarea, select, [contenteditable]") !== null;
}

function onDeskKey(event: KeyboardEvent) {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (isTypingTarget(event.target)) return;
  switch (event.key) {
    case "ArrowDown":
    case "PageDown":
      stepDesk(1);
      break;
    case "ArrowUp":
    case "PageUp":
      stepDesk(-1);
      break;
    case "Home":
      goToDesk(DESKS[0].id);
      break;
    case "End":
      goToDesk(DESKS[DESKS.length - 1].id);
      break;
    default:
      return;
  }
  event.preventDefault();
}

export function useScroller() {
  useEffect(() => {
    const wrapper = document.getElementById("scroll-container");
    const content = document.getElementById("scroll-height");
    if (!wrapper || !content) return;

    const motion = window.matchMedia(REDUCED_QUERY);
    const lenis = new Lenis({
      wrapper,
      content,
      // Wheel input counts anywhere in the window, including over the HUD.
      eventsTarget: window,
      lerp: motion.matches ? STILL_LERP : WALK_LERP,
      wheelMultiplier: 0.88,
      touchMultiplier: 1.15,
    });
    lenisRef = lenis;

    const onScroll = () => {
      const limit = lenis.limit || 1;
      const p = limit > 0 ? lenis.scroll / limit : 0;
      scrollProgress.set(p);
      syncDeskFromProgress(p);
    };
    lenis.on("scroll", onScroll);

    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const applyHash = () => {
      if (location.hash) {
        scrollToHash(location.hash);
        return;
      }
      const last = readLastDeskHash();
      if (last) scrollToHash(last);
    };
    const onMotionChange = () => {
      lenis.options.lerp = motion.matches ? STILL_LERP : WALK_LERP;
    };
    const onManualScroll = () => {
      headingFor = null;
    };

    window.addEventListener("hashchange", applyHash);
    window.addEventListener("keydown", onDeskKey);
    window.addEventListener("wheel", onManualScroll, { passive: true });
    window.addEventListener("touchstart", onManualScroll, { passive: true });
    motion.addEventListener("change", onMotionChange);
    requestAnimationFrame(applyHash);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", applyHash);
      window.removeEventListener("keydown", onDeskKey);
      window.removeEventListener("wheel", onManualScroll);
      window.removeEventListener("touchstart", onManualScroll);
      motion.removeEventListener("change", onMotionChange);
      lenis.destroy();
      lenisRef = null;
      headingFor = null;
    };
  }, []);
}
