import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import heroRing from "@/assets/hero-ring-still.jpg";
import workshop from "@/assets/atelier-workshop.jpg";
import hands from "@/assets/atelier-hands.jpg";
import emeraldRing from "@/assets/p-ring-emerald.jpg";
import sapphireRing from "@/assets/p-ring-sapphire.jpg";
import necklace from "@/assets/p-necklace-1.jpg";
import earrings from "@/assets/p-earrings-1.jpg";
import bracelet from "@/assets/p-bracelet-1.jpg";
import pearlEarrings from "@/assets/p-earrings-pearl.jpg";
import feature from "@/assets/collection-feature.jpg";

export const Route = createFileRoute("/lookbook")({
  component: LookbookPage,
  head: () => ({
    meta: [
      { title: "Lookbook — House of Nihira" },
      {
        name: "description",
        content: "Editorial lookbook — fine jewelry worn and styled. Browse the collection.",
      },
    ],
  }),
});

const LOOKS = [
  {
    id: "celestia-diamond-ring",
    title: "Celestia Diamond Ring",
    caption: "The solitaire that says everything without a word.",
    image: heroRing,
    span: "lg:col-span-2 lg:row-span-2",
  },
  {
    id: "vellore-emerald-halo",
    title: "Vellore Emerald Halo",
    caption: "Colombia, set in Secunderabad.",
    image: emeraldRing,
    span: "",
  },
  {
    id: "noir-sapphire-signet",
    title: "Noir Sapphire Signet",
    caption: "Quiet authority.",
    image: sapphireRing,
    span: "",
  },
  {
    id: "solstice-diamond-necklace",
    title: "Solstice Rivière",
    caption: "Light, multiplied.",
    image: necklace,
    span: "",
  },
  {
    id: "etoile-diamond-studs",
    title: "Étoile Diamond Studs",
    caption: "The studs you reach for every morning.",
    image: earrings,
    span: "",
  },
  {
    id: "perla-pearl-drops",
    title: "Perla South Sea Drops",
    caption: "Baroque, luminous, unmistakable.",
    image: pearlEarrings,
    span: "",
  },
  {
    id: "noir-royale-bracelet",
    title: "Noir Royale Tennis",
    caption: "Fifty brilliants, one wrist.",
    image: bracelet,
    span: "",
  },
];

const EDITORIALS = [
  {
    image: workshop,
    title: "The Atelier",
    caption: "Where every piece begins — a quiet room of brass, velvet, and natural light.",
    tag: "Behind the scenes",
  },
  {
    image: hands,
    title: "The Craft",
    caption: "84 hours from sketch to finished ring. Every claw cut by the same pair of hands.",
    tag: "Craftsmanship",
  },
  {
    image: feature,
    title: "The Collection",
    caption: "Each season, a new edit of pieces. Each piece, a considered choice.",
    tag: "New arrivals",
  },
];

function LookbookPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      {/* Header */}
      <section className="pt-36 lg:pt-44 pb-14 border-b border-border">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="eyebrow">The Edit</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-7xl text-balance max-w-3xl">
            Lookbook.
          </h1>
          <p className="mt-7 text-base text-muted-foreground max-w-lg leading-relaxed">
            Fine jewelry, styled. Click any piece to shop the collection.
          </p>
        </div>
      </section>

      {/* Product grid — editorial layout */}
      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 auto-rows-[320px]">
            {LOOKS.map((look) => (
              <Link
                key={look.id}
                to="/shop/$productId"
                params={{ productId: look.id }}
                className={`group relative overflow-hidden bg-secondary/40 ${look.span}`}
              >
                <img
                  src={look.image}
                  alt={look.title}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500 text-ivory">
                  <p className="font-display text-xl">{look.title}</p>
                  <p className="mt-1 text-[11px] text-ivory/80">{look.caption}</p>
                  <p className="mt-3 text-[10px] uppercase tracking-[0.28em]">Shop →</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial strip */}
      <section className="py-14 lg:py-20 bg-secondary/40">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="eyebrow mb-10">Stories</p>
          <div className="grid md:grid-cols-3 gap-8">
            {EDITORIALS.map((e) => (
              <div key={e.title} className="group">
                <div className="relative overflow-hidden aspect-[4/5]">
                  <img
                    src={e.image}
                    alt={e.title}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-105"
                  />
                  <span className="absolute top-4 left-4 bg-background/90 backdrop-blur-sm px-3 py-1.5 text-[9px] uppercase tracking-[0.28em]">
                    {e.tag}
                  </span>
                </div>
                <div className="mt-5">
                  <h3 className="font-display text-2xl">{e.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{e.caption}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-3xl px-6 lg:px-10 text-center">
          <p className="eyebrow">Ready to wear</p>
          <h2 className="mt-5 font-display text-4xl lg:text-5xl text-balance">
            Every piece in this lookbook is available now.
          </h2>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              to="/shop"
              className="bg-foreground text-background px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors duration-500"
            >
              Shop the Collection
            </Link>
            <Link
              to="/atelier"
              className="border border-border px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:border-foreground transition-colors"
            >
              Custom Design
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
