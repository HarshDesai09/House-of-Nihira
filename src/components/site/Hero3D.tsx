import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import heroRing from "@/assets/hero-ring.jpg";

/**
 * Interactive hero — a real product image (solitaire on golden silk) brought
 * to life with cursor-driven 3D parallax: the photo tilts in perspective, a
 * specular sheen tracks the pointer, and a sparkle layer drifts at a deeper
 * parallax. Pure CSS/JS, no WebGL. Respects prefers-reduced-motion.
 */

const SPARKLES = [
  { top: "22%", left: "62%", size: 5, delay: 0 },
  { top: "34%", left: "78%", size: 3, delay: 0.6 },
  { top: "48%", left: "55%", size: 4, delay: 1.2 },
  { top: "30%", left: "70%", size: 6, delay: 0.3 },
  { top: "58%", left: "82%", size: 3, delay: 1.6 },
  { top: "18%", left: "84%", size: 4, delay: 0.9 },
  { top: "66%", left: "64%", size: 5, delay: 2.0 },
  { top: "40%", left: "88%", size: 3, delay: 1.4 },
];

export function Hero3D() {
  const stageRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const sparkRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let raf = 0;
    let tx = 0;
    let ty = 0; // target
    let cx = 0;
    let cy = 0; // current (eased)
    const start = performance.now();

    const render = (now: number) => {
      const t = (now - start) / 1000;
      const floatY = Math.sin(t * 0.7) * 9; // gentle idle drift
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      if (imageRef.current) {
        imageRef.current.style.transform = `rotateY(${cx * 7}deg) rotateX(${-cy * 7}deg) scale(1.06) translate3d(${cx * -14}px, ${cy * -14 + floatY}px, 0)`;
      }
      if (sparkRef.current) {
        sparkRef.current.style.transform = `translate3d(${cx * -36}px, ${cy * -36}px, 0)`;
      }
      if (sheenRef.current) {
        sheenRef.current.style.background = `radial-gradient(40% 55% at ${50 + cx * 45}% ${42 + cy * 45}%, rgba(255,244,214,0.28), rgba(255,244,214,0) 70%)`;
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
    };
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <section
      ref={stageRef}
      className="relative min-h-[100svh] w-full overflow-hidden text-ivory"
      style={{ backgroundColor: "#0A120D", perspective: "1400px" }}
    >
      {/* Cinematic spotlight backdrop */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 70% 35%, rgba(184,150,12,0.14) 0%, rgba(10,18,13,0) 45%), radial-gradient(80% 70% at 75% 60%, rgba(45,106,79,0.18) 0%, rgba(10,18,13,0) 60%)",
        }}
      />

      {/* Parallax product stage — right half on desktop, full bleed on mobile */}
      <div className="absolute inset-0 lg:left-[34%]" style={{ transformStyle: "preserve-3d" }}>
        <div
          ref={imageRef}
          className="absolute inset-0 will-change-transform"
          style={{ transform: "scale(1.06)", transformStyle: "preserve-3d" }}
        >
          <img
            src={heroRing}
            alt="House of Nihira — solitaire diamond engagement ring"
            className="h-full w-full object-cover"
            fetchPriority="high"
          />
        </div>

        {/* Pointer-tracked specular sheen */}
        <div ref={sheenRef} className="pointer-events-none absolute inset-0 mix-blend-screen" />

        {/* Deeper-parallax sparkle layer */}
        <div ref={sparkRef} className="pointer-events-none absolute inset-0 will-change-transform">
          {SPARKLES.map((s, i) => (
            <span
              key={i}
              className="absolute rounded-full bg-[#FFF6D8] animate-twinkle"
              style={{
                top: s.top,
                left: s.left,
                width: s.size,
                height: s.size,
                animationDelay: `${s.delay}s`,
                boxShadow: "0 0 8px 2px rgba(255,246,216,0.7)",
              }}
            />
          ))}
        </div>

        {/* Move-to-explore affordance */}
        <div className="pointer-events-none absolute bottom-10 left-1/2 -translate-x-1/2 hidden items-center gap-2 lg:flex">
          <span className="h-px w-6 bg-[#B8960C]/40" />
          <span className="text-[10px] uppercase tracking-[0.32em] text-[#F0EDE8]/45">
            Move to explore
          </span>
          <span className="h-px w-6 bg-[#B8960C]/40" />
        </div>
      </div>

      {/* Readability scrim so the copy holds over the image */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0A120D] via-[#0A120D]/85 lg:via-[#0A120D]/55 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0A120D]/85 via-transparent to-[#0A120D]/30 lg:hidden" />

      {/* Content */}
      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-12 min-h-[100svh] flex flex-col justify-center pt-32 pb-24 pointer-events-none">
        <div className="max-w-2xl [&_a]:pointer-events-auto">
          <p className="font-sans text-[10px] tracking-[0.45em] uppercase text-[#B8960C] animate-fade-up delay-100">
            Mumbai · Est. 2010 · BIS Hallmarked
          </p>

          <h1 className="mt-8 font-display font-normal text-[2.5rem] sm:text-[3.5rem] lg:text-[5rem] leading-[1.0] tracking-[-0.01em] text-balance animate-fade-up delay-200">
            <span className="text-gradient-gold">House of</span>
            <br />
            <span className="text-[#F0EDE8]">Nihira</span>
          </h1>

          <p className="mt-6 font-serif text-xl sm:text-2xl lg:text-[1.65rem] font-light text-[#B8960C]/80 italic animate-fade-up delay-300">
            Timeless Elegance. Crafted for Generations.
          </p>

          <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-[#F0EDE8]/60 font-light animate-fade-up delay-400">
            Discover handcrafted jewellery that celebrates love, heritage, beauty, and life's most
            precious moments.
          </p>

          <div className="mt-12 flex flex-col sm:flex-row sm:items-center gap-4 animate-fade-up delay-500">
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

          {/* Trust indicators */}
          <div className="mt-16 flex flex-wrap gap-8 animate-fade-up delay-600">
            {["BIS Hallmarked", "IGI Certified", "Free Shipping in India", "Lifetime Support"].map(
              (t) => (
                <div key={t} className="flex items-center gap-2">
                  <span className="h-px w-5 bg-[#B8960C]/50" />
                  <span className="text-[10px] uppercase tracking-[0.28em] text-[#F0EDE8]/40">
                    {t}
                  </span>
                </div>
              ),
            )}
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-6 lg:left-12 flex flex-col items-center gap-2">
        <span className="text-[9px] uppercase tracking-[0.4em] text-[#F0EDE8]/35">Scroll</span>
        <div className="h-8 w-px bg-gradient-to-b from-[#B8960C]/50 to-transparent" />
      </div>
    </section>
  );
}
