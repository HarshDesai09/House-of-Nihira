import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Phone, Clock, Navigation, Star } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { pageHead } from "@/components/site/JsonLd";
import { STORE } from "@/data/brand";

export const Route = createFileRoute("/stores")({
  component: StoresPage,
  head: () =>
    pageHead({
      title: "Our Stores, House of Nihira",
      description:
        "Visit the House of Nihira atelier in Secunderabad, Telangana. Find our address, hours and directions.",
      path: "/stores",
    }),
});

interface StoreLoc {
  city: string;
  name: string;
  address: string;
  phone: string;
  phoneHref: string;
  hours: string;
  flagship?: boolean;
  mapQuery: string;
}

const STORES: StoreLoc[] = [
  {
    city: "Secunderabad",
    name: "House of Nihira Atelier",
    address: `${STORE.addressLine1}, ${STORE.addressLine2}`,
    phone: STORE.phone,
    phoneHref: STORE.phoneHref,
    hours: STORE.hoursStore,
    flagship: true,
    mapQuery: STORE.mapQuery,
  },
];

function StoresPage() {
  const [active, setActive] = useState(0);
  const store = STORES[active];

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="pt-36 lg:pt-44 pb-12 border-b border-border">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 text-center">
          <MapPin className="h-10 w-10 mx-auto text-primary mb-6" />
          <p className="eyebrow-gold">Our Atelier</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl text-balance">Visit Our Atelier</h1>
          <p className="mt-6 text-base text-muted-foreground max-w-lg mx-auto leading-relaxed">
            Experience House of Nihira in person. Our consultants are ready to welcome you at our
            Secunderabad atelier.
          </p>
        </div>
      </section>

      {/* City tabs */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 flex gap-1 overflow-x-auto no-scrollbar">
          {STORES.map((s, i) => (
            <button
              key={s.city}
              onClick={() => setActive(i)}
              className={`px-6 py-4 text-[11px] uppercase tracking-[0.22em] whitespace-nowrap border-b-2 transition-colors ${
                active === i
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {s.city}
            </button>
          ))}
        </div>
      </section>

      {/* Store detail + map */}
      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 grid lg:grid-cols-2 gap-10 lg:gap-14 items-start">
          <div>
            {store.flagship && (
              <span className="inline-flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] mb-5">
                <Star className="h-3 w-3 fill-primary" /> Flagship Store
              </span>
            )}
            <p className="eyebrow-gold">{store.city}</p>
            <h2 className="mt-3 font-display text-4xl">{store.name}</h2>

            <ul className="mt-8 space-y-5">
              <li className="flex items-start gap-4">
                <MapPin className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <p className="text-sm text-muted-foreground leading-relaxed">{store.address}</p>
              </li>
              <li className="flex items-start gap-4">
                <Clock className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <p className="text-sm text-muted-foreground">{store.hours}</p>
              </li>
              <li className="flex items-start gap-4">
                <Phone className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <a
                  href={store.phoneHref}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  {store.phone}
                </a>
              </li>
            </ul>

            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(store.mapQuery)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-7 py-3.5 text-[11px] uppercase tracking-[0.26em] hover:opacity-90 transition-opacity"
              >
                <Navigation className="h-3.5 w-3.5" /> Get Directions
              </a>
              <a
                href={store.phoneHref}
                className="inline-flex items-center gap-2 border border-border px-7 py-3.5 text-[11px] uppercase tracking-[0.26em] hover:border-foreground transition-colors"
              >
                <Phone className="h-3.5 w-3.5" /> Call Store
              </a>
            </div>
          </div>

          {/* Map embed */}
          <div className="aspect-[4/3] lg:aspect-square bg-secondary overflow-hidden border border-border">
            <iframe
              key={store.city}
              title={`Map of ${store.name}`}
              src={`https://maps.google.com/maps?q=${encodeURIComponent(store.mapQuery)}&output=embed`}
              className="w-full h-full grayscale-[0.3]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>

      {/* All stores quick grid */}
      <section className="py-12 bg-secondary border-t border-border">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="eyebrow-gold mb-8">All Locations</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STORES.map((s, i) => (
              <button
                key={s.city}
                onClick={() => {
                  setActive(i);
                  window.scrollTo({ top: 300, behavior: "smooth" });
                }}
                className={`text-left border p-5 transition-colors ${active === i ? "border-primary bg-background" : "border-border hover:border-primary/50 bg-background"}`}
              >
                <p className="font-display text-xl">{s.city}</p>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{s.address}</p>
                <p className="text-[11px] text-primary mt-3">{s.phone}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
