import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Product-card image with next/previous photo navigation. Crossfades between
 * the product's gallery images; arrows reveal on hover (desktop) and stay
 * tappable on touch. Drop inside a `relative` card container. The nav controls
 * stop propagation so they never trigger the card's link.
 *
 * `imgClassName` carries the card's own hover treatment (e.g. a slow zoom).
 */
export function CardGallery({
  images,
  alt,
  imgClassName = "",
}: {
  images: string[];
  alt: string;
  imgClassName?: string;
}) {
  const [i, setI] = useState(0);
  const n = images.length;

  const step = (e: React.MouseEvent, dir: number) => {
    e.preventDefault();
    e.stopPropagation();
    setI((p) => (p + dir + n) % n);
  };

  return (
    <>
      {images.map((src, idx) => (
        <img
          key={idx}
          src={src}
          alt={idx === 0 ? alt : ""}
          loading="lazy"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            idx === i ? "opacity-100" : "opacity-0"
          } ${imgClassName}`}
        />
      ))}

      {n > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous photo"
            onClick={(e) => step(e, -1)}
            className="absolute left-2 top-1/2 z-20 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-ink/45 text-ivory backdrop-blur-sm transition-opacity duration-300 hover:bg-ink/70 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:pointer-events-none lg:group-hover:pointer-events-auto"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Next photo"
            onClick={(e) => step(e, 1)}
            className="absolute right-2 top-1/2 z-20 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-ink/45 text-ivory backdrop-blur-sm transition-opacity duration-300 hover:bg-ink/70 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:pointer-events-none lg:group-hover:pointer-events-auto"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <div className="pointer-events-none absolute bottom-2.5 left-1/2 z-20 flex -translate-x-1/2 gap-1.5">
            {images.map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === i ? "w-4 bg-ivory" : "w-1.5 bg-ivory/50"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </>
  );
}
