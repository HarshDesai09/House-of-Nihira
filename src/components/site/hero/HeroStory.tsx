import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import heroRing from "@/assets/hero-ring.jpg";
import diamondMacro from "@/assets/diamond-macro.jpg";
import ringEmerald from "@/assets/p-ring-emerald.jpg";
import ringSapphire from "@/assets/p-ring-sapphire.jpg";
import necklace from "@/assets/product-necklace.jpg";
import { HeroBackdrop } from "./HeroCopy";

/**
 * Scroll story chapters. A pinned three-act narrative driven by scroll:
 *   1. Hero ring + headline
 *   2. Macro diamond + certification line
 *   3. Collection reveal grid + CTA
 * Each act cross-fades and drifts with scroll progress.
 */

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const fadeIn = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const band = (p: number, a: number, b: number, c: number, d: number) =>
  Math.min(fadeIn(p, a, b), 1 - fadeIn(p, c, d));

const CARDS = [
  { img: ringEmerald, name: "Emerald Solitaires", search: { c: "rings" } as const },
  { img: ringSapphire, name: "Sapphire Halos", search: { c: "rings" } as const },
  { img: necklace, name: "Heritage Necklaces", search: { c: "necklaces" } as const },
];

export function HeroStory() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const act1 = useRef<HTMLDivElement>(null);
  const act1Img = useRef<HTMLImageElement>(null);
  const act2 = useRef<HTMLDivElement>(null);
  const act2Img = useRef<HTMLImageElement>(null);
  const act3 = useRef<HTMLDivElement>(null);
  const cards = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    let ticking = false;

    const apply = () => {
      ticking = false;
      const vh = window.innerHeight;
      const range = wrap.offsetHeight - vh;
      const p = reduced ? 0 : clamp01(-wrap.getBoundingClientRect().top / range);

      const o1 = reduced ? 1 : 1 - fadeIn(p, 0.24, 0.36);
      const o2 = reduced ? 0 : band(p, 0.3, 0.42, 0.58, 0.7);
      const o3 = reduced ? 0 : fadeIn(p, 0.64, 0.76);

      if (act1.current) act1.current.style.opacity = String(o1);
      if (act1Img.current) act1Img.current.style.transform = `scale(${1 + p * 0.25})`;
      if (act2.current) act2.current.style.opacity = String(o2);
      if (act2Img.current)
        act2Img.current.style.transform = `scale(${1.08 + clamp01(p - 0.3) * 0.35})`;
      if (act3.current) act3.current.style.opacity = String(o3);
      if (cards.current) cards.current.style.transform = `translateY(${(1 - o3) * 60}px)`;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      raf = requestAnimationFrame(apply);
    };

    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div ref={wrapRef} className="relative h-[340vh] w-full" style={{ backgroundColor: "#0A120D" }}>
      <section className="sticky top-0 h-[100svh] w-full overflow-hidden text-ivory">
        {/* Act 1 — hero ring */}
        <div ref={act1} className="absolute inset-0">
          <img
            ref={act1Img}
            src={heroRing}
            alt="House of Nihira — solitaire diamond ring"
            className="h-full w-full object-cover will-change-transform"
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-[#0A120D]/45" />
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center">
            <p className="font-sans text-[10px] tracking-[0.45em] uppercase text-[#B8960C]">
              Mumbai · Est. 2010 · BIS Hallmarked
            </p>
            <h1 className="mt-6 font-display font-normal text-[2.75rem] sm:text-[4rem] lg:text-[5.5rem] leading-[1.0] tracking-[-0.01em]">
              <span className="text-gradient-gold">House of</span>{" "}
              <span className="text-[#F0EDE8]">Nihira</span>
            </h1>
            <p className="mt-5 font-serif text-xl sm:text-2xl font-light text-[#B8960C]/80 italic">
              Timeless Elegance. Crafted for Generations.
            </p>
          </div>
        </div>

        {/* Act 2 — macro diamond */}
        <div ref={act2} className="absolute inset-0 opacity-0">
          <img
            ref={act2Img}
            src={diamondMacro}
            alt="Macro view of an IGI-certified brilliant-cut diamond"
            className="h-full w-full object-cover will-change-transform"
          />
          <div className="absolute inset-0 bg-[#0A120D]/40" />
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center">
            <p className="font-sans text-[10px] tracking-[0.45em] uppercase text-[#B8960C]">
              IGI Certified · BIS Hallmarked
            </p>
            <h2 className="mt-5 font-display font-normal text-[2.25rem] sm:text-[3.5rem] lg:text-[4.5rem] leading-[1.05] text-[#F0EDE8]">
              Brilliance, <span className="text-gradient-gold italic">certified.</span>
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#F0EDE8]/70 font-light">
              Every stone hand-selected and independently graded for cut, clarity, colour and carat.
            </p>
          </div>
        </div>

        {/* Act 3 — collection reveal */}
        <div
          ref={act3}
          className="absolute inset-0 opacity-0"
          style={{ backgroundColor: "#0A120D" }}
        >
          <HeroBackdrop />
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6">
            <h2 className="font-display font-normal text-[2rem] sm:text-[3rem] lg:text-[3.75rem] leading-[1.05] text-center text-[#F0EDE8]">
              Explore the <span className="text-gradient-gold italic">Maison.</span>
            </h2>
            <div
              ref={cards}
              className="mt-12 grid w-full max-w-5xl grid-cols-1 sm:grid-cols-3 gap-5 will-change-transform"
            >
              {CARDS.map((c) => (
                <Link
                  key={c.name}
                  to="/shop"
                  search={c.search}
                  className="group relative aspect-[4/5] overflow-hidden border border-[#B8960C]/20"
                >
                  <img
                    src={c.img}
                    alt={c.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A120D] via-[#0A120D]/20 to-transparent" />
                  <span className="absolute bottom-5 left-5 right-5 font-display text-lg text-[#F0EDE8]">
                    {c.name}
                  </span>
                </Link>
              ))}
            </div>
            <Link
              to="/shop"
              className="mt-12 inline-flex items-center justify-center gap-3 bg-primary text-primary-foreground px-10 py-4 text-[11px] uppercase tracking-[0.3em] hover:bg-[#2D6A4F] transition-colors duration-500 font-medium"
            >
              Explore Collections
            </Link>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2">
          <span className="text-[9px] uppercase tracking-[0.4em] text-[#F0EDE8]/35">Scroll</span>
          <div className="h-8 w-px bg-gradient-to-b from-[#B8960C]/50 to-transparent" />
        </div>
      </section>
    </div>
  );
}
