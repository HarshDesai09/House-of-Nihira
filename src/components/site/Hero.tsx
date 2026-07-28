import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
const DEFAULT_POSTER = "/img/hero-necklace-still.jpg";
const DEFAULT_VIDEO = "/hero-necklace.mp4";
// Portrait (9:16) loop framed on the necklace — served to phones so the
// landscape crop doesn't cut the subject. Only used with the default video.
const DEFAULT_VIDEO_PORTRAIT = "/hero-necklace-portrait.mp4";

const INK = "#0A0A0A";

export function Hero({ poster, videoSrc }: { poster?: string; videoSrc?: string } = {}) {
  const heroPoster = poster?.trim() ? poster : DEFAULT_POSTER;
  const usingDefaultVideo = !videoSrc?.trim();
  const heroVideo = usingDefaultVideo ? DEFAULT_VIDEO : videoSrc!;
  return (
    <section
      className="relative min-h-[100svh] w-full overflow-hidden text-ivory"
      style={{ backgroundColor: INK }}
    >
      {/* Background video (still image as poster / fallback) */}
      <div className="absolute inset-0">
        <video
          className="h-full w-full object-cover object-center"
          poster={heroPoster}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-label="House of Nihira, Luxury Indian Jewellery"
        >
          {/* Phones get a portrait crop framed on the necklace; larger screens
              get the landscape loop. Browser picks the first matching source. */}
          {usingDefaultVideo && (
            <source
              src={DEFAULT_VIDEO_PORTRAIT}
              media="(max-width: 640px)"
              type="video/mp4"
            />
          )}
          <source src={heroVideo} type="video/mp4" />
        </video>

        {/* Cinematic scrims, weighted left (behind the text) and along the
            bottom (for the scroll cue), leaving the video to breathe on the right. */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A]/90 via-[#0A0A0A]/45 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/70 via-transparent to-[#0A0A0A]/35" />
      </div>

      {/* Editorial overlay, left-anchored within the site content column */}
      <div className="relative z-10 flex min-h-[100svh] items-center">
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
          <div className="max-w-xl">
            {/* Eyebrow with a trailing gold hairline */}
            <div className="flex items-center gap-4 animate-fade-up delay-100">
              <span className="eyebrow text-champagne">Fine Jewellery · Secunderabad</span>
              <span className="h-px w-10 sm:w-16 bg-gradient-to-r from-gold/55 to-transparent" />
            </div>

            {/* Tagline, the heirloom promise, in the display serif */}
            <h1 className="mt-7 font-display font-light text-balance leading-[1.02] tracking-[-0.02em] text-[clamp(2.75rem,7vw,5rem)] animate-fade-up delay-200">
              Made to be <span className="text-gold">inherited</span>.
            </h1>

            <p className="mt-6 max-w-md text-sm sm:text-base leading-relaxed text-ivory/75 animate-fade-up delay-300">
              Handcrafted diamond, gold and bridal jewellery, made in our Secunderabad atelier.
            </p>

            {/* Actions, one solid, one quiet */}
            <div className="mt-9 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6 animate-fade-up delay-400">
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
