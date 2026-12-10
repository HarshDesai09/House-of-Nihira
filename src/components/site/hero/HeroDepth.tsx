import { useEffect, useRef } from "react";
import ringCutout from "@/assets/ring-cutout.png";
import { HeroBackdrop, HeroCopy, HeroHint, HeroScrim, HeroScrollCue } from "./HeroCopy";

/**
 * Multi-layer depth hero. The ring is keyed out from its background so three
 * layers — glow, ring cutout, sparkles — drift at different parallax rates,
 * producing real depth (not a flat tilt). Pointer-driven, eased.
 */

const SPARKLES = [
  { top: "20%", left: "60%", size: 5, delay: 0 },
  { top: "32%", left: "76%", size: 3, delay: 0.7 },
  { top: "52%", left: "58%", size: 4, delay: 1.3 },
  { top: "28%", left: "70%", size: 6, delay: 0.4 },
  { top: "62%", left: "80%", size: 3, delay: 1.7 },
  { top: "16%", left: "82%", size: 4, delay: 1.0 },
  { top: "70%", left: "66%", size: 5, delay: 2.1 },
];

export function HeroDepth() {
  const stageRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const sparkRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    const start = performance.now();

    const render = (now: number) => {
      const t = (now - start) / 1000;
      const floatY = Math.sin(t * 0.7) * 8;
      cx += (tx - cx) * 0.07;
      cy += (ty - cy) * 0.07;
      if (glowRef.current)
        glowRef.current.style.transform = `translate3d(${cx * 14}px, ${cy * 14}px, 0)`;
      if (ringRef.current)
        ringRef.current.style.transform = `translate3d(${cx * -30}px, ${cy * -26 + floatY}px, 0) rotateY(${cx * 6}deg) rotateX(${-cy * 6}deg)`;
      if (sparkRef.current)
        sparkRef.current.style.transform = `translate3d(${cx * -54}px, ${cy * -54}px, 0)`;
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
    };
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <section
      ref={stageRef}
      className="relative min-h-[100svh] w-full overflow-hidden text-ivory"
      style={{ backgroundColor: "#0A120D", perspective: "1400px" }}
    >
      <HeroBackdrop />

      <div className="absolute inset-0 lg:left-[34%]" style={{ transformStyle: "preserve-3d" }}>
        {/* Back layer — golden glow */}
        <div
          ref={glowRef}
          className="pointer-events-none absolute inset-0 will-change-transform"
          style={{
            background:
              "radial-gradient(45% 45% at 56% 46%, rgba(201,168,42,0.30), rgba(10,18,13,0) 70%)",
          }}
        />

        {/* Mid layer — ring cutout */}
        <div
          ref={ringRef}
          className="absolute inset-0 flex items-center justify-center will-change-transform"
          style={{ transformStyle: "preserve-3d" }}
        >
          <img
            src={ringCutout}
            alt="House of Nihira — solitaire diamond ring"
            className="h-[68%] w-auto object-contain drop-shadow-[0_30px_60px_rgba(0,0,0,0.6)]"
            fetchPriority="high"
          />
        </div>

        {/* Front layer — sparkles */}
        <div ref={sparkRef} className="pointer-events-none absolute inset-0 will-change-transform">
          {SPARKLES.map((s, i) => (
            <span
              key={i}
              className="absolute rounded-full bg-[#FFF6D8] animate-twinkle"
              style={{
                top: s.top,
                left: s.left,
                width: s.size,
                height: s.size,
                animationDelay: `${s.delay}s`,
                boxShadow: "0 0 8px 2px rgba(255,246,216,0.7)",
              }}
            />
          ))}
        </div>
      </div>

      <HeroHint label="Move to explore" />
      <HeroScrim />
      <HeroCopy />
      <HeroScrollCue />
    </section>
  );
}
