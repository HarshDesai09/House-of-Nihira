import { Link } from "@tanstack/react-router";
import feature from "@/assets/collection-feature.jpg";

export function BridalBanner() {
  return (
    <section className="relative h-[70vh] min-h-[520px] overflow-hidden">
      <img
        src={feature}
        alt="The Bridal Edit — House of Nihira"
        className="absolute inset-0 h-full w-full object-cover animate-ken-burns"
        loading="lazy"
      />
      {/* Emerald-tinted dark overlay */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to right, rgba(10,18,13,0.92) 0%, rgba(10,18,13,0.65) 55%, rgba(10,18,13,0.15) 100%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl h-full px-6 lg:px-10 flex flex-col justify-center">
        <div className="max-w-xl">
          <p className="font-sans text-[10px] uppercase tracking-[0.42em] text-[#B8960C] mb-6 animate-fade-up delay-100">
            Exclusively for Brides
          </p>
          <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl text-[#F0EDE8] leading-[0.95] text-balance animate-fade-up delay-200">
            The Bridal
            <br />
            <em className="text-gradient-gold not-italic font-normal">Edit</em>
          </h2>
          <p className="mt-6 text-[#F0EDE8]/65 leading-relaxed max-w-sm animate-fade-up delay-300">
            Jewellery designed for unforgettable wedding moments. From the sacred mangalsutra to the
            grandest kundan set — your most precious day deserves the finest pieces.
          </p>
          <div className="mt-10 flex flex-wrap gap-4 animate-fade-up delay-400">
            <Link
              to="/shop"
              search={{ c: "bridal" }}
              className="bg-primary text-primary-foreground px-10 py-4 text-[11px] uppercase tracking-[0.3em] hover:bg-[#2D6A4F] transition-colors duration-500"
            >
              Shop Bridal Collection
            </Link>
            <Link
              to="/shop"
              search={{ c: "mangalsutra" }}
              className="border border-[#B8960C]/50 text-[#B8960C] px-10 py-4 text-[11px] uppercase tracking-[0.3em] hover:bg-[#B8960C] hover:text-white transition-all duration-500"
            >
              Mangalsutra
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
