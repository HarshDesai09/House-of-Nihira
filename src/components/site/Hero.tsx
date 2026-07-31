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
      </div>
    </section>
  );
}
