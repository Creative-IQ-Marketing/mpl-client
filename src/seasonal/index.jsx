import { lazy, Suspense } from "react";
import { useSeason } from "./season";

// One lazy chunk for the whole holiday layer; nothing loads off-season.
const load = () => import("./holiday.jsx");
const pick = (name) => lazy(() => load().then((m) => ({ default: m[name] })));

const PARTS = Object.fromEntries(
  ["HeaderGarland", "HeroWinter", "PaperFlakes", "HolidayMosaic", "FooterGreeting"].map((n) => [
    n,
    pick(n),
  ]),
);

/** Renders a holiday part only while the season is on. */
export function Holiday({ part, ...props }) {
  const on = useSeason();
  if (!on) return null;
  const Part = PARTS[part];
  return (
    <Suspense fallback={null}>
      <Part {...props} />
    </Suspense>
  );
}
