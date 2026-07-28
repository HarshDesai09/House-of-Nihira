import { Star } from "lucide-react";

const QUOTES = [
  {
    quote:
      "My bridal set from House of Nihira was the most talked-about thing at my wedding. Every guest asked where it was from. The craftsmanship is extraordinary.",
    author: "Priya Sharma",
    location: "Delhi",
    rating: 5,
    purchase: "Maharani Bridal Set",
  },
  {
    quote:
      "I've bought jewellery from the finest stores in India and abroad. House of Nihira stands above them all, in quality, service, and that indescribable feeling when you open the box.",
    author: "Anita Mehta",
    location: "India",
    rating: 5,
    purchase: "Diamond Rivière Necklace",
  },
  {
    quote:
      "The mangalsutra they crafted for our ceremony was beyond what I imagined. My husband proposed at the shop itself when he saw how perfect it was.",
    author: "Deepika Nair",
    location: "Bangalore",
    rating: 5,
    purchase: "Classic Diamond Mangalsutra",
  },
];

export function Testimonials() {
  return (
    <section className="bg-secondary section-y-lg border-y border-border">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col items-center text-center mb-16 lg:mb-20">
          <p className="eyebrow-gold">Client Stories</p>
          <h2 className="mt-5 font-display text-4xl sm:text-5xl lg:text-[3.25rem] text-balance max-w-2xl text-foreground">
            Cherished by families <em className="text-gold-ink not-italic">across India</em>.
          </h2>
          <span className="mt-6 block h-px w-16 bg-gold/50" />
        </div>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {QUOTES.map((q) => (
            <figure
              key={q.author}
              className="bg-background border border-border hover:border-gold/40 hover:shadow-soft transition-all duration-500 p-8 lg:p-10 flex flex-col"
            >
              <div className="flex gap-0.5 mb-5">
                {Array.from({ length: q.rating }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-gold text-gold" />
                ))}
              </div>
              <blockquote className="font-serif italic text-xl lg:text-2xl text-foreground/85 leading-snug text-balance flex-1">
                "{q.quote}"
              </blockquote>
              <figcaption className="mt-8 border-t border-border pt-6">
                <p className="font-medium text-sm text-foreground">{q.author}</p>
                <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground mt-0.5">
                  {q.location}
                </p>
                <p className="text-[10px] uppercase tracking-[0.2em] text-gold-ink mt-1">
                  {q.purchase}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
