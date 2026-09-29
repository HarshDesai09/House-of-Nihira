import { Link } from "@tanstack/react-router";

const DEFAULT_POSTER = "/img/hero-necklace-still.jpg";
// Portrait still framed on the necklace — shown to phones before the video
// paints (and if autoplay is blocked) so the landscape crop doesn't cut it.
const DEFAULT_POSTER_PORTRAIT = "/img/hero-necklace-portrait-still-2.jpg";
const DEFAULT_VIDEO = "/hero-necklace.mp4";
// Portrait (9:16) loop served to phones so the landscape crop doesn't cut the
// subject. Only used with the default video. Versioned filename busts caches.
const DEFAULT_VIDEO_PORTRAIT = "/hero-necklace-portrait-2.mp4";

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

      {/* Legibility gradient — keeps the copy readable without washing the piece
          out. Stronger on phones, where the copy sits over the bright necklace;
          lighter on larger screens where there's more empty space beside it. */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent sm:from-black/70 sm:via-black/25" />

      {/* Restrained overlay: one line of story + two clear paths. Bottom-left,
          generous negative space so the jewellery stays the hero. */}
      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-7xl items-end px-6 pb-20 lg:px-10 lg:pb-28">
        <div className="max-w-xl [text-shadow:0_2px_16px_rgba(0,0,0,0.85)] sm:[text-shadow:none]">
          <p className="text-[11px] uppercase tracking-[0.3em] text-ivory/80">House of Nihira</p>
          <h2 className="mt-4 font-display text-4xl leading-[1.05] text-balance sm:text-5xl lg:text-6xl">
            Jewellery, made to be inherited
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-ivory/85 sm:text-lg">
            Exceptional diamonds. Timeless gold. Crafted for life's most meaningful moments.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/collection"
              className="bg-ivory px-8 py-4 text-[11px] uppercase tracking-[0.26em] text-ink transition-colors duration-500 hover:bg-gold"
            >
              Explore Collection
            </Link>
            <Link
              to="/consultation"
              className="border border-ivory/40 px-8 py-4 text-[11px] uppercase tracking-[0.26em] text-ivory transition-colors duration-500 hover:border-ivory"
            >
              Book a Private Consultation
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
