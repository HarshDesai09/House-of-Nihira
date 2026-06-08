import { Suspense, lazy, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import heroPoster from "@/assets/hero-ring-still.jpg";

// three.js / R3F is heavy and browser-only — load it client-side, after mount.
const RingScene = lazy(() => import("./ring3d/RingScene"));

export function Hero3D() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <section
      className="relative min-h-[100svh] w-full overflow-hidden text-ivory"
      style={{ backgroundColor: "#0A120D" }}
    >
      {/* Cinematic spotlight backdrop */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 70% 35%, rgba(184,150,12,0.12) 0%, rgba(10,18,13,0) 45%), radial-gradient(80% 70% at 75% 60%, rgba(45,106,79,0.18) 0%, rgba(10,18,13,0) 60%)",
        }}
      />

      {/* 3D ring stage — right half on desktop, full bleed on mobile */}
      <div className="absolute inset-0 lg:left-[38%]">
        {/* Poster as instant paint + WebGL fallback */}
        <img
          src={heroPoster}
          alt=""
          aria-hidden
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
            mounted ? "opacity-0" : "opacity-70"
          }`}
          fetchPriority="high"
        />
        {mounted && (
          <Suspense fallback={null}>
            <div className="absolute inset-0">
              <RingScene />
            </div>
          </Suspense>
        )}

        {/* Drag-to-rotate affordance */}
        <div className="pointer-events-none absolute bottom-10 left-1/2 -translate-x-1/2 hidden items-center gap-2 lg:flex">
          <span className="h-px w-6 bg-[#B8960C]/40" />
          <span className="text-[10px] uppercase tracking-[0.32em] text-[#F0EDE8]/45">
            Drag to rotate
          </span>
          <span className="h-px w-6 bg-[#B8960C]/40" />
        </div>
      </div>

      {/* Readability scrim so the copy holds over the 3D stage */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0A120D] via-[#0A120D]/80 lg:via-[#0A120D]/55 to-transparent" />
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
