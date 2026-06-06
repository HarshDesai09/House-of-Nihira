import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Phone, Clock, Navigation, Star } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/stores")({
  component: StoresPage,
  head: () => ({
    meta: [
      { title: "Our Stores — House of Nihira" },
      {
        name: "description",
        content:
          "Visit a House of Nihira boutique in Mumbai, Delhi, Bangalore or Hyderabad. Find your nearest store.",
      },
    ],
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
    city: "Mumbai",
    name: "Zaveri Bazaar Flagship",
    address: "Shop No. 12, Zaveri Bazaar, Bhuleshwar, Mumbai 400002",
    phone: "+91 98765 43210",
    phoneHref: "tel:+919876543210",
    hours: "Mon–Sat: 10am–8pm · Sun: 11am–6pm",
    flagship: true,
    mapQuery: "Zaveri Bazaar Mumbai",
  },
  {
    city: "Delhi",
    name: "Connaught Place Boutique",
    address: "M-42, Inner Circle, Connaught Place, New Delhi 110001",
    phone: "+91 98765 43211",
    phoneHref: "tel:+919876543211",
    hours: "Mon–Sat: 11am–8pm · Sun: 12pm–7pm",
    mapQuery: "Connaught Place New Delhi",
  },
  {
    city: "Bangalore",
    name: "UB City Luxury Mall",
    address: "Level 2, UB City, Vittal Mallya Road, Bangalore 560001",
    phone: "+91 98765 43212",
    phoneHref: "tel:+919876543212",
    hours: "Mon–Sun: 11am–9pm",
    mapQuery: "UB City Bangalore",
  },
  {
    city: "Hyderabad",
    name: "Banjara Hills Showroom",
    address: "Road No. 12, Banjara Hills, Hyderabad 500034",
    phone: "+91 98765 43213",
    phoneHref: "tel:+919876543213",
    hours: "Mon–Sat: 10:30am–8:30pm · Sun: 11am–7pm",
    mapQuery: "Banjara Hills Hyderabad",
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
          <p className="eyebrow-gold">Four Cities, One House</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl text-balance">Visit a Boutique</h1>
          <p className="mt-6 text-base text-muted-foreground max-w-lg mx-auto leading-relaxed">
            Experience House of Nihira in person. Our consultants are ready to welcome you in
            Mumbai, Delhi, Bangalore, and Hyderabad.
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
