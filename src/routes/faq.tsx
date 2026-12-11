import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { CmsPage } from "@/components/site/CmsPage";
import { JsonLd, faqSchema } from "@/components/site/JsonLd";
import { STORE } from "@/data/brand";
import { publicPageFn } from "@/rpc";

export const Route = createFileRoute("/faq")({
  component: FaqPage,
  loader: async () => {
    const r = await publicPageFn({ data: { slug: "faq" } });
    return { cms: r?.ok ? r.page : null };
  },
  head: ({ loaderData }) => ({
    meta: loaderData?.cms
      ? [
          { title: `${loaderData.cms.seoTitle || loaderData.cms.title}, House of Nihira` },
          { name: "description", content: loaderData.cms.seoDescription || loaderData.cms.title },
        ]
      : [
          { title: "FAQ, House of Nihira" },
          {
            name: "description",
            content:
              "Frequently asked questions about shipping, returns, ring sizing, custom orders, and more.",
          },
        ],
    links: [{ rel: "canonical", href: "https://houseofnihira.com/faq" }],
  }),
});

const FAQS: { q: string; a: string; category: string }[] = [
  {
    category: "Shipping & Delivery",
    q: "How long does delivery take?",
    a: "All orders ship via insured, signature-required courier and arrive within 3–5 business days across India. Expedited options are available upon request, contact us before placing your order.",
  },
  {
    category: "Shipping & Delivery",
    q: "Is my shipment insured?",
    a: "Yes. Every shipment is fully insured for its purchase value, from our door to yours. A tracking number is emailed the moment your order ships.",
  },
  {
    category: "Returns & Exchanges",
    q: "What is your return policy?",
    a: "We accept returns within 14 days of delivery for unworn, unaltered pieces in original packaging. Custom-designed and engraved pieces are final sale. Contact us at hello@houseofnihira.com to initiate a return.",
  },
  {
    category: "Returns & Exchanges",
    q: "Can I exchange a ring for a different size?",
    a: "Yes, one complimentary size exchange within 30 days of purchase, provided the ring is unaltered and unworn. Bring it in to our Secunderabad showroom or ship it back to us.",
  },
  {
    category: "Ring Sizing",
    q: "How do I find my ring size?",
    a: "The most accurate method is to visit us in store for a professional sizing. At home: wrap a thin strip of paper around your finger, mark where it overlaps, and measure the length in mm. Divide by 3.14 to get your diameter, then compare to a US ring size chart.",
  },
  {
    category: "Ring Sizing",
    q: "Can a ring be resized after purchase?",
    a: "Most rings can be resized ±2 sizes. Eternity bands (continuous stone setting) and certain bangle-style pieces cannot be resized. We'll advise before you purchase.",
  },
  {
    category: "Custom Orders",
    q: "How does the custom design process work?",
    a: "Book a private viewing at our Secunderabad atelier. You'll meet with our jeweler, discuss your vision, select stones, and approve a sketch before any work begins. Most custom pieces take 4–6 weeks from approval to completion.",
  },
  {
    category: "Custom Orders",
    q: "Can I bring my own stones or existing jewelry?",
    a: "Absolutely. We frequently reset heirloom stones or redesign existing pieces. Bring what you have for a no-obligation consultation.",
  },
  {
    category: "Diamonds & Gemstones",
    q: "Are your diamonds conflict-free?",
    a: "All diamonds we sell are sourced in compliance with the Kimberley Process and are certified conflict-free. Diamonds above 0.50 ct come with a GIA grading report.",
  },
  {
    category: "Diamonds & Gemstones",
    q: "Do you carry lab-grown diamonds?",
    a: "We carry a curated selection of lab-grown diamonds on request. Lab-grown stones are physically and chemically identical to mined diamonds and carry the same GIA certification. Ask us in store or mention it when booking a consultation.",
  },
  {
    category: "Care & Warranty",
    q: "What does the lifetime warranty cover?",
    a: "Our lifetime warranty covers manufacturing defects, prong issues, clasp failure, setting problems. It does not cover accidental damage, loss, or normal wear. Bring your piece in annually for a complimentary inspection.",
  },
  {
    category: "Care & Warranty",
    q: "How should I clean my jewelry at home?",
    a: "For gold and diamond pieces: soak in warm water with a drop of mild dish soap, gently brush with a soft toothbrush, rinse, and dry with a lint-free cloth. Avoid ultrasonic cleaners for pieces with pearls, emeralds, or opals. Full care instructions are on our Care Guide page.",
  },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-border">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-start justify-between gap-4 py-6 text-left"
      >
        <span className="font-display text-xl">{q}</span>
        <ChevronDown
          className={`h-5 w-5 text-muted-foreground shrink-0 mt-0.5 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <p className="pb-6 text-base text-muted-foreground leading-relaxed max-w-2xl">{a}</p>
      )}
    </div>
  );
}

function FaqPage() {
  const { cms } = Route.useLoaderData();
  const categories = [...new Set(FAQS.map((f) => f.category))];

  if (cms) return <CmsPage page={cms} />;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <JsonLd data={faqSchema(FAQS)} />
      <Header />

      <section className="pt-36 lg:pt-44 pb-14 border-b border-border">
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          <p className="eyebrow">Help</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-7xl text-balance">
            Frequently asked questions.
          </h1>
          <p className="mt-7 text-base text-muted-foreground leading-relaxed">
            Can't find your answer? Call us at{" "}
            <a
              href={STORE.phoneHref}
              className="underline underline-offset-4 hover:text-foreground transition-colors"
            >
              {STORE.phone}
            </a>{" "}
            or{" "}
            <a
              href={`mailto:${STORE.email}`}
              className="underline underline-offset-4 hover:text-foreground transition-colors"
            >
              email us
            </a>
            .
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-3xl px-6 lg:px-10 space-y-16">
          {categories.map((cat) => (
            <div key={cat}>
              <p className="eyebrow mb-8">{cat}</p>
              <div>
                {FAQS.filter((f) => f.category === cat).map((f) => (
                  <FaqItem key={f.q} q={f.q} a={f.a} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 bg-secondary/40">
        <div className="mx-auto max-w-3xl px-6 lg:px-10 text-center">
          <p className="eyebrow">Still need help?</p>
          <h2 className="mt-5 font-display text-3xl lg:text-4xl">
            We're in the store, not a call centre.
          </h2>
          <p className="mt-5 text-muted-foreground">
            Mon–Sat: 10am–8pm · Sun: 11am–6pm · Secunderabad, Telangana
          </p>
          <Link
            to="/visit"
            className="mt-8 inline-block bg-foreground text-background px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors duration-500"
          >
            Book a Visit
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
