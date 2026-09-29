import { ChevronDown } from "lucide-react";

const DEFAULT_POSTER = "/img/hero-necklace-still.jpg";
// Portrait still framed on the necklace — shown to phones before the video
// paints (and if autoplay is blocked) so the landscape crop doesn't cut it.
const DEFAULT_POSTER_PORTRAIT = "/img/hero-necklace-portrait-still-3.jpg";
const DEFAULT_VIDEO = "/hero-necklace.mp4";
// Portrait (9:16) loop served to phones so the landscape crop doesn't cut the
// subject. Only used with the default video. Versioned filename busts caches.
// v3: upscaled to 720×1280 + denoise/sharpen for crisper playback on high-DPI phones.
const DEFAULT_VIDEO_PORTRAIT = "/hero-necklace-portrait-3.mp4";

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
      {/* Background stills sit behind the video so the correct crop shows before
          it paints (and if autoplay is blocked). Phones get the portrait still,
          larger screens the landscape one. Only for the default hero — a custom
          video keeps its own single poster. */}
      <div className="absolute inset-0">
        {usingDefaultVideo && (
          <>
            <img
              src={DEFAULT_POSTER_PORTRAIT}
              alt=""
              aria-hidden
              className="absolute inset-0 h-full w-full object-cover object-center sm:hidden"
            />
            <img
              src={DEFAULT_POSTER}
              alt=""
              aria-hidden
              className="absolute inset-0 hidden h-full w-full object-cover object-center sm:block"
            />
          </>
        )}
        <video
          className="relative h-full w-full object-cover object-center"
          poster={usingDefaultVideo ? undefined : heroPoster}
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
            <source src={DEFAULT_VIDEO_PORTRAIT} media="(max-width: 640px)" type="video/mp4" />
          )}
          <source src={heroVideo} type="video/mp4" />
        </video>
      </div>

      {/* Scroll cue — invites visitors past the full-height video. */}
      <a
        href="#collections"
        aria-label="Scroll to explore"
        className="absolute inset-x-0 bottom-7 z-10 mx-auto flex w-max flex-col items-center gap-2 text-ivory/70 hover:text-ivory transition-colors"
      >
        <span className="text-[9px] uppercase tracking-[0.35em]">Explore</span>
        <ChevronDown className="h-5 w-5 animate-bounce" strokeWidth={1.4} />
      </a>
    </section>
  );
}
