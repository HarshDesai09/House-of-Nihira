import { useEffect, useRef } from "react";
import heroRing from "@/assets/hero-ring.jpg";
import { HeroBackdrop, HeroCopy, HeroHint, HeroScrim, HeroScrollCue } from "./HeroCopy";

/**
 * Cursor-parallax hero. The real product photo tilts in perspective toward the
 * pointer with an eased motion, a specular sheen tracks the cursor, and a
 * sparkle layer drifts at a deeper parallax. Pure CSS/JS.
 */

const SPARKLES = [
  { top: "22%", left: "62%", size: 5, delay: 0 },
  { top: "34%", left: "78%", size: 3, delay: 0.6 },
  { top: "48%", left: "55%", size: 4, delay: 1.2 },
  { top: "30%", left: "70%", size: 6, delay: 0.3 },
  { top: "58%", left: "82%", size: 3, delay: 1.6 },
  { top: "18%", left: "84%", size: 4, delay: 0.9 },
  { top: "66%", left: "64%", size: 5, delay: 2.0 },
  { top: "40%", left: "88%", size: 3, delay: 1.4 },
];

export function HeroParallax() {
  const stageRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const sparkRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);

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
      const floatY = Math.sin(t * 0.7) * 9;
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      if (imageRef.current) {
        imageRef.current.style.transform = `rotateY(${cx * 7}deg) rotateX(${-cy * 7}deg) scale(1.06) translate3d(${cx * -14}px, ${cy * -14 + floatY}px, 0)`;
      }
      if (sparkRef.current) {
        sparkRef.current.style.transform = `translate3d(${cx * -36}px, ${cy * -36}px, 0)`;
      }
      if (sheenRef.current) {
        sheenRef.current.style.background = `radial-gradient(40% 55% at ${50 + cx * 45}% ${42 + cy * 45}%, rgba(255,244,214,0.28), rgba(255,244,214,0) 70%)`;
      }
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
        <div
          ref={imageRef}
          className="absolute inset-0 will-change-transform"
          style={{ transform: "scale(1.06)", transformStyle: "preserve-3d" }}
        >
          <img
            src={heroRing}
            alt="House of Nihira — solitaire diamond engagement ring"
            className="h-full w-full object-cover"
            fetchPriority="high"
          />
        </div>

        <div ref={sheenRef} className="pointer-events-none absolute inset-0 mix-blend-screen" />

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
