import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Video, Home, Check, Clock, MessageCircle, Sparkles } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { STORE } from "@/data/brand";

export const Route = createFileRoute("/consultation")({
  component: ConsultationPage,
  head: () => ({
    meta: [
      { title: "Book a Consultation, House of Nihira" },
      {
        name: "description",
        content:
          "Book a personal video consultation or try jewellery at home before you buy. Expert guidance from House of Nihira.",
      },
    ],
  }),
});

type Mode = "video" | "home";
const SLOTS = ["10:00 AM", "11:30 AM", "1:00 PM", "2:30 PM", "4:00 PM", "5:30 PM", "7:00 PM"];

function ConsultationPage() {
  const [mode, setMode] = useState<Mode>("video");
  const [slot, setSlot] = useState<string | null>(null);
  const [date, setDate] = useState("");
  const [done, setDone] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDone(true);
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="pt-36 lg:pt-44 pb-14 border-b border-border">
        <div className="mx-auto max-w-3xl px-6 lg:px-10 text-center">
          <p className="eyebrow-gold">Personal Service</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl text-balance">
            Shop with an <em className="text-gold not-italic">expert</em>
          </h1>
          <p className="mt-7 text-base text-muted-foreground leading-relaxed">
            Can't visit our Secunderabad atelier? Browse our finest pieces over a private video call, or
            have a curated selection delivered to your home to try before you buy.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          {done ? (
            <div className="text-center border border-primary/30 bg-secondary/40 p-10">
              <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
                <Check className="h-6 w-6 text-primary" />
              </div>
              <p className="eyebrow-gold">Booking Confirmed</p>
              <h2 className="mt-4 font-display text-3xl">
                {mode === "video"
                  ? "Your video consultation is booked"
                  : "Your home trial is booked"}
              </h2>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed max-w-sm mx-auto">
                {date && slot
                  ? `${new Date(date).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })} at ${slot}. `
                  : ""}
                Our jewellery consultant will{" "}
                {mode === "video"
                  ? "send you a video call link"
                  : "confirm your home trial address"}{" "}
                on WhatsApp shortly.
              </p>
              <a
                href={`https://wa.me/${STORE.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center gap-2 bg-[#0A120D] text-gold px-7 py-3.5 text-[11px] uppercase tracking-[0.24em] hover:bg-[#152018] transition-colors"
              >
                <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
              </a>
            </div>
          ) : (
            <>
              {/* Mode toggle */}
              <div className="grid sm:grid-cols-2 gap-4 mb-10">
                <button
                  onClick={() => setMode("video")}
                  className={`p-6 border-2 text-left transition-colors ${mode === "video" ? "border-primary bg-secondary/40" : "border-border hover:border-muted-foreground"}`}
                >
                  <Video
                    className={`h-6 w-6 mb-3 ${mode === "video" ? "text-primary" : "text-muted-foreground"}`}
                  />
                  <h3 className="font-display text-xl">Video Consultation</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Live one-on-one over video call. See pieces in detail, ask anything.
                  </p>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-primary mt-3">
                    Free · 30 mins
                  </p>
                </button>
                <button
                  onClick={() => setMode("home")}
                  className={`p-6 border-2 text-left transition-colors ${mode === "home" ? "border-primary bg-secondary/40" : "border-border hover:border-muted-foreground"}`}
                >
                  <Home
                    className={`h-6 w-6 mb-3 ${mode === "home" ? "text-primary" : "text-muted-foreground"}`}
                  />
                  <h3 className="font-display text-xl">Try at Home</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    We bring a curated selection to your door. Try, then decide.
                  </p>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-primary mt-3">
                    Hyderabad–Secunderabad · Free
                  </p>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-4">
                  <input
                    required
                    placeholder="Full name"
                    className="bg-card border border-border px-4 py-3 text-sm outline-none focus:border-primary"
                  />
                  <input
                    required
                    type="tel"
                    placeholder="Phone / WhatsApp number"
                    className="bg-card border border-border px-4 py-3 text-sm outline-none focus:border-primary"
                  />
                </div>
                <input
                  type="email"
                  placeholder="Email (optional)"
                  className="w-full bg-card border border-border px-4 py-3 text-sm outline-none focus:border-primary"
                />

                {mode === "home" && (
                  <textarea
                    required
                    placeholder="Delivery address for home trial"
                    rows={2}
                    className="w-full bg-card border border-border px-4 py-3 text-sm outline-none focus:border-primary resize-none"
                  />
                )}

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.22em] text-muted-foreground mb-2">
                    Preferred date
                  </label>
                  <input
                    required
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-card border border-border px-4 py-3 text-sm outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.22em] text-muted-foreground mb-3 flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5" /> Preferred time
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {SLOTS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSlot(s)}
                        className={`px-4 py-2.5 text-sm border transition-colors ${slot === s ? "bg-foreground text-background border-foreground" : "border-border hover:border-foreground"}`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  placeholder="What are you looking for? (e.g. bridal set, budget ₹2L, engagement ring)"
                  rows={3}
                  className="w-full bg-card border border-border px-4 py-3 text-sm outline-none focus:border-primary resize-none"
                />

                <button
                  type="submit"
                  disabled={!slot || !date}
                  className="w-full bg-primary text-primary-foreground py-4 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Confirm Booking
                </button>
              </form>
            </>
          )}
        </div>
      </section>

      {/* Reassurance */}
      <section className="py-16 bg-secondary border-t border-border">
        <div className="mx-auto max-w-5xl px-6 lg:px-10 grid md:grid-cols-3 gap-8 text-center">
          {[
            {
              icon: Sparkles,
              title: "No Obligation",
              body: "Browse, ask, try, zero pressure to buy.",
            },
            {
              icon: Video,
              title: "Expert Guidance",
              body: "Our consultants average 15+ years in fine jewellery.",
            },
            {
              icon: Home,
              title: "Fully Insured",
              body: "Every home trial piece is insured end to end.",
            },
          ].map((c) => (
            <div key={c.title}>
              <c.icon className="h-6 w-6 mx-auto text-primary mb-3" />
              <h3 className="font-display text-lg">{c.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{c.body}</p>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </main>
  );
}
