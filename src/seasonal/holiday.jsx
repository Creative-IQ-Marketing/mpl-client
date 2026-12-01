import { useEffect, useMemo, useRef, useState } from "react";
import { prefersReducedMotion, rng } from "./season";
import { Link } from "react-router-dom";
import mark from "./mp-mark.png";
import handsImg from "../assets/hero/optimized/slide-3-960.webp";
import "./holiday.css";

/*
 * Morales Padia Law: a holiday card from "your lawyer for life".
 * Paper, ink and wax in their own colours. Atmosphere and a greeting only.
 * - Header (every page): hand-inked evergreen garland either side of the logo
 * - Hero: gentle snow
 * - Sections: cut-paper snowflakes on threads that swing when touched
 * - Holiday section: Apple-style tiles, their pillar gift-wrapped, their tagline
 * - Footer: the garland in cream ink and the greeting
 */

const NAVY = "#234374";
const LIGHT_BLUE = "#639be3";
const CREAM = "#f3e3d3";

function useWidth(ref) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([e]) =>
      setSize({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

/* ------------------------------------------------------------------ */
/* Ink evergreen: needles drawn along any curve                         */
/* ------------------------------------------------------------------ */

function inkAlong(sample, length, seed, weight = 1) {
  const rand = rng(seed);
  const steps = Math.max(8, Math.round(length / 3.2));
  let needles = "";
  let rope = "";
  const berries = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const [x, y, tx, ty] = sample(t);
    rope += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    const tl = Math.hypot(tx, ty) || 1;
    const ux = tx / tl;
    const uy = ty / tl;
    const thick = (0.55 + 0.45 * Math.sin(Math.PI * t)) * weight;
    for (const side of [-1, 1]) {
      const ang = side * (0.75 + rand() * 0.45);
      // needles sweep back along the bough
      const dx = -(ux * Math.cos(ang) - uy * Math.sin(ang));
      const dy = -(ux * Math.sin(ang) + uy * Math.cos(ang));
      const len = (5 + rand() * 4.5) * thick;
      const ox = x + (rand() - 0.5) * 1.4;
      const oy = y + (rand() - 0.5) * 1.4;
      needles += `M${ox.toFixed(1)} ${oy.toFixed(1)}L${(ox + dx * len).toFixed(1)} ${(oy + dy * len).toFixed(1)}`;
    }
    if (i % 9 === 4 && rand() < 0.75) {
      const n = 2 + Math.round(rand());
      for (let k = 0; k < n; k++) {
        berries.push({
          x: x + (rand() - 0.5) * 7,
          y: y + (rand() - 0.2) * 6,
          r: 1.6 + rand() * 1.1,
        });
      }
    }
  }
  return { needles, rope, berries };
}

function swagSampler(x0, y0, x1, y1, sag) {
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2 + sag * 2;
  return (t) => {
    const a = (1 - t) * (1 - t);
    const b = 2 * (1 - t) * t;
    const c = t * t;
    return [
      a * x0 + b * cx + c * x1,
      a * y0 + b * cy + c * y1,
      2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx),
      2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy),
    ];
  };
}

function Bow({ x, y, color, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={color} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
      <path d="M0 0 C-4 -6 -11 -6 -10 -1 C-9 3 -3 2 0 0Z" />
      <path d="M0 0 C4 -6 11 -6 10 -1 C9 3 3 2 0 0Z" />
      <path d="M-1 1 L-5 10 M1 1 L5 10" />
      <circle cx="0" cy="0" r="1.4" fill={color} />
    </g>
  );
}

function Swags({ swags, color, berry, seed, bows = true }) {
  return swags.map((s, i) => {
    const length = Math.hypot(s.x1 - s.x0, s.y1 - s.y0) * 1.08;
    const { needles, rope, berries } = inkAlong(swagSampler(s.x0, s.y0, s.x1, s.y1, s.sag), length, seed + i * 17, s.weight ?? 1);
    return (
      <g key={i}>
        <path d={rope} fill="none" stroke={color} strokeWidth="0.9" opacity="0.6" />
        <path d={needles} fill="none" stroke={color} strokeWidth="1" strokeLinecap="round" />
        {berries.map((b, k) => (
          <circle key={k} cx={b.x} cy={b.y} r={b.r} fill={berry} />
        ))}
        {bows && (
          <>
            <Bow x={s.x0} y={s.y0} color={berry} />
            <Bow x={s.x1} y={s.y1} color={berry} />
          </>
        )}
      </g>
    );
  });
}

/* Header ------------------------------------------------------------ */

/** Garland draped either side of the logo, like a mantel. Wide screens only. */
export function HeaderGarland() {
  const ref = useRef(null);
  const { w, h } = useWidth(ref);
  const swags = useMemo(() => {
    if (!w || !h) return [];
    const y = h * 0.5;
    const sag = Math.min(24, h * 0.16);
    return [
      { x0: w * 0.2, y0: y, x1: w * 0.37, y1: y, sag, weight: 1.45 },
      { x0: w * 0.63, y0: y, x1: w * 0.8, y1: y, sag, weight: 1.45 },
    ];
  }, [w, h]);
  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 hidden lg:block">
      {w > 0 && (
        <svg width={w} height={h} className="absolute inset-0 overflow-visible">
          <Swags swags={swags} color="currentColor" berry={LIGHT_BLUE} seed={41} />
        </svg>
      )}
    </div>
  );
}

/* Hero -------------------------------------------------------------- */

function Snow({ density = 1, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    const reduced = prefersReducedMotion();
    let w = 0;
    let h = 0;
    let dpr = 1;
    let flakes = [];
    let raf = 0;
    let visible = true;
    const make = (y) => {
      const near = Math.random() < 0.2;
      return {
        x: Math.random() * w,
        y: y ?? Math.random() * h,
        r: near ? 2.4 + Math.random() * 1.6 : 0.9 + Math.random() * 1.3,
        v: near ? 0.7 + Math.random() * 0.4 : 0.3 + Math.random() * 0.35,
        a: near ? 0.85 : 0.5 + Math.random() * 0.35,
        p: Math.random() * Math.PI * 2,
      };
    };
    const layout = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const n = Math.min(140, Math.round(((w * h) / 11000) * density));
      flakes = Array.from({ length: n }, () => make());
    };
    const draw = (t) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        ctx.fillStyle = `rgba(255,255,255,${f.a})`;
        ctx.beginPath();
        ctx.arc(f.x + Math.sin(t * 0.0005 + f.p) * 10, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    const frame = (t) => {
      raf = 0;
      if (!visible || document.hidden) return;
      for (const f of flakes) {
        f.y += f.v;
        if (f.y - f.r > h) Object.assign(f, make(-6));
      }
      draw(t);
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (!raf && !reduced) raf = requestAnimationFrame(frame);
    };
    layout();
    if (reduced) draw(0);
    else start();
    const ro = new ResizeObserver(() => {
      layout();
      if (reduced) draw(0);
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
    });
    io.observe(canvas);
    const onVis = () => !document.hidden && start();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [density]);
  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute ${className}`} />;
}

export function HeroWinter() {
  return (
    <>
      <Snow className="inset-0 z-[16] h-full w-full" />
    </>
  );
}

/* Paper snowflakes -------------------------------------------------- */

function flakePath(r, seed) {
  // one arm, mirrored and repeated six times, cut from paper
  const rand = rng(seed);
  const arm = [];
  const w = r * 0.09;
  const b1 = 0.35 + rand() * 0.15;
  const b2 = 0.62 + rand() * 0.12;
  const l1 = r * (0.22 + rand() * 0.1);
  const l2 = r * (0.14 + rand() * 0.08);
  arm.push([0, -w], [r * b1, -w], [r * b1 + l1 * 0.7, -l1], [r * b1 + l1 * 0.7 + w, -l1 + w * 0.6], [r * b1 + w * 1.6, -w]);
  arm.push([r * b2, -w], [r * b2 + l2 * 0.7, -l2], [r * b2 + l2 * 0.7 + w, -l2 + w * 0.6], [r * b2 + w * 1.6, -w]);
  arm.push([r * 0.94, -w * 0.8], [r, 0]);
  const half = arm;
  const full = [...half, ...half.slice(0, -1).reverse().map(([x, y]) => [x, -y])];
  let d = "";
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3;
    const c = Math.cos(a);
    const s = Math.sin(a);
    full.forEach(([x, y], i) => {
      const X = x * c - y * s;
      const Y = x * s + y * c;
      d += `${i === 0 && k === 0 ? "M" : "L"}${X.toFixed(2)} ${Y.toFixed(2)}`;
    });
  }
  return `${d}Z`;
}

const FLAKE_SETS = {
  a: [
    { at: 0, len: 70, r: 22 },
    { at: 58, len: 132, r: 30 },
    { at: 112, len: 44, r: 16 },
  ],
  b: [
    { at: 0, len: 118, r: 26 },
    { at: 54, len: 60, r: 18 },
    { at: 100, len: 96, r: 24 },
  ],
};

function PaperFlake({ len, r, seed }) {
  const ref = useRef(null);
  const d = useMemo(() => flakePath(r, seed), [r, seed]);
  const w = r * 2 + 6;
  const h = len + r * 2 + 6;
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return undefined;
    let anim = null;
    let lastX = 0;
    const onMove = (e) => {
      lastX = e.clientX;
    };
    const onEnter = (e) => {
      const dir = e.clientX >= lastX ? 1 : -1;
      const amp = dir * (10 + Math.random() * 6);
      anim?.cancel();
      anim = el.animate(
        [0, amp, -amp * 0.7, amp * 0.45, -amp * 0.25, amp * 0.1, 0].map((deg, i) => ({
          transform: `rotate(${deg}deg)`,
          offset: i / 6,
        })),
        { duration: 2400 + len * 5, easing: "cubic-bezier(.37,0,.63,1)" },
      );
      // a paper flake also turns on its thread
      el.querySelector("[data-turn]")?.animate(
        [{ transform: "scaleX(1)" }, { transform: "scaleX(-0.6)" }, { transform: "scaleX(1)" }],
        { duration: 1600, easing: "cubic-bezier(.37,0,.63,1)" },
      );
    };
    const hit = el.querySelector("[data-hit]");
    hit.addEventListener("pointerenter", onEnter);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      anim?.cancel();
      hit.removeEventListener("pointerenter", onEnter);
      window.removeEventListener("pointermove", onMove);
    };
  }, [len]);
  return (
    <div ref={ref} style={{ width: w, height: h, transformOrigin: "50% 0" }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="block overflow-visible">
        <line x1={w / 2} y1="0" x2={w / 2} y2={len + 3} stroke="#9aa9bf" strokeWidth="0.8" />
        <g data-turn style={{ transformOrigin: `${w / 2}px ${len + r + 3}px`, transformBox: "view-box" }}>
          <path
            data-hit
            d={d}
            transform={`translate(${w / 2} ${len + r + 3}) rotate(90)`}
            fill="#fbf6ef"
            stroke="#e6d6c3"
            strokeWidth="0.6"
            style={{ filter: "drop-shadow(0 6px 8px rgb(35 67 116 / 0.22))", pointerEvents: "auto" }}
          />
          <circle cx={w / 2} cy={len + r + 3} r={r * 0.12} fill="#fbf6ef" stroke="#e6d6c3" strokeWidth="0.6" />
        </g>
      </svg>
    </div>
  );
}

export function PaperFlakes({ side = "right", set = "a", offset = 56, seed = 3 }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute top-0 z-[2] hidden lg:block" style={{ [side]: offset }}>
      {FLAKE_SETS[set].map((f, i) => (
        <div
          key={i}
          className="absolute top-0"
          style={{ [side]: f.at, transform: side === "right" ? "translateX(50%)" : "translateX(-50%)" }}
        >
          <PaperFlake {...f} seed={seed * 10 + i} />
        </div>
      ))}
    </div>
  );
}

/* Holiday section ------------------------------------------------- */

/** Their pillar monogram, gift-wrapped in navy and blue with a white ribbon. */
function WrappedPillar() {
  const X = 70;
  const Y = 58;
  return (
    <svg viewBox="0 0 140 122" className="h-full w-full" role="img" aria-label="The Morales Padia Law pillar, gift-wrapped with a white bow">
      <defs>
        <mask id="mpl-mark-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="122">
          <image href={mark} x="0" y="0" width="140" height="122" />
        </mask>
        <pattern id="mpl-st-navy" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <rect width="7" height="7" fill="#4475b5" />
          <rect width="3.5" height="7" fill={NAVY} />
        </pattern>
        <pattern id="mpl-dot-light" width="9" height="9" patternUnits="userSpaceOnUse">
          <rect width="9" height="9" fill={NAVY} />
          <circle cx="2.2" cy="2.2" r="1.9" fill="#9fc0ef" />
          <circle cx="6.7" cy="6.7" r="1.9" fill="#9fc0ef" />
        </pattern>
        <pattern id="mpl-dot-blue" width="9" height="9" patternUnits="userSpaceOnUse">
          <rect width="9" height="9" fill="#9fc0ef" />
          <circle cx="2.2" cy="2.2" r="1.9" fill="#4475b5" />
          <circle cx="6.7" cy="6.7" r="1.9" fill="#4475b5" />
        </pattern>
        <pattern id="mpl-st-cream" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="7" height="7" fill={CREAM} />
          <rect width="3.5" height="7" fill={LIGHT_BLUE} />
        </pattern>
      </defs>
      <g mask="url(#mpl-mark-mask)">
        <rect x="0" y="0" width={X} height={Y} fill="url(#mpl-st-navy)" />
        <rect x={X} y="0" width={140 - X} height={Y} fill="url(#mpl-dot-light)" />
        <rect x="0" y={Y} width={X} height={122 - Y} fill="url(#mpl-dot-blue)" />
        <rect x={X} y={Y} width={140 - X} height={122 - Y} fill="url(#mpl-st-cream)" />
        <rect x={X - 2.2} y="0" width="4.4" height="122" fill="#ffffff" />
        <rect x="0" y={Y - 2.2} width="140" height="4.4" fill="#ffffff" />
      </g>
      <g transform={`translate(${X} ${Y})`} fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M0 0 C-6 -13 -21 -12 -18 -2 C-16 4 -7 3 0 0Z" />
        <path d="M0 0 C6 -13 21 -12 18 -2 C16 4 7 3 0 0Z" />
        <path d="M-1 2 L-9 17 M1 2 L9 17" />
      </g>
      <circle cx={X} cy={Y} r="3.6" fill="#ffffff" />
    </svg>
  );
}

export function HolidayMosaic() {
  const ref = useRef(null);
  const [shown, setShown] = useState(prefersReducedMotion);
  useEffect(() => {
    if (shown || !ref.current) return undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [shown]);

  const tile = (extra) => `mpl-tile relative overflow-hidden ${shown ? "is-in" : ""} ${extra}`;
  const delay = (i) => ({ transitionDelay: `${i * 70}ms` });

  return (
    <section ref={ref} aria-labelledby="mpl-holidays-title" className="bg-white">
      <div className="grid grid-cols-2 lg:grid-cols-12 lg:grid-rows-[24rem_22rem]">
        <div className={tile("order-1 col-span-2 flex h-[20rem] items-center justify-center bg-[#f8efe5] lg:order-none lg:col-span-6 lg:col-start-4 lg:row-start-1 lg:h-auto")} style={delay(1)}>
          <div className="mpl-wrapped h-[58%] w-[52%]">
            <WrappedPillar />
          </div>
        </div>

        <div className={tile("order-3 h-56 bg-black lg:order-none lg:col-span-3 lg:col-start-1 lg:row-start-1 lg:h-auto")} style={delay(0)}>
          <img src={handsImg} alt="A family's hands held together" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        </div>

        <div
          aria-hidden="true"
          className={tile("order-5 h-56 lg:order-none lg:col-span-3 lg:col-start-10 lg:row-start-1 lg:h-auto")}
          style={{ ...delay(2), background: `repeating-linear-gradient(45deg, ${NAVY} 0 30px, #4475b5 30px 60px)` }}
        />

        <div className={tile("order-2 col-span-2 flex flex-col items-center justify-center px-8 py-16 text-center text-white lg:order-none lg:col-span-7 lg:col-start-1 lg:row-start-2 lg:py-0")} style={{ ...delay(3), background: NAVY }}>
          <h2 id="mpl-holidays-title" className="font-serif text-[clamp(2.6rem,4.4vw,3.9rem)] leading-none text-white">
            Happy Holidays.
          </h2>
          <p className="mt-4 font-serif text-2xl italic text-[#9fc0ef] md:text-[1.75rem]">Your lawyer for life.</p>
          <p className="mt-3 max-w-md text-sm text-white/70">
            Family law, estate planning, probate and criminal defense for San Antonio families.
          </p>
          <Link
            to="/contact"
            className="mt-8 inline-flex items-center justify-center bg-white px-9 py-3.5 text-sm font-light uppercase tracking-widest text-mpl-navy transition-colors hover:bg-gray-100"
          >
            Book Now
          </Link>
        </div>

        <div
          aria-hidden="true"
          className={tile("order-6 h-56 lg:order-none lg:col-span-2 lg:col-start-8 lg:row-start-2 lg:h-auto")}
          style={{ ...delay(4), backgroundColor: CREAM, backgroundImage: `radial-gradient(${LIGHT_BLUE} 28%, transparent 30%)`, backgroundSize: "34px 34px" }}
        />

        <div className={tile("order-4 h-56 bg-[#e9eef6] lg:order-none lg:col-span-3 lg:col-start-10 lg:row-start-2 lg:h-auto")} style={delay(5)}>
          <img src="/team/trisha.webp" alt="Trisha Morales Padia, founder of Morales Padia Law" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-top" />
        </div>
      </div>
    </section>
  );
}

/* Footer ------------------------------------------------------------ */

export function FooterGreeting() {
  const ref = useRef(null);
  const { w } = useWidth(ref);
  const h = 64;
  const swags = useMemo(() => {
    if (!w) return [];
    const n = w > 900 ? 3 : 2;
    const step = w / n;
    return Array.from({ length: n }, (_, i) => ({
      x0: i * step + 10,
      y0: 8,
      x1: (i + 1) * step - 10,
      y1: 8,
      sag: 20,
      weight: 1.2,
    }));
  }, [w]);
  return (
    <div className="mb-12 border-b border-white/10 pb-12 text-center">
      <div ref={ref} aria-hidden="true" className="relative h-[64px] w-full">
        {w > 0 && (
          <svg width={w} height={h} className="absolute inset-0 overflow-visible">
            <Swags swags={swags} color={CREAM} berry={LIGHT_BLUE} seed={9} />
          </svg>
        )}
      </div>
      <p className="mt-6 font-serif text-3xl italic text-white md:text-4xl">Happy Holidays</p>
      <p className="mt-2 text-xs uppercase tracking-[0.28em] text-white/60">from all of us at Morales Padia Law</p>
    </div>
  );
}
