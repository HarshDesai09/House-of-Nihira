import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import heroRing from "@/assets/hero-ring.jpg";
import { HeroBackdrop } from "./HeroCopy";

/**
 * Scroll-cinematic hero. A pinned stage (200vh of scroll) where the product
 * zooms/rotates as you scroll while the intro copy cross-fades into the
 * call-to-action — Apple-product-page storytelling.
 */

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const fadeOut = (p: number, a: number, b: number) => clamp01(1 - (p - a) / (b - a));
const fadeIn = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

export function HeroScroll() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLDivElement>(null);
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

      if (imgRef.current) {
        imgRef.current.style.transform = `scale(${1 + p * 0.55}) rotate(${p * -4}deg)`;
      }
      if (introRef.current) {
        const o = fadeOut(p, 0.1, 0.5);
        introRef.current.style.opacity = String(o);
        introRef.current.style.transform = `translateY(${(1 - o) * -40}px)`;
      }
      if (outroRef.current) {
        const o = fadeIn(p, 0.5, 0.85);
        outroRef.current.style.opacity = String(o);
        outroRef.current.style.transform = `translateY(${(1 - o) * 40}px)`;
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
    <div ref={wrapRef} className="relative h-[200vh] w-full" style={{ backgroundColor: "#0A120D" }}>
      <section className="sticky top-0 h-[100svh] w-full overflow-hidden text-ivory">
        {/* Zooming product */}
        <div ref={imgRef} className="absolute inset-0 will-change-transform">
          <img
            src={heroRing}
            alt="House of Nihira — solitaire diamond ring"
            className="h-full w-full object-cover"
            fetchPriority="high"
          />
        </div>
        <HeroBackdrop />
        <div className="absolute inset-0 bg-[#0A120D]/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A120D] via-transparent to-[#0A120D]/40" />

        {/* Intro copy */}
        <div
          ref={introRef}
          className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center will-change-transform"
        >
          <p className="font-sans text-[10px] tracking-[0.45em] uppercase text-[#B8960C]">
            Mumbai · Est. 2010 · BIS Hallmarked
          </p>
          <h1 className="mt-6 font-display font-normal text-[2.75rem] sm:text-[4rem] lg:text-[5.5rem] leading-[1.0] tracking-[-0.01em]">
            <span className="text-gradient-gold">House of</span>{" "}
            <span className="text-[#F0EDE8]">Nihira</span>
          </h1>
          <p className="mt-5 font-serif text-xl sm:text-2xl lg:text-[1.65rem] font-light text-[#B8960C]/80 italic">
            Timeless Elegance. Crafted for Generations.
          </p>
        </div>

        {/* Outro copy / CTA */}
        <div
          ref={outroRef}
          className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center opacity-0 will-change-transform"
        >
          <h2 className="font-display font-normal text-[2.5rem] sm:text-[3.5rem] lg:text-[4.5rem] leading-[1.05] text-[#F0EDE8]">
            Find <span className="text-gradient-gold italic">the one.</span>
          </h2>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#F0EDE8]/65 font-light">
            Handcrafted solitaires, certified diamonds, and bridal sets — made for the moments you
            keep forever.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row sm:items-center gap-4">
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

        {/* Scroll cue */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          <span className="text-[9px] uppercase tracking-[0.4em] text-[#F0EDE8]/35">Scroll</span>
          <div className="h-8 w-px bg-gradient-to-b from-[#B8960C]/50 to-transparent" />
        </div>
      </section>
    </div>
  );
}
