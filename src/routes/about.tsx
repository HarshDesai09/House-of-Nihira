import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { CmsPage } from "@/components/site/CmsPage";
import { publicPageFn } from "@/rpc";
import workshop from "@/assets/atelier-workshop.jpg";
import hands from "@/assets/atelier-hands.jpg";
import feature from "@/assets/collection-feature.jpg";

export const Route = createFileRoute("/about")({
  component: AboutPage,
  loader: async () => {
    const r = (await publicPageFn({ data: { slug: "about" } })) as any;
    return { cms: r?.ok ? r.page : null };
  },
  head: ({ loaderData }) => ({
    meta: loaderData?.cms
      ? [
          { title: `${loaderData.cms.seoTitle || loaderData.cms.title} — House of Nihira` },
          { name: "description", content: loaderData.cms.seoDescription || loaderData.cms.title },
        ]
      : [
          { title: "Our Story — House of Nihira" },
          {
            name: "description",
            content: "The story behind House of Nihira — a family-run fine jewellery atelier.",
          },
        ],
  }),
});

const MILESTONES = [
  {
    year: "2008",
    title: "The Beginning",
    body: "Time Machine Kiosk opened its first showcase at Arundel Mills with a single display case and a commitment to conflict-free diamonds.",
  },
  {
    year: "2012",
    title: "Custom Design Studio",
    body: "We launched our bespoke design service — allowing clients to work directly with our jewelers to create one-of-a-kind pieces from a sketch.",
  },
  {
    year: "2017",
    title: "GIA Partnership",
    body: "Every diamond above 0.50 ct now ships with a GIA grading report, cementing our commitment to transparency and trust.",
  },
  {
    year: "2024",
    title: "Expanded Atelier",
    body: "A full renovation of our showroom space — more room for private viewings, custom consultations, and our growing collection.",
  },
];

function AboutPage() {
  const { cms } = Route.useLoaderData() as { cms: any };
  if (cms) return <CmsPage page={cms} />;
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      {/* Hero */}
      <section className="relative h-[70vh] min-h-[520px] overflow-hidden">
        <img
          src={workshop}
          alt="Time Machine Kiosk atelier"
          className="absolute inset-0 h-full w-full object-cover animate-ken-burns"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/75" />
        <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10 h-full flex flex-col justify-end pb-16 lg:pb-24 text-ivory">
          <p className="eyebrow text-ivory/80 animate-fade-up delay-100">
            Hanover, MD · Since 2008
          </p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-8xl text-balance max-w-4xl leading-[0.95] animate-fade-up delay-200">
            Our <em className="text-gold not-italic font-light">Story</em>.
          </h1>
        </div>
      </section>

      {/* Mission */}
      <section className="py-24 lg:py-36">
        <div className="mx-auto max-w-4xl px-6 lg:px-10 text-center">
          <p className="eyebrow">About Time Machine Kiosk</p>
          <p className="mt-8 font-display text-3xl sm:text-4xl lg:text-5xl leading-[1.15] text-balance">
            Fine jewelry is not bought.
            <span className="text-muted-foreground"> It is inherited, gifted, earned.</span>
          </p>
          <p className="mt-10 text-base text-muted-foreground max-w-xl mx-auto leading-relaxed">
            We are a family-run atelier inside Arundel Mills, Hanover, MD. Every piece we sell —
            from a simple gold chain to a fully custom engagement ring — is handled with the same
            patience and craft that has defined us since 2008.
          </p>
          <p className="mt-5 text-base text-muted-foreground max-w-xl mx-auto leading-relaxed">
            We source only conflict-free diamonds, work directly with our gemstone partners, and
            size, set, and wrap every piece by hand. We believe a jeweler should know the stone they
            sell as well as the client who receives it.
          </p>
        </div>
      </section>

      {/* Split image + copy */}
      <section className="bg-secondary/40 py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 grid lg:grid-cols-2 gap-14 lg:gap-20 items-center">
          <div className="relative">
            <div className="absolute -inset-4 bg-gold-soft -z-10 translate-x-4 translate-y-4" />
            <img
              src={hands}
              alt="Master jeweler at work"
              className="w-full aspect-[4/5] object-cover shadow-luxe"
            />
          </div>
          <div>
            <p className="eyebrow">The Craft</p>
            <h2 className="mt-5 font-display text-4xl lg:text-5xl leading-[1.05]">
              Every stone chosen by hand. Every claw cut with care.
            </h2>
            <p className="mt-7 text-base text-muted-foreground leading-relaxed">
              Our master jeweler averages 84 hours between a sketch and a finished piece. We do not
              rush. The work must outlast the occasion — an heirloom, not a trend.
            </p>
            <p className="mt-5 text-base text-muted-foreground leading-relaxed">
              We offer complimentary lifetime cleaning and inspection for every piece purchased from
              us. Because a jewel should be as alive at 50 years as it is on the day you receive it.
            </p>
            <Link
              to="/atelier"
              className="mt-8 inline-block bg-foreground text-background px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors duration-500"
            >
              Custom Design
            </Link>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-24 lg:py-36">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="text-center mb-16 lg:mb-24">
            <p className="eyebrow">Our Journey</p>
            <h2 className="mt-5 font-display text-4xl lg:text-5xl">
              Sixteen years of quiet craft.
            </h2>
          </div>
          <div className="grid md:grid-cols-2 gap-10 lg:gap-14">
            {MILESTONES.map((m) => (
              <div key={m.year} className="border-t border-border pt-8">
                <span className="font-display text-3xl text-primary">{m.year}</span>
                <h3 className="mt-3 font-display text-2xl">{m.title}</h3>
                <p className="mt-4 text-base text-muted-foreground leading-relaxed">{m.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative h-[55vh] min-h-[420px] overflow-hidden text-ivory">
        <img
          src={feature}
          alt="Fine jewelry"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
        <div className="relative z-10 mx-auto max-w-7xl h-full px-6 lg:px-10 flex flex-col justify-center">
          <div className="max-w-2xl">
            <p className="eyebrow text-ivory/80">Visit the Atelier</p>
            <h2 className="mt-5 font-display text-4xl lg:text-5xl text-balance">
              Come in. Touch the stones. Ask everything.
            </h2>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/visit"
                className="bg-ivory text-ink px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:bg-gold transition-colors duration-500"
              >
                Book a Viewing
              </Link>
              <Link
                to="/shop"
                className="border border-ivory text-ivory px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:bg-ivory/10 transition-colors"
              >
                Browse Collection
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
