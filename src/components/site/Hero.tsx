import heroPoster from "@/assets/hero-ring-still.jpg";

export function Hero() {
  return (
    <section
      className="relative min-h-[100svh] w-full overflow-hidden text-ivory"
      style={{ backgroundColor: "#0A120D" }}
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
        {/* Subtle vignette for depth */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A120D]/50 via-transparent to-[#0A120D]/20" />
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
        <span className="text-[9px] uppercase tracking-[0.4em] text-[#F0EDE8]/35">Scroll</span>
        <div className="h-8 w-px bg-gradient-to-b from-[#B8960C]/50 to-transparent" />
      </div>
    </section>
  );
}
