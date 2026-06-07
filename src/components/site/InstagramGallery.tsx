import heroRing from "@/assets/hero-ring-still.jpg";
import emeraldRing from "@/assets/p-ring-emerald.jpg";
import sapphireRing from "@/assets/p-ring-sapphire.jpg";
import necklace from "@/assets/p-necklace-1.jpg";
import earrings from "@/assets/p-earrings-1.jpg";
import bracelet from "@/assets/p-bracelet-1.jpg";
import pearlEarrings from "@/assets/p-earrings-pearl.jpg";
import hands from "@/assets/atelier-hands.jpg";
import feature from "@/assets/collection-feature.jpg";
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
    <section className="py-20 lg:py-28 bg-background border-t border-border">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row items-center justify-between mb-10 gap-4">
          <div>
            <p className="eyebrow-gold">Follow Our World</p>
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
                alt={`House of Nihira — Instagram`}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-110 opacity-75 group-hover:opacity-100"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Instagram className="h-5 w-5 text-white" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
