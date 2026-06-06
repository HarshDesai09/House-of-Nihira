import { useState, useEffect } from "react";
import { X, Gift, Copy, Check } from "lucide-react";
import { captureLeadFn } from "@/rpc";

const SPIN_KEY = "hon_spin_v1";

const SEGMENTS = [
  { label: "₹2,000 OFF", code: "NIHIRA2000", color: "#1B4332" },
  { label: "5% OFF", code: "NIHIRA5", color: "#B8960C" },
  { label: "Free Gift Wrap", code: "WRAPFREE", color: "#1B4332" },
  { label: "₹5,000 OFF", code: "NIHIRA5000", color: "#B8960C" },
  { label: "10% OFF", code: "NIHIRA10", color: "#1B4332" },
  { label: "Free Shipping", code: "SHIPFREE", color: "#B8960C" },
];

export function SpinToWin() {
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<"intro" | "spinning" | "won">("intro");
  const [rotation, setRotation] = useState(0);
  const [won, setWon] = useState<(typeof SEGMENTS)[number] | null>(null);
  const [email, setEmail] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const seen = localStorage.getItem(SPIN_KEY);
    if (!seen) {
      const timer = setTimeout(() => setOpen(true), 8000);
      return () => clearTimeout(timer);
    }
  }, []);

  const dismiss = () => {
    localStorage.setItem(SPIN_KEY, "1");
    setOpen(false);
  };

  const spin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setPhase("spinning");
    const winIndex = Math.floor(Math.random() * SEGMENTS.length);
    const segAngle = 360 / SEGMENTS.length;
    // 5 full spins + land so the winning segment is at the top pointer
    const target = 360 * 5 + (360 - winIndex * segAngle - segAngle / 2);
    setRotation(target);
    setTimeout(() => {
      const prize = SEGMENTS[winIndex];
      setWon(prize);
      setPhase("won");
      localStorage.setItem(SPIN_KEY, "1");
      // Persist the lead + reward to the backend (fire and forget)
      captureLeadFn({
        data: { email: email.trim(), source: "spin", rewardCode: prize.code },
      }).catch(() => {});
    }, 4200);
  };

  const copyCode = async () => {
    if (!won) return;
    await navigator.clipboard.writeText(won.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={dismiss}
    >
      <div
        className="relative bg-background border border-gold/30 max-w-md w-full p-8 lg:p-10 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={dismiss}
          aria-label="Close"
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {phase !== "won" ? (
          <>
            <Gift className="h-9 w-9 mx-auto text-primary mb-4" />
            <p className="eyebrow-gold">Exclusive Offer</p>
            <h2 className="mt-3 font-display text-3xl lg:text-4xl text-balance">Spin & Win</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Try your luck — every spin wins a reward on your first order.
            </p>

            {/* Wheel */}
            <div className="relative mx-auto my-8 w-60 h-60">
              <div className="absolute left-1/2 -top-2 -translate-x-1/2 z-10 w-0 h-0 border-l-8 border-r-8 border-t-[14px] border-l-transparent border-r-transparent border-t-primary" />
              <div
                className="w-full h-full rounded-full border-4 border-gold/40 overflow-hidden transition-transform duration-[4000ms] ease-out"
                style={{
                  transform: `rotate(${rotation}deg)`,
                  background: `conic-gradient(${SEGMENTS.map((s, i) => `${s.color} ${(i / SEGMENTS.length) * 360}deg ${((i + 1) / SEGMENTS.length) * 360}deg`).join(", ")})`,
                }}
              >
                {SEGMENTS.map((s, i) => {
                  const angle = (i / SEGMENTS.length) * 360 + 360 / SEGMENTS.length / 2;
                  return (
                    <div
                      key={s.code}
                      className="absolute left-1/2 top-1/2 origin-left"
                      style={{ transform: `rotate(${angle}deg)` }}
                    >
                      <span className="absolute left-8 -translate-y-1/2 text-[9px] font-medium uppercase tracking-wide text-white whitespace-nowrap">
                        {s.label}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-background border-2 border-gold/40 flex items-center justify-center">
                <Gift className="h-4 w-4 text-primary" />
              </div>
            </div>

            {phase === "intro" ? (
              <form onSubmit={spin} className="space-y-3">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email to spin"
                  className="w-full bg-card border border-border px-4 py-3 text-sm outline-none focus:border-primary text-center"
                />
                <button
                  type="submit"
                  className="w-full bg-primary text-primary-foreground py-3.5 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 transition-opacity"
                >
                  Spin the Wheel
                </button>
                <button
                  type="button"
                  onClick={dismiss}
                  className="text-[11px] text-muted-foreground hover:text-foreground transition-colors"
                >
                  No thanks
                </button>
              </form>
            ) : (
              <p className="text-sm text-primary animate-pulse">Spinning…</p>
            )}
          </>
        ) : (
          <>
            <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Gift className="h-7 w-7 text-primary" />
            </div>
            <p className="eyebrow-gold">Congratulations!</p>
            <h2 className="mt-3 font-display text-3xl">You won {won?.label}</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Use this code at checkout on your first order.
            </p>
            <div className="mt-6 bg-secondary p-5 flex items-center justify-center gap-4">
              <code className="font-display text-2xl tracking-[0.1em] text-primary">
                {won?.code}
              </code>
              <button
                onClick={copyCode}
                className="text-muted-foreground hover:text-primary transition-colors"
                aria-label="Copy code"
              >
                {copied ? <Check className="h-5 w-5 text-primary" /> : <Copy className="h-5 w-5" />}
              </button>
            </div>
            <button
              onClick={dismiss}
              className="mt-6 w-full bg-primary text-primary-foreground py-3.5 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 transition-opacity"
            >
              Start Shopping
            </button>
          </>
        )}
      </div>
    </div>
  );
}
