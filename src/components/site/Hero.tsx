import heroPoster from "@/assets/hero-ring-still.jpg";
import { Link } from "@tanstack/react-router";

export function Hero({
  tagline,
  intro,
  ctaPrimary,
  ctaSecondary,
}: {
  tagline?: string;
  intro?: string;
  ctaPrimary?: string;
  ctaSecondary?: string;
} = {}) {
  return (
    <section
      className="relative min-h-[100svh] w-full overflow-hidden text-ivory"
      style={{ backgroundColor: "#0A120D" }}
    >
      {/* Background video (still image as poster / fallback) */}
      <div className="absolute inset-0">
        <video
          className="h-full w-full object-cover opacity-85"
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
        {/* Emerald-tinted gradient overlay for Ivory Maison */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A120D]/90 via-[#0A120D]/55 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A120D]/70 via-transparent to-[#0A120D]/30" />
      </div>

      {/* Content */}
      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-12 min-h-[100svh] flex flex-col justify-center pt-32 pb-24">
        <div className="max-w-2xl">
          <h1 className="font-display font-normal text-[2.5rem] sm:text-[3.5rem] lg:text-[5rem] leading-[1.0] tracking-[-0.01em] text-balance animate-fade-up delay-200">
            <span className="text-gradient-gold">House of</span>
            <br />
            <span className="text-[#F0EDE8]">Nihira</span>
          </h1>

          <p className="mt-6 font-serif text-xl sm:text-2xl lg:text-[1.65rem] font-light text-[#B8960C]/80 italic animate-fade-up delay-300">
            {tagline || "Timeless Elegance. Crafted for Generations."}
          </p>

          <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-[#F0EDE8]/60 font-light animate-fade-up delay-400">
            {intro ||
              "Discover handcrafted jewellery that celebrates love, heritage, beauty, and life's most precious moments."}
          </p>

          <div className="mt-12 flex flex-col sm:flex-row sm:items-center gap-4 animate-fade-up delay-500">
            <Link
              to="/shop"
              className="inline-flex items-center justify-center gap-3 bg-primary text-primary-foreground px-10 py-4 text-[11px] uppercase tracking-[0.3em] hover:bg-[#2D6A4F] transition-colors duration-500 font-medium"
            >
              {ctaPrimary || "Explore Collections"}
            </Link>
            <Link
              to="/shop"
              search={{ c: "bridal" }}
              className="inline-flex items-center justify-center gap-3 text-[11px] uppercase tracking-[0.3em] text-[#B8960C] border border-[#B8960C]/50 px-10 py-4 hover:bg-[#B8960C] hover:text-white transition-all duration-500"
            >
              {ctaSecondary || "Bridal Collection"}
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
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
        <span className="text-[9px] uppercase tracking-[0.4em] text-[#F0EDE8]/35">Scroll</span>
        <div className="h-8 w-px bg-gradient-to-b from-[#B8960C]/50 to-transparent" />
      </div>
    </section>
  );
}
