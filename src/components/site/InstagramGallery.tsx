const heroRing = "/img/hero-ring-still.jpg";
const emeraldRing = "/img/p-ring-emerald.jpg";
const sapphireRing = "/img/p-ring-sapphire.jpg";
const necklace = "/img/p-necklace-1.jpg";
const earrings = "/img/p-earrings-1.jpg";
const bracelet = "/img/p-bracelet-1.jpg";
const pearlEarrings = "/img/p-earrings-pearl.jpg";
const hands = "/img/atelier-hands.jpg";
const feature = "/img/collection-feature.jpg";
import { Instagram } from "lucide-react";
import { STORE } from "@/data/brand";

const PHOTOS = [
  heroRing,
  emeraldRing,
  necklace,
  sapphireRing,
  earrings,
  bracelet,
  pearlEarrings,
  hands,
  feature,
];

export function InstagramGallery() {
  return (
    <section className="section-y bg-background border-t border-border">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row items-center justify-between mb-12 lg:mb-14 gap-4">
          <div>
            <p className="eyebrow-gold">#MyNihira</p>
            <h2 className="mt-3 font-display text-3xl lg:text-4xl text-foreground">
              @house.of.nihira
            </h2>
          </div>
          <a
            href={STORE.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-gold/40 text-gold px-6 py-3 text-[11px] uppercase tracking-[0.26em] hover:bg-gold hover:text-black transition-all duration-500"
          >
            <Instagram className="h-4 w-4" />
            Follow on Instagram
          </a>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-9 gap-1.5 lg:gap-2">
          {PHOTOS.map((photo, i) => (
            <a
              key={i}
              href={STORE.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className={`group relative overflow-hidden bg-secondary ${i === 0 || i === 4 ? "col-span-2 row-span-2 aspect-square" : "aspect-square"}`}
            >
              <img
                src={photo}
                alt={`House of Nihira, Instagram`}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-110 opacity-90 group-hover:opacity-100"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                <Instagram className="h-5 w-5 text-white" />
              </div>
              {/* Luxury inner gold border on hover */}
              <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-gold/0 group-hover:ring-gold/50 transition-[box-shadow] duration-500" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
