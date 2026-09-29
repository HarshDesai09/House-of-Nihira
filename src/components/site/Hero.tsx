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
      <div className="absolute inset-0 overflow-hidden">
        {/* The vertical clip fills every screen (cover); on desktop it zooms to
            fill the wide frame, cropping the top/bottom, centred on the piece. */}
        <video
          className="relative h-full w-full object-cover [object-position:50%_35%]"
          poster={usingDefaultVideo ? DEFAULT_POSTER_PORTRAIT : heroPoster}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-label="House of Nihira, Luxury Indian Jewellery"
        >
          <source src={usingDefaultVideo ? DEFAULT_VIDEO_PORTRAIT : heroVideo} type="video/mp4" />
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
