import { useEffect, useRef } from "react";
import ringSprite from "@/assets/ring-rotate.webp";
import { HeroBackdrop, HeroCopy, HeroHint, HeroScrim, HeroScrollCue } from "./HeroCopy";

/**
 * Drag-to-rotate hero. A 7×7 sprite sheet of the rendered ring turntable arc
 * (49 real frames). Drag horizontally to spin; idles into a slow ping-pong
 * auto-rotation. Photoreal — the frames are the actual render.
 */

const COLS = 7;
const ROWS = 7;
const LAST = COLS * ROWS - 1; // 48

export function HeroRotate() {
  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const ring = ringRef.current;
    if (!stage || !ring) return;

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let frame = 6; // current frame (float)
    let dir = 1;
    let dragging = false;
    let startX = 0;
    let startFrame = 0;
    let raf = 0;

    const paint = () => {
      const f = Math.max(0, Math.min(LAST, Math.round(frame)));
      const col = f % COLS;
      const row = Math.floor(f / COLS);
      ring.style.backgroundPosition = `${(col / (COLS - 1)) * 100}% ${(row / (ROWS - 1)) * 100}%`;
    };

    const tick = () => {
      if (!dragging && !reduced) {
        frame += dir * 0.18; // gentle auto-rotation
        if (frame >= LAST) {
          frame = LAST;
          dir = -1;
        } else if (frame <= 0) {
          frame = 0;
          dir = 1;
        }
        paint();
      }
      raf = requestAnimationFrame(tick);
    };

    const onDown = (e: PointerEvent) => {
      dragging = true;
      startX = e.clientX;
      startFrame = frame;
      stage.setPointerCapture(e.pointerId);
      stage.style.cursor = "grabbing";
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      frame = Math.max(0, Math.min(LAST, startFrame + dx * 0.14));
      paint();
    };
    const onUp = (e: PointerEvent) => {
      dragging = false;
      dir = frame > startFrame ? 1 : -1;
      try {
        stage.releasePointerCapture(e.pointerId);
      } catch {
        /* no-op */
      }
      stage.style.cursor = "grab";
    };

    paint();
    raf = requestAnimationFrame(tick);
    stage.addEventListener("pointerdown", onDown);
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerup", onUp);
    stage.addEventListener("pointercancel", onUp);
    return () => {
      cancelAnimationFrame(raf);
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerup", onUp);
      stage.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <section
      className="relative min-h-[100svh] w-full overflow-hidden text-ivory"
      style={{ backgroundColor: "#0A120D" }}
    >
      <HeroBackdrop />

      {/* Rotation stage */}
      <div
        ref={stageRef}
        className="absolute inset-0 flex items-center justify-center lg:left-[34%]"
        style={{ cursor: "grab", touchAction: "pan-y" }}
      >
        <div
          ref={ringRef}
          className="aspect-[420/236] w-[115%] max-w-none sm:w-[90%] lg:w-[78%]"
          style={{
            backgroundImage: `url(${ringSprite})`,
            backgroundSize: `${COLS * 100}% ${ROWS * 100}%`,
            backgroundRepeat: "no-repeat",
          }}
        />
      </div>

      <HeroHint label="Drag to rotate" />
      <HeroScrim />
      <HeroCopy />
      <HeroScrollCue />
    </section>
  );
}
