import { useState } from "react";

/*
 * Holiday season switch. index.html sets <html data-season="holiday">
 * before first paint from Dec 1 to Jan 6 (America/Chicago).
 * ?season=holiday previews it, ?season=off hides it (both stick for the session).
 */

export const isSeason = () =>
  typeof document !== "undefined" &&
  document.documentElement.dataset.season === "holiday";

/** The app renders client-side from scratch, so the first value is final. */
export const useSeason = () => useState(isSeason)[0];

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Seeded random, so drawn shapes look the same on every visit. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
