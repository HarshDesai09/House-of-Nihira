import { useState, useRef, useEffect, useCallback } from "react";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { Camera, Upload, Move, Maximize2, X, Sparkles, RotateCcw } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { PRODUCTS, formatPrice, sellingPrice, type Category } from "@/data/products";
import { productPath } from "@/data/products";
import { PriceText } from "@/components/site/PriceTag";

export const Route = createFileRoute("/try-on")({
  // Feature deactivated, redirect any direct visits to the homepage.
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
  component: TryOnPage,
  head: () => ({
    meta: [
      { title: "Virtual Try-On, House of Nihira" },
      {
        name: "description",
        content:
          "Try on jewellery virtually using your camera. See how our pieces look on you before you buy.",
      },
    ],
  }),
});

// Pieces best suited to try-on
const TRYABLE: Category[] = ["necklaces", "earrings", "pendants", "mangalsutra"];

import { useProductOverrides } from "@/data/overrides";

function TryOnPage() {
  useProductOverrides();
  const [mode, setMode] = useState<"camera" | "upload">("camera");
  const [bgImage, setBgImage] = useState<string | null>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState(false);
  const [selected, setSelected] = useState(PRODUCTS.find((p) => p.category === "necklaces")!);
  const [pos, setPos] = useState({ x: 50, y: 55 });
  const [scale, setScale] = useState(40);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const products = PRODUCTS.filter((p) => TRYABLE.includes(p.category));

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOn(false);
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraOn(true);
    } catch {
      setCameraError(true);
    }
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  useEffect(() => {
    if (mode === "camera") startCamera();
    else stopCamera();
  }, [mode, startCamera, stopCamera]);

  const onUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setBgImage(url);
    }
  };

  // Drag handling for the jewellery overlay
  const handlePointerMove = useCallback((clientX: number, clientY: number) => {
    if (!dragging.current || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    setPos({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  }, []);

  useEffect(() => {
    const move = (e: MouseEvent) => handlePointerMove(e.clientX, e.clientY);
    const touch = (e: TouchEvent) => {
      if (e.touches[0]) handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
    };
    const up = () => {
      dragging.current = false;
    };
    window.addEventListener("mousemove", move);
    window.addEventListener("touchmove", touch);
    window.addEventListener("mouseup", up);
    window.addEventListener("touchend", up);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("touchmove", touch);
      window.removeEventListener("mouseup", up);
      window.removeEventListener("touchend", up);
    };
  }, [handlePointerMove]);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="pt-36 lg:pt-44 pb-10 border-b border-border">
        <div className="mx-auto max-w-2xl px-6 lg:px-10 text-center">
          <Camera className="h-10 w-10 mx-auto text-primary mb-6" />
          <p className="eyebrow-gold">See It On You</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl text-balance">
            Virtual <em className="text-gold not-italic">Try-On</em>
          </h1>
          <p className="mt-6 text-base text-muted-foreground leading-relaxed">
            Use your camera or upload a photo, then drag and resize any piece to see how it looks on
            you.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-6xl px-6 lg:px-10 grid lg:grid-cols-12 gap-8">
          {/* Stage */}
          <div className="lg:col-span-7">
            {/* Mode toggle */}
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setMode("camera")}
                className={`flex items-center gap-2 px-5 py-2.5 text-[11px] uppercase tracking-[0.22em] border transition-colors ${mode === "camera" ? "bg-foreground text-background border-foreground" : "border-border hover:border-foreground"}`}
              >
                <Camera className="h-3.5 w-3.5" /> Camera
              </button>
              <button
                onClick={() => setMode("upload")}
                className={`flex items-center gap-2 px-5 py-2.5 text-[11px] uppercase tracking-[0.22em] border transition-colors ${mode === "upload" ? "bg-foreground text-background border-foreground" : "border-border hover:border-foreground"}`}
              >
                <Upload className="h-3.5 w-3.5" /> Upload Photo
              </button>
            </div>

            <div
              ref={stageRef}
              className="relative aspect-[3/4] bg-ink overflow-hidden select-none"
            >
              {/* Background: camera or photo */}
              {mode === "camera" ? (
                <>
                  <video
                    ref={videoRef}
                    muted
                    playsInline
                    className="absolute inset-0 h-full w-full object-cover"
                    style={{ transform: "scaleX(-1)" }}
                  />
                  {!cameraOn && !cameraError && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <button
                        onClick={startCamera}
                        className="flex flex-col items-center gap-3 text-ivory/70 hover:text-ivory transition-colors"
                      >
                        <Camera className="h-10 w-10" />
                        <span className="text-[11px] uppercase tracking-[0.24em]">
                          Enable Camera
                        </span>
                      </button>
                    </div>
                  )}
                  {cameraError && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-ivory/70 p-6 text-center">
                      <X className="h-8 w-8" />
                      <p className="text-sm">
                        Camera access denied. Try uploading a photo instead.
                      </p>
                      <button
                        onClick={() => setMode("upload")}
                        className="mt-2 text-[11px] uppercase tracking-[0.24em] text-gold link-underline"
                      >
                        Upload Photo →
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <>
                  {bgImage ? (
                    <img
                      src={bgImage}
                      alt="Your photo"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : (
                    <label className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-ivory/70 hover:text-ivory transition-colors cursor-pointer">
                      <Upload className="h-10 w-10" />
                      <span className="text-[11px] uppercase tracking-[0.24em]">
                        Upload Your Photo
                      </span>
                      <input type="file" accept="image/*" onChange={onUpload} className="hidden" />
                    </label>
                  )}
                </>
              )}

              {/* Jewellery overlay */}
              {(cameraOn || bgImage) && (
                <div
                  onMouseDown={() => {
                    dragging.current = true;
                  }}
                  onTouchStart={() => {
                    dragging.current = true;
                  }}
                  className="absolute cursor-move touch-none"
                  style={{
                    left: `${pos.x}%`,
                    top: `${pos.y}%`,
                    width: `${scale}%`,
                    transform: "translate(-50%, -50%)",
                  }}
                >
                  <img
                    src={selected.gallery[0]}
                    alt={selected.name}
                    className="w-full h-auto pointer-events-none mix-blend-multiply"
                    draggable={false}
                  />
                  <div className="absolute -top-2 -right-2 bg-primary text-primary-foreground rounded-full p-1">
                    <Move className="h-3 w-3" />
                  </div>
                </div>
              )}
            </div>

            {/* Controls */}
            {(cameraOn || bgImage) && (
              <div className="mt-4 space-y-3">
                <div className="flex items-center gap-3">
                  <Maximize2 className="h-4 w-4 text-muted-foreground shrink-0" />
                  <input
                    type="range"
                    min={15}
                    max={80}
                    value={scale}
                    onChange={(e) => setScale(Number(e.target.value))}
                    className="flex-1 accent-primary"
                  />
                  <button
                    onClick={() => {
                      setPos({ x: 50, y: 55 });
                      setScale(40);
                    }}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                    aria-label="Reset position"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-[11px] text-muted-foreground flex items-center gap-2">
                  <Move className="h-3 w-3" /> Drag the piece to position · slide to resize
                </p>
              </div>
            )}
          </div>

          {/* Product picker */}
          <div className="lg:col-span-5">
            <div className="flex items-center justify-between mb-5">
              <p className="eyebrow-gold">Choose a Piece</p>
              <Link
                to="/collection/$productId"
                params={{ productId: productPath(selected.id) }}
                className="text-[11px] uppercase tracking-[0.2em] text-primary link-underline"
              >
                View →
              </Link>
            </div>

            {/* Selected info */}
            <div className="border border-border p-5 mb-6">
              <p className="font-display text-xl">{selected.name}</p>
              <p className="text-xs text-muted-foreground mt-1">{selected.meta}</p>
              <p className="text-sm text-primary mt-2 tabular-nums">
                <PriceText amount={sellingPrice(selected)} />
              </p>
            </div>

            <div className="grid grid-cols-4 gap-2 max-h-[420px] overflow-y-auto no-scrollbar">
              {products.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelected(p)}
                  className={`aspect-square overflow-hidden border-2 transition-colors ${selected.id === p.id ? "border-primary" : "border-transparent hover:border-border"}`}
                >
                  <img src={p.gallery[0]} alt={p.name} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Note */}
      <section className="py-12 bg-secondary border-t border-border">
        <div className="mx-auto max-w-3xl px-6 lg:px-10 text-center">
          <Sparkles className="h-6 w-6 mx-auto text-primary mb-3" />
          <p className="text-sm text-muted-foreground leading-relaxed">
            Virtual try-on gives you a feel for scale and style. For the true experience, book a
            free home trial or visit our Secunderabad atelier to see the piece in person.
          </p>
          <Link
            to="/consultation"
            className="mt-5 inline-block link-underline text-[11px] uppercase tracking-[0.28em] text-primary"
          >
            Book a Home Trial →
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
