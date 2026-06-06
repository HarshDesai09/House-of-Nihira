import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { captureLeadFn } from "@/rpc";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  return (
    <section className="bg-primary text-primary-foreground py-24 lg:py-32 relative overflow-hidden">
      {/* Subtle texture */}
      <div className="absolute inset-0 bg-gold-pattern opacity-30" />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(184,150,12,0.12) 0%, transparent 65%)",
        }}
      />

      <div className="relative mx-auto max-w-2xl px-6 lg:px-10 text-center">
        <p className="font-sans text-[10px] tracking-[0.42em] uppercase text-[#B8960C] mb-5">
          The Nihira Circle
        </p>
        <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl text-balance text-primary-foreground">
          Private invitations,{" "}
          <em className="not-italic font-normal text-[#B8960C]">first access</em>.
        </h2>
        <p className="mt-6 text-primary-foreground/60 leading-relaxed max-w-md mx-auto">
          Be the first to see new collections, receive invitations to exclusive in-store previews,
          and enjoy early access to bridal appointments.
        </p>

        {done ? (
          <div className="mt-10">
            <p className="font-display italic text-2xl text-[#B8960C]">Welcome to the House.</p>
            <p className="mt-2 text-sm text-primary-foreground/50">
              You'll receive your first invitation shortly.
            </p>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!email.trim()) return;
              setDone(true);
              captureLeadFn({ data: { email: email.trim(), source: "newsletter" } }).catch(
                () => {},
              );
            }}
            className="mt-10 flex items-center gap-0 border-b border-primary-foreground/25 focus-within:border-[#B8960C] transition-colors max-w-sm mx-auto"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              className="flex-1 bg-transparent py-4 text-base placeholder:text-primary-foreground/35 outline-none text-primary-foreground"
            />
            <button
              type="submit"
              aria-label="Subscribe"
              className="group p-3 -mr-3 hover:text-[#B8960C] transition-colors"
            >
              <ArrowRight className="h-5 w-5 transition-transform duration-500 group-hover:translate-x-1" />
            </button>
          </form>
        )}

        <p className="mt-6 text-xs text-primary-foreground/30">No spam. Unsubscribe at any time.</p>
      </div>
    </section>
  );
}
