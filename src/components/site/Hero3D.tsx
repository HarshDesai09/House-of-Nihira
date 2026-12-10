import { useEffect, useState } from "react";
import { HeroRotate } from "./hero/HeroRotate";
import { HeroDepth } from "./hero/HeroDepth";
import { HeroScroll } from "./hero/HeroScroll";
import { HeroParallax } from "./hero/HeroParallax";
import { HeroSpin } from "./hero/HeroSpin";
import { HeroStory } from "./hero/HeroStory";

/**
 * Hero dispatcher. Renders one of the interactive hero variants so they can be
 * compared via the `?hero=` query param:
 *   ?hero=scroll   — scroll-cinematic zoom + copy cross-fade (default)
 *   ?hero=spin     — scroll-driven 360 spin through the turntable
 *   ?hero=story    — three-act scroll narrative (ring → diamond → collections)
 *   ?hero=rotate   — drag-to-rotate turntable
 *   ?hero=depth    — multi-layer parallax depth
 *   ?hero=parallax — cursor-tilt on the product photo
 * Once a favourite is chosen we hardcode it and drop the rest.
 */

type Variant = "scroll" | "spin" | "story" | "rotate" | "depth" | "parallax";
const VARIANTS: Variant[] = ["scroll", "spin", "story", "rotate", "depth", "parallax"];
const DEFAULT: Variant = "scroll";

function readVariant(): Variant {
  if (typeof window === "undefined") return DEFAULT;
  const v = new URLSearchParams(window.location.search).get("hero") as Variant | null;
  return v && VARIANTS.includes(v) ? v : DEFAULT;
}

export function Hero3D() {
  // Render the default on the server, then honour ?hero= after mount.
  const [variant, setVariant] = useState<Variant>(DEFAULT);
  useEffect(() => setVariant(readVariant()), []);

  switch (variant) {
    case "spin":
      return <HeroSpin />;
    case "story":
      return <HeroStory />;
    case "rotate":
      return <HeroRotate />;
    case "depth":
      return <HeroDepth />;
    case "parallax":
      return <HeroParallax />;
    default:
      return <HeroScroll />;
  }
}
