import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Wrench, Upload, Check, Sparkles, Gem, RefreshCw } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { submitRepairFn } from "@/rpc";

export const Route = createFileRoute("/repair")({
  component: RepairPage,
  head: () => ({
    meta: [
      { title: "Repair & Restoration, House of Nihira" },
      {
        name: "description",
        content:
          "Restore, repair, or redesign your treasured jewellery with House of Nihira's master craftsmen.",
      },
    ],
    links: [{ rel: "canonical", href: "https://houseofnihira.com/repair" }],
  }),
});

const SERVICES = [
  { icon: Wrench, title: "Repair", desc: "Broken clasps, bent prongs, loose stones, re-soldering" },
  {
    icon: Sparkles,
    title: "Polish & Clean",
    desc: "Professional cleaning, polishing & rhodium re-plating",
  },
  { icon: RefreshCw, title: "Resize", desc: "Ring resizing, chain shortening, bangle adjustment" },
  { icon: Gem, title: "Redesign", desc: "Transform old heirlooms into contemporary pieces" },
];

function RepairPage() {
  const [submitted, setSubmitted] = useState(false);
  const [service, setService] = useState("Repair");
  const [fileName, setFileName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const res = await submitRepairFn({
        data: {
          name: String(fd.get("name") || ""),
          phone: String(fd.get("phone") || ""),
          email: String(fd.get("email") || "") || undefined,
          service,
          description: String(fd.get("description") || ""),
          photoName: fileName || undefined,
        },
      });
      if (res.ok) setSubmitted(true);
      else setError(res.error ?? "Something went wrong. Please try again.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="pt-36 lg:pt-44 pb-14 border-b border-border">
        <div className="mx-auto max-w-2xl px-6 lg:px-10 text-center">
          <Wrench className="h-10 w-10 mx-auto text-primary mb-6" />
          <p className="eyebrow-gold">Care & Craftsmanship</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl text-balance">
            Repair & <em className="text-gold not-italic">Restoration</em>
          </h1>
          <p className="mt-7 text-base text-muted-foreground leading-relaxed">
            Bring your treasured pieces back to life. Our master craftsmen restore, repair, and
            redesign jewellery, whether it's ours or a cherished heirloom.
          </p>
        </div>
      </section>

      {/* Services */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-5xl px-6 lg:px-10">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {SERVICES.map((s) => (
              <div key={s.title} className="border border-border p-6 text-center">
                <s.icon className="h-7 w-7 mx-auto text-primary mb-4" />
                <h3 className="font-display text-xl">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Request form */}
      <section className="py-16 lg:py-24 bg-secondary border-y border-border">
        <div className="mx-auto max-w-2xl px-6 lg:px-10">
          {submitted ? (
            <div className="text-center border border-primary/30 bg-background p-10">
              <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
                <Check className="h-6 w-6 text-primary" />
              </div>
              <p className="eyebrow-gold">Request Received</p>
              <h2 className="mt-4 font-display text-3xl">We'll send your quote soon</h2>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed max-w-sm mx-auto">
                Our restoration team will review your request and respond within 24 hours with an
                estimate and timeline. For heirlooms, we may invite you for a free in-person
                assessment.
              </p>
              <button
                onClick={() => {
                  setSubmitted(false);
                  setFileName("");
                }}
                className="mt-7 link-underline text-[11px] uppercase tracking-[0.24em] text-primary"
              >
                Submit another request
              </button>
            </div>
          ) : (
            <>
              <div className="text-center mb-10">
                <p className="eyebrow-gold">Get a Free Quote</p>
                <h2 className="mt-3 font-display text-4xl">Tell us about your piece</h2>
              </div>
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Service type */}
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.22em] text-muted-foreground mb-3">
                    Service needed
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {SERVICES.map((s) => (
                      <button
                        key={s.title}
                        type="button"
                        onClick={() => setService(s.title)}
                        className={`py-3 text-xs uppercase tracking-[0.18em] border transition-colors ${service === s.title ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-foreground bg-background"}`}
                      >
                        {s.title}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <input
                    required
                    name="name"
                    placeholder="Full name"
                    className="bg-background border border-border px-4 py-3 text-sm outline-none focus:border-primary"
                  />
                  <input
                    required
                    name="phone"
                    type="tel"
                    placeholder="Phone / WhatsApp"
                    className="bg-background border border-border px-4 py-3 text-sm outline-none focus:border-primary"
                  />
                </div>
                <input
                  name="email"
                  type="email"
                  placeholder="Email (optional)"
                  className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-primary"
                />

                <textarea
                  required
                  name="description"
                  rows={4}
                  placeholder="Describe your piece and what you'd like done (metal, stones, damage, etc.)"
                  className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-primary resize-none"
                />

                {/* Photo upload */}
                <label className="flex items-center gap-3 border border-dashed border-border px-4 py-4 cursor-pointer hover:border-primary transition-colors bg-background">
                  <Upload className="h-5 w-5 text-primary shrink-0" />
                  <span className="text-sm text-muted-foreground">
                    {fileName || "Upload a photo of your jewellery (recommended)"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")}
                  />
                </label>

                {error && <p className="text-xs text-destructive">{error}</p>}
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full bg-primary text-primary-foreground py-4 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {busy ? "Submitting…" : "Request Free Quote"}
                </button>
                <p className="text-[11px] text-muted-foreground text-center">
                  Free assessment · No obligation · Insured handling of your piece
                </p>
              </form>
            </>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}
