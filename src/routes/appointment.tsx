import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, CalendarHeart, Video, Store } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { submitAppointmentFn } from "@/rpc";

export const Route = createFileRoute("/appointment")({
  component: AppointmentPage,
  head: () => ({
    meta: [
      { title: "Book a Consultation, House of Nihira" },
      {
        name: "description",
        content:
          "Book a private virtual or in-store appointment with a House of Nihira jewellery consultant.",
      },
    ],
    links: [{ rel: "canonical", href: "https://houseofnihira.com/appointment" }],
  }),
});

function AppointmentPage() {
  const [type, setType] = useState<"virtual" | "in-store">("virtual");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [date, setDate] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setErr("");
    try {
      const res = await submitAppointmentFn({
        data: {
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          type,
          preferredDate: date.trim(),
          message: message.trim() || undefined,
        },
      });
      if (res.ok) setDone(true);
      else setErr(res.error ?? "Something went wrong");
    } catch {
      setErr("Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />
      <section className="pt-36 lg:pt-44 pb-14 border-b border-border">
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          <p className="eyebrow">Private Consultation</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-7xl text-balance">
            Book an appointment.
          </h1>
          <p className="mt-7 text-base text-muted-foreground leading-relaxed max-w-lg">
            Spend an unhurried hour with one of our consultants, explore the collection, discuss a
            bespoke commission, or find the perfect piece for a milestone. Virtually or at our
            Secunderabad atelier.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-5xl px-6 lg:px-10 grid lg:grid-cols-2 gap-12 lg:gap-20">
          <div>
            <p className="eyebrow mb-8">What to expect</p>
            <div className="space-y-6">
              {[
                {
                  Icon: Video,
                  title: "Virtual consultation",
                  body: "A private video call to view pieces up close and ask anything, from anywhere in the world.",
                },
                {
                  Icon: Store,
                  title: "In-store experience",
                  body: "Visit our atelier for a one-to-one viewing with refreshments, in complete privacy.",
                },
                {
                  Icon: CalendarHeart,
                  title: "Bespoke & bridal",
                  body: "Planning something special? Our designers will guide you through a custom commission.",
                },
              ].map((b) => (
                <div key={b.title} className="border-t border-border pt-5 flex gap-4">
                  <b.Icon className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-display text-xl">{b.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{b.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {done ? (
            <div className="flex flex-col items-center justify-center text-center gap-5 py-16">
              <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center">
                <Check className="h-6 w-6 text-primary" />
              </div>
              <p className="eyebrow">Request Received</p>
              <h2 className="font-display text-3xl">We'll confirm within 24 hours.</h2>
              <p className="text-muted-foreground text-sm max-w-sm">
                Our team will reach out to lock in your{" "}
                {type === "virtual" ? "video call" : "atelier visit"}.
              </p>
              <button
                onClick={() => {
                  setDone(false);
                  setName("");
                  setPhone("");
                  setEmail("");
                  setDate("");
                  setMessage("");
                }}
                className="link-underline text-[11px] uppercase tracking-[0.24em] text-muted-foreground mt-2"
              >
                Book another
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-6">
              <p className="eyebrow">Request a time</p>
              <div className="flex gap-3">
                {(["virtual", "in-store"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    className={`flex-1 py-3 text-[11px] uppercase tracking-[0.24em] border-2 transition-colors ${type === t ? "bg-foreground text-background border-foreground" : "border-border hover:border-muted-foreground"}`}
                  >
                    {t === "virtual" ? "Virtual" : "In-store"}
                  </button>
                ))}
              </div>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone"
                  className="bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email (optional)"
                  className="bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.22em] text-muted-foreground mb-2">
                  Preferred date & time
                </label>
                <input
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  placeholder="e.g. Sat 14 Jun, afternoon"
                  className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground"
                />
              </div>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="What are you looking for? (optional)"
                className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground resize-none"
              />
              {err && <p className="text-sm text-destructive">{err}</p>}
              <button
                type="submit"
                disabled={sending}
                className="w-full bg-foreground text-background py-4 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors duration-500 disabled:opacity-40"
              >
                {sending ? "Sending…" : "Request appointment"}
              </button>
              <p className="text-[11px] text-muted-foreground text-center">
                Prefer to talk now?{" "}
                <Link to="/visit" className="link-underline">
                  Find our store details
                </Link>
                .
              </p>
            </form>
          )}
        </div>
      </section>
      <Footer />
    </main>
  );
}
