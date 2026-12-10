import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import ringSprite from "@/assets/ring-rotate.webp";
import { HeroBackdrop } from "./HeroCopy";

/**
 * Scroll-driven 360 spin. A pinned stage where scrolling rotates the ring
 * through the turntable sprite (49 real frames) while the intro copy
 * cross-fades into the call-to-action. Hands-free, cinematic.
 */

const COLS = 7;
const ROWS = 7;
const LAST = COLS * ROWS - 1;

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const fadeOut = (p: number, a: number, b: number) => clamp01(1 - (p - a) / (b - a));
const fadeIn = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

export function HeroSpin() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const outroRef = useRef<HTMLDivElement>(null);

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

      if (ringRef.current) {
        const f = Math.round(p * LAST);
        const col = f % COLS;
        const row = Math.floor(f / COLS);
        ringRef.current.style.backgroundPosition = `${(col / (COLS - 1)) * 100}% ${(row / (ROWS - 1)) * 100}%`;
      }
      if (introRef.current) {
        const o = fadeOut(p, 0.12, 0.42);
        introRef.current.style.opacity = String(o);
        introRef.current.style.transform = `translateY(${(1 - o) * -36}px)`;
      }
      if (outroRef.current) {
        const o = fadeIn(p, 0.55, 0.85);
        outroRef.current.style.opacity = String(o);
        outroRef.current.style.transform = `translateY(${(1 - o) * 36}px)`;
      }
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
    <div ref={wrapRef} className="relative h-[260vh] w-full" style={{ backgroundColor: "#0A120D" }}>
      <section className="sticky top-0 h-[100svh] w-full overflow-hidden text-ivory">
        <HeroBackdrop />

        {/* Rotating ring */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            ref={ringRef}
            className="aspect-[420/236] h-[78%] max-h-none sm:h-[88%]"
            style={{
              backgroundImage: `url(${ringSprite})`,
              backgroundSize: `${COLS * 100}% ${ROWS * 100}%`,
              backgroundRepeat: "no-repeat",
              backgroundPosition: "0% 0%",
            }}
          />
        </div>

        {/* Intro copy */}
        <div
          ref={introRef}
          className="absolute inset-x-0 top-[16%] z-10 flex flex-col items-center px-6 text-center will-change-transform"
          style={{ textShadow: "0 2px 30px rgba(0,0,0,0.6)" }}
        >
          <p className="font-sans text-[10px] tracking-[0.45em] uppercase text-[#B8960C]">
            Mumbai · Est. 2010 · BIS Hallmarked
          </p>
          <h1 className="mt-5 font-display font-normal text-[2.5rem] sm:text-[4rem] lg:text-[5.25rem] leading-[1.0] tracking-[-0.01em]">
            <span className="text-gradient-gold">House of</span>{" "}
            <span className="text-[#F0EDE8]">Nihira</span>
          </h1>
          <p className="mt-4 font-serif text-lg sm:text-2xl font-light text-[#B8960C]/80 italic">
            Timeless Elegance. Crafted for Generations.
          </p>
        </div>

        {/* Outro copy / CTA */}
        <div
          ref={outroRef}
          className="absolute inset-x-0 bottom-[14%] z-10 flex flex-col items-center px-6 text-center opacity-0 will-change-transform"
          style={{ textShadow: "0 2px 30px rgba(0,0,0,0.6)" }}
        >
          <h2 className="font-display font-normal text-[2rem] sm:text-[3rem] lg:text-[3.75rem] leading-[1.05] text-[#F0EDE8]">
            Find <span className="text-gradient-gold italic">the one.</span>
          </h2>
          <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4">
            <Link
              to="/shop"
              className="inline-flex items-center justify-center gap-3 bg-primary text-primary-foreground px-10 py-4 text-[11px] uppercase tracking-[0.3em] hover:bg-[#2D6A4F] transition-colors duration-500 font-medium"
            >
              Explore Collections
            </Link>
            <Link
              to="/shop"
              search={{ c: "bridal" }}
              className="inline-flex items-center justify-center gap-3 text-[11px] uppercase tracking-[0.3em] text-[#B8960C] border border-[#B8960C]/50 px-10 py-4 hover:bg-[#B8960C] hover:text-white transition-all duration-500"
            >
              Bridal Collection
            </Link>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          <span className="text-[9px] uppercase tracking-[0.4em] text-[#F0EDE8]/35">Scroll</span>
          <div className="h-8 w-px bg-gradient-to-b from-[#B8960C]/50 to-transparent" />
        </div>
      </section>
    </div>
  );
}
