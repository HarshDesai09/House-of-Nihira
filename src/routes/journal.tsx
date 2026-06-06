import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import heroRing from "@/assets/hero-ring-still.jpg";
import hands from "@/assets/atelier-hands.jpg";
import emeraldRing from "@/assets/p-ring-emerald.jpg";
import workshop from "@/assets/atelier-workshop.jpg";
import feature from "@/assets/collection-feature.jpg";

export const Route = createFileRoute("/journal")({
  component: JournalPage,
  head: () => ({
    meta: [
      { title: "Journal — Time Machine Kiosk" },
      {
        name: "description",
        content: "Stories, guides, and editorial from the Time Machine Kiosk atelier.",
      },
    ],
  }),
});

export const POSTS = [
  {
    slug: "how-to-choose-an-engagement-ring",
    title: "How to Choose an Engagement Ring",
    category: "Buying Guide",
    date: "May 12, 2026",
    read: "8 min read",
    excerpt:
      "The four Cs are just the beginning. We walk you through everything — from understanding cut quality to choosing a setting that suits her style — with advice from our master jeweler.",
    image: heroRing,
    featured: true,
  },
  {
    slug: "the-history-of-emeralds",
    title: "The History of Emeralds",
    category: "Gemstones",
    date: "April 28, 2026",
    read: "6 min read",
    excerpt:
      "From Cleopatra's mines in Egypt to the Muzo fields of Colombia, emeralds have captivated royalty and collectors for four thousand years. We trace their extraordinary journey.",
    image: emeraldRing,
    featured: false,
  },
  {
    slug: "caring-for-gold-jewelry",
    title: "The Right Way to Care for Gold Jewelry",
    category: "Care",
    date: "April 10, 2026",
    read: "4 min read",
    excerpt:
      "Gold is durable, but not indestructible. A few simple habits — and one or two things to avoid — will keep your pieces looking freshly polished for decades.",
    image: hands,
    featured: false,
  },
  {
    slug: "inside-the-atelier",
    title: "Inside the Atelier: 84 Hours from Sketch to Ring",
    category: "Craftsmanship",
    date: "March 22, 2026",
    read: "5 min read",
    excerpt:
      "We opened our workshop doors for a rare behind-the-scenes look at how a custom ring travels from a first consultation sketch to a finished piece in our Hanover atelier.",
    image: workshop,
    featured: false,
  },
  {
    slug: "diamonds-vs-lab-grown",
    title: "Natural vs Lab-Grown Diamonds: An Honest Guide",
    category: "Buying Guide",
    date: "March 5, 2026",
    read: "7 min read",
    excerpt:
      "Lab-grown diamonds are chemically identical to natural ones. But there are real differences in value, rarity, and meaning. We lay out both sides without bias.",
    image: feature,
    featured: false,
  },
];

function JournalPage() {
  const [featured, ...rest] = POSTS;
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="pt-36 lg:pt-44 pb-14 border-b border-border">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="eyebrow">Stories</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-7xl text-balance max-w-3xl">
            Journal.
          </h1>
          <p className="mt-7 text-base text-muted-foreground max-w-lg leading-relaxed">
            Buying guides, gemstone histories, craft stories, and care advice from our atelier team.
          </p>
        </div>
      </section>

      {/* Featured post */}
      <section className="py-14 lg:py-20 border-b border-border">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <Link
            to="/journal/$slug"
            params={{ slug: featured.slug }}
            className="group grid lg:grid-cols-2 gap-10 lg:gap-16 items-center"
          >
            <div className="relative overflow-hidden aspect-[4/3] bg-secondary/40">
              <img
                src={featured.image}
                alt={featured.title}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] group-hover:scale-105"
              />
              <span className="absolute top-4 left-4 bg-primary text-primary-foreground px-3 py-1 text-[9px] uppercase tracking-[0.26em]">
                Featured
              </span>
            </div>
            <div>
              <p className="eyebrow">{featured.category}</p>
              <h2 className="mt-4 font-display text-4xl lg:text-5xl leading-tight text-balance group-hover:text-primary transition-colors">
                {featured.title}
              </h2>
              <p className="mt-5 text-base text-muted-foreground leading-relaxed">
                {featured.excerpt}
              </p>
              <div className="mt-6 flex items-center gap-4 text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                <span>{featured.date}</span>
                <span>·</span>
                <span>{featured.read}</span>
              </div>
              <p className="mt-6 link-underline text-[11px] uppercase tracking-[0.28em]">
                Read article →
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* Post grid */}
      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {rest.map((post) => (
              <Link
                key={post.slug}
                to="/journal/$slug"
                params={{ slug: post.slug }}
                className="group"
              >
                <div className="relative overflow-hidden aspect-[4/3] bg-secondary/40 mb-5">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-105"
                  />
                </div>
                <p className="eyebrow">{post.category}</p>
                <h3 className="mt-3 font-display text-xl leading-tight group-hover:text-primary transition-colors">
                  {post.title}
                </h3>
                <div className="mt-3 flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  <span>{post.date}</span>
                  <span>·</span>
                  <span>{post.read}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
