import { useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";

const DEFAULT_POSTER = "/img/hero-necklace-still.jpg";
// Portrait still framed on the necklace — shown to phones before the video
// paints (and if autoplay is blocked) so the landscape crop doesn't cut it.
const DEFAULT_POSTER_PORTRAIT = "/img/hero-necklace-portrait-still-4.jpg";
const DEFAULT_VIDEO = "/hero-necklace.mp4";
// Portrait (9:16) hero loop for phones. v4: native Full-HD (1080×1920), genuinely sharp.
const DEFAULT_VIDEO_PORTRAIT = "/hero-necklace-portrait-4.mp4";
// Landscape (16:9) loop for desktop — a wide crop of the same footage so it fills wide
// screens with real footage instead of a zoomed/cropped portrait.
const DEFAULT_VIDEO_LANDSCAPE = "/hero-necklace-landscape.mp4";
const DEFAULT_POSTER_LANDSCAPE = "/img/hero-necklace-landscape-still.jpg";

const INK = "#0A0A0A";

export function Hero({ poster, videoSrc }: { poster?: string; videoSrc?: string } = {}) {
  const heroPoster = poster?.trim() ? poster : DEFAULT_POSTER;
  const usingDefaultVideo = !videoSrc?.trim();
  const heroVideo = usingDefaultVideo ? DEFAULT_VIDEO : videoSrc!;

  // Keep the hero video always playing & looping. Browsers pause background video
  // on tab-switch, low-power mode, or blocked autoplay — resume it whenever that
  // happens (and on the first user interaction, which unblocks autoplay).
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const play = () => {
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") play();
    };
    play();
    v.addEventListener("pause", play);
    v.addEventListener("stalled", play);
    v.addEventListener("loadeddata", play);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pointerdown", play, { passive: true });
    // Belt-and-suspenders: periodically resume if it's ever paused while visible.
    const guard = window.setInterval(() => {
      if (v.paused && document.visibilityState === "visible") play();
    }, 1500);
    return () => {
      clearInterval(guard);
      v.removeEventListener("pause", play);
      v.removeEventListener("stalled", play);
      v.removeEventListener("loadeddata", play);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pointerdown", play);
    };
  }, []);

  return (
    <section
      className="relative min-h-[100svh] w-full overflow-hidden text-ivory"
      style={{ backgroundColor: INK }}
    >
      <div className="absolute inset-0 overflow-hidden">
        {usingDefaultVideo && (
          <>
            {/* Poster stills behind the video (correct crop before it paints). */}
            <img
              src={DEFAULT_POSTER_PORTRAIT}
              alt=""
              aria-hidden
              className="absolute inset-0 h-full w-full object-cover [object-position:50%_35%] sm:hidden"
            />
            <img
              src={DEFAULT_POSTER_LANDSCAPE}
              alt=""
              aria-hidden
              className="absolute inset-0 hidden h-full w-full object-cover object-center sm:block"
            />
          </>
        )}
        {/* Phones get the vertical loop (cover); wider screens get the landscape crop. */}
        <video
          ref={videoRef}
          className="relative h-full w-full object-cover [object-position:50%_35%] sm:[object-position:50%_50%]"
          poster={usingDefaultVideo ? undefined : heroPoster}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-label="House of Nihira, Luxury Indian Jewellery"
        >
          {usingDefaultVideo ? (
            <>
              <source src={DEFAULT_VIDEO_PORTRAIT} media="(max-width: 640px)" type="video/mp4" />
              <source src={DEFAULT_VIDEO_LANDSCAPE} type="video/mp4" />
            </>
          ) : (
            <source src={heroVideo} type="video/mp4" />
          )}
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
