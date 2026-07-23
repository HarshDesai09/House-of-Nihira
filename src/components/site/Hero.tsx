import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import heroPoster from "@/assets/hero-ring-still.jpg";

const INK = "#0A120D";

export function Hero() {
  return (
    <section
      className="relative min-h-[100svh] w-full overflow-hidden text-ivory"
      style={{ backgroundColor: INK }}
    >
      {/* Background video (still image as poster / fallback) */}
      <div className="absolute inset-0">
        <video
          className="h-full w-full object-cover"
          poster={heroPoster}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-label="House of Nihira — Luxury Indian Jewellery"
        >
          <source src="/hero-ring.mp4" type="video/mp4" />
        </video>

        {/* Cinematic scrims — vertical weighting for the scroll cue, plus a soft
            radial behind the centered text so it stays legible over any frame. */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A120D] via-transparent to-[#0A120D]/55" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_58%_52%_at_center,rgba(10,18,13,0.5)_0%,transparent_62%)]" />
      </div>

      {/* Editorial overlay */}
      <div className="relative z-10 flex min-h-[100svh] flex-col items-center justify-center px-6 text-center">
        {/* Eyebrow flanked by gold hairlines — a quiet luxury motif */}
        <div className="flex items-center gap-4 animate-fade-up delay-100">
          <span className="h-px w-8 sm:w-12 bg-gradient-to-r from-transparent to-gold/55" />
          <span className="eyebrow-gold">Fine Jewellery · Secunderabad</span>
          <span className="h-px w-8 sm:w-12 bg-gradient-to-l from-transparent to-gold/55" />
        </div>

        {/* Tagline — the heirloom promise, in the display serif */}
        <h1 className="mt-7 max-w-[16ch] font-display font-light text-balance leading-[1.02] tracking-[-0.02em] text-[clamp(2.75rem,7vw,5rem)] animate-fade-up delay-200">
          Made to be <span className="text-gold">inherited</span>.
        </h1>

        <p className="mt-6 max-w-md text-sm sm:text-base leading-relaxed text-ivory/75 animate-fade-up delay-300">
          Handcrafted diamond, gold and bridal jewellery, made in our Secunderabad atelier.
        </p>

        {/* Actions — one solid, one quiet */}
        <div className="mt-9 flex flex-col items-center gap-4 sm:flex-row sm:gap-6 animate-fade-up delay-400">
          <Link
            to="/shop"
            className="group inline-flex items-center gap-2.5 bg-ivory px-8 py-4 text-[11px] uppercase tracking-[0.28em] text-ink transition-colors duration-500 hover:bg-gold"
          >
            Explore the Collection
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-1" />
          </Link>
          <Link
            to="/visit"
            className="link-underline text-[11px] uppercase tracking-[0.28em] text-ivory/85 transition-colors hover:text-ivory"
          >
            Visit the Atelier
          </Link>
        </div>
      </div>

      {/* Scroll cue */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-fade-in delay-400">
        <span className="text-[9px] uppercase tracking-[0.4em] text-ivory/40">Scroll</span>
        <span className="relative block h-9 w-px overflow-hidden bg-ivory/15">
          <span className="absolute inset-x-0 top-0 h-3 animate-scroll-cue bg-gradient-to-b from-gold to-transparent" />
        </span>
      </div>
    </section>
  );
}
