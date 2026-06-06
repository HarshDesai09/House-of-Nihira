export function PressSection() {
  const MENTIONS = [
    {
      outlet: "Vogue India",
      quote: "House of Nihira is quietly becoming India's most coveted fine jewellery destination.",
    },
    {
      outlet: "Harper's Bazaar India",
      quote:
        "The bridal sets at House of Nihira rival anything we've seen at international luxury houses.",
    },
    {
      outlet: "The Economic Times",
      quote: "A homegrown luxury jewellery brand setting new benchmarks for Indian craftsmanship.",
    },
    {
      outlet: "Femina",
      quote:
        "For brides who want heirloom pieces with a modern soul — House of Nihira is the answer.",
    },
    { outlet: "GQ India", quote: "Best Jewellery Brand Award 2024 — House of Nihira." },
    {
      outlet: "Wedding Vows",
      quote: "India's #1 Bridal Jewellery Brand — Readers' Choice Award 2024.",
    },
  ];

  return (
    <section className="py-16 lg:py-24 border-t border-border bg-background">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <p className="eyebrow-gold text-center mb-12">As Seen In</p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
          {MENTIONS.map((m) => (
            <div
              key={m.outlet}
              className="bg-secondary border border-border hover:border-gold/30 transition-colors p-6"
            >
              <p className="font-display text-lg text-gold mb-3">{m.outlet}</p>
              <p className="text-sm text-muted-foreground leading-relaxed italic">"{m.quote}"</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
