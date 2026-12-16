import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { pageHead } from "@/components/site/JsonLd";
import { POSTS } from "@/data/content/journal";

const CONTENT: Record<string, string> = {
  "how-to-choose-an-engagement-ring": `
The moment you start shopping for an engagement ring, you're confronted with a language you've never had to speak before. The four Cs, cut, colour, clarity, carat, are the industry's shorthand for diamond quality. But understanding what those terms actually mean, and which to prioritise, is a different matter.

**Cut is the most important C.**

A well-cut diamond reflects light back through its face in a way that makes it appear larger, brighter, and more alive than a poorly-cut stone of the same carat weight. When choosing, prioritise GIA-graded "Excellent" or "Very Good" cuts above all else.

**Colour: aim for the middle.**

The GIA grades diamond colour from D (colourless) to Z (light yellow). For white gold or platinum settings, we recommend G or H, colourless enough to appear bright, but significantly more affordable than D-F stones. In yellow gold settings, an I or J stone looks perfectly white, the warm metal compensates.

**Clarity: eye-clean is all that matters.**

An SI1 or VS2 diamond looks exactly the same as a flawless one to the naked eye, and costs a fraction of the price. Unless you plan to examine your ring under a loupe every morning, clarity is where you can save significantly.

**Carat: it's a weight, not a size.**

A 1.00 ct round brilliant and a 0.95 ct round brilliant look identical in a setting. Buying just under round carat weights (0.90 ct, 0.95 ct, 1.90 ct) is one of the most effective ways to get more ring for less money.

**Setting matters as much as the stone.**

The setting defines the character of the piece. A knife-edge solitaire reads as modern and architectural. A pavé halo makes the centre stone appear larger. A bezel setting is the most protective. Come in and try several, the right one is obvious the moment it's on your hand.

**The best advice we can give:** don't shop alone. Bring someone who knows the person you're buying for. And don't be afraid to ask questions, every question is one we've answered a hundred times.
  `,
  "the-history-of-emeralds": `
Emeralds are the oldest luxury. Four thousand years before diamonds became the stone of engagement, emeralds adorned the necks and fingers of pharaohs, Mughal emperors, and Spanish queens.

**The mines of Cleopatra.**

The earliest known emerald mines, in Wadi Sikait, Egypt, were worked as early as 1500 BCE. Cleopatra was famously obsessed with them, presenting them as gifts to foreign dignitaries and wearing them herself in elaborate settings. The mines bore her name for centuries.

**The Colombian revolution.**

In the 16th century, Spanish conquistadors discovered the emerald deposits of Colombia, and nothing was ever the same. Muzo, Chivor, and Coscuez produced stones of a colour and clarity that dwarfed anything found before. A "Colombian emerald" became synonymous with the finest quality, a designation that holds today.

**What makes a fine emerald fine?**

Colour, above everything. The ideal emerald is a vivid, slightly bluish green, not too yellow, not too dark. Clarity is assessed differently than with diamonds: inclusions in emeralds (called "jardins," French for gardens) are accepted as part of the stone's character, provided they don't affect transparency.

**Care.**

Emeralds are treated with cedar oil or resin to fill surface-reaching fractures, this is industry-standard and affects value only if the treatment is excessive. Keep emeralds away from ultrasonic cleaners and harsh chemicals, and clean them gently with a damp cloth.

Every Vellore Emerald Halo Ring in our collection uses a Muzo-origin stone, selected personally by our jeweler on sourcing visits to Colombia.
  `,
  "caring-for-gold-jewelry": `
Gold is remarkably durable, but even 18k gold, which is 75% pure, can be scratched, dulled, and damaged by things most people don't think twice about.

**The enemies of gold:**

Chlorine is the most destructive. Pool water, hot tubs, and even some household cleaning products contain chlorine compounds that pit and weaken gold over time. Remove your jewelry before swimming, always.

Perfume, hairspray, and sunscreen all leave residue that dulls the surface and can, over time, react with the metal. Put your jewelry on last, after everything else.

**Cleaning at home:**

Mix a small drop of mild dish soap in warm (not hot) water. Soak the piece for five to ten minutes, then gently brush with a soft toothbrush, a baby toothbrush is ideal. Rinse under warm running water and dry with a lint-free cloth.

Do this monthly and your gold will maintain its workshop finish.

**Storage:**

Store each piece separately, gold scratches gold. A soft pouch or a lined box with individual compartments is ideal. Keep jewelry away from direct sunlight and humidity; a bathroom cabinet, despite being convenient, is one of the worst places to store fine jewelry.

**Professional care:**

Bring your pieces to us once a year for a professional clean and inspection. We check prongs, clasps, and settings, professionally clean the piece, and re-rhodium plate white gold as needed, all at no charge for pieces purchased from us.
  `,
  "inside-the-atelier": `
Most people who buy a ring from us never see where it was made. The atelier sits behind our showroom, a small, focused room of brass, velvet, and carefully calibrated light.

**The first conversation.**

A custom commission begins with a conversation, not a quote. We ask about the occasion, the person, the style they gravitate toward, what they already wear. We look at references together, not to copy them, but to understand the vocabulary.

**The sketch.**

Our jeweler works in pencil first. A ring sketch is not art; it's a technical drawing that specifies dimensions, angles, setting type, and stone placement. The sketch goes back and forth until it's right. Clients often change their minds two or three times, and that's exactly as it should be.

**Stone selection.**

Once the design is agreed, we source the stone. For diamond pieces, we search our supplier network for a stone that matches the specifications, cut grade, colour, clarity, and proportions. The client sees three or four options and chooses.

**The setting.**

This is where 84 hours becomes real. Each prong is cut and shaped by hand. The stone is pressed into position with tools that haven't fundamentally changed in a century. The setting is checked under magnification repeatedly, a prong that sits one degree off looks fine to the eye but catches on fabric and loosens over years.

**The finish.**

Polishing is the last step and one of the most skilled. The surface must be perfectly even, any variation catches light incorrectly. The piece goes under the loupe one final time before it leaves the atelier.

Then it's wrapped, boxed, and ready.
  `,
  "diamonds-vs-lab-grown": `
The conversation about lab-grown diamonds has changed dramatically in the last five years. What was once a niche alternative is now a mainstream choice, and for good reason.

**What lab-grown diamonds actually are.**

A lab-grown diamond is not cubic zirconia, and it's not moissanite. It is chemically, physically, and optically identical to a mined diamond, carbon atoms arranged in the same cubic crystal structure. The GIA grades lab-grown diamonds using the same 4C system it uses for mined stones.

**The difference in value.**

Lab-grown diamonds currently trade at a significant discount to natural diamonds, roughly 50–70% less for comparable quality. A 1.50 ct F-VS1 round brilliant might retail at $15,000 natural, and $5,000 lab-grown.

The question is whether that discount is permanent. Most analysts believe it is not, as production capacity grows, lab-grown prices will continue to fall. Natural diamonds, being a finite resource, are expected to hold or appreciate in value over time.

**The environmental question.**

It's complicated. Growing a diamond in a laboratory requires enormous amounts of energy. Some facilities use renewable energy; many do not. The environmental footprint of a lab-grown diamond varies significantly depending on where and how it was produced.

Natural diamonds, for their part, carry concerns about mining practices, though the Kimberley Process has significantly reduced the trade in conflict stones, and responsible sourcing is now verifiable.

**Our honest recommendation.**

If you want the largest, best-quality stone for your budget, lab-grown is worth considering seriously. If you're buying something you intend to pass down, an engagement ring, an heirloom, the permanence and rarity of a natural stone has meaning that goes beyond chemistry.

Both are beautiful. The right choice depends on what you're buying it for.
  `,
};

export const Route = createFileRoute("/journal_/$slug")({
  loader: ({ params }) => {
    const post = POSTS.find((p) => p.slug === params.slug);
    if (!post) throw notFound();
    return { post };
  },
  notFoundComponent: () => (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-6 text-center">
      <h1 className="font-display text-4xl">Article not found</h1>
      <Link to="/journal" className="mt-6 link-underline text-[11px] uppercase tracking-[0.28em]">
        Back to Journal
      </Link>
    </div>
  ),
  head: ({ loaderData }) =>
    loaderData
      ? pageHead({
          title: `${loaderData.post.title}, House of Nihira Journal`,
          description: loaderData.post.excerpt,
          path: `/journal/${loaderData.post.slug}`,
          image: loaderData.post.image,
          type: "article",
        })
      : {},
  component: PostPage,
});

function PostPage() {
  const { post } = Route.useLoaderData();
  const content = CONTENT[post.slug] ?? post.excerpt;
  const others = POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);

  const paragraphs = content
    .trim()
    .split("\n\n")
    .map((p, i) => {
      if (p.startsWith("**") && p.endsWith("**")) {
        return (
          <h3 key={i} className="font-display text-2xl mt-8 mb-3">
            {p.replace(/\*\*/g, "")}
          </h3>
        );
      }
      const formatted = p.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
      return (
        <p
          key={i}
          className="text-base text-muted-foreground leading-relaxed"
          dangerouslySetInnerHTML={{ __html: formatted }}
        />
      );
    });

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      {/* Hero */}
      <section className="relative h-[55vh] min-h-[400px] overflow-hidden">
        <img
          src={post.image}
          alt={post.title}
          className="absolute inset-0 h-full w-full object-cover"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <div className="relative z-10 mx-auto max-w-3xl px-6 lg:px-10 h-full flex flex-col justify-end pb-12 text-ivory">
          <p className="eyebrow text-ivory/80">{post.category}</p>
          <h1 className="mt-4 font-display text-4xl sm:text-5xl lg:text-6xl text-balance leading-tight">
            {post.title}
          </h1>
          <div className="mt-4 flex gap-4 text-[11px] uppercase tracking-[0.2em] text-ivory/70">
            <span>{post.date}</span>
            <span>·</span>
            <span>{post.read}</span>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          <Link
            to="/journal"
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-muted-foreground hover:text-foreground transition-colors mb-10"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Journal
          </Link>
          <div className="prose-like space-y-5">{paragraphs}</div>
        </div>
      </section>

      {/* More articles */}
      {others.length > 0 && (
        <section className="py-14 border-t border-border">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <p className="eyebrow mb-10">More from the Journal</p>
            <div className="grid sm:grid-cols-3 gap-8">
              {others.map((p) => (
                <Link key={p.slug} to="/journal/$slug" params={{ slug: p.slug }} className="group">
                  <div className="relative overflow-hidden aspect-[4/3] bg-secondary/40 mb-4">
                    <img
                      src={p.image}
                      alt={p.title}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-105"
                    />
                  </div>
                  <p className="eyebrow">{p.category}</p>
                  <h3 className="mt-2 font-display text-xl group-hover:text-primary transition-colors">
                    {p.title}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </main>
  );
}
