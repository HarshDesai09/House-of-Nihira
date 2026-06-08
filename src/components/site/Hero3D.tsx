import { useEffect, useState } from "react";
import { HeroRotate } from "./hero/HeroRotate";
import { HeroDepth } from "./hero/HeroDepth";
import { HeroScroll } from "./hero/HeroScroll";
import { HeroParallax } from "./hero/HeroParallax";

/**
 * Hero dispatcher. Renders one of the interactive hero variants so they can be
 * compared via the `?hero=` query param:
 *   ?hero=rotate   — drag-to-rotate turntable (default)
 *   ?hero=depth    — multi-layer parallax depth
 *   ?hero=scroll   — scroll-cinematic zoom + copy cross-fade
 *   ?hero=parallax — cursor-tilt on the product photo
 * Once a favourite is chosen we hardcode it and drop the rest.
 */

type Variant = "rotate" | "depth" | "scroll" | "parallax";
const DEFAULT: Variant = "rotate";

function readVariant(): Variant {
  if (typeof window === "undefined") return DEFAULT;
  const v = new URLSearchParams(window.location.search).get("hero");
  return v === "depth" || v === "scroll" || v === "parallax" || v === "rotate" ? v : DEFAULT;
}

export function Hero3D() {
  // Render the default on the server, then honour ?hero= after mount.
  const [variant, setVariant] = useState<Variant>(DEFAULT);
  useEffect(() => setVariant(readVariant()), []);

  switch (variant) {
    case "depth":
      return <HeroDepth />;
    case "scroll":
      return <HeroScroll />;
    case "parallax":
      return <HeroParallax />;
    default:
      return <HeroRotate />;
  }
}
