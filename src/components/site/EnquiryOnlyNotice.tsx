import { Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";

/**
 * Shown on the cart and checkout routes when the store is in "Price on request"
 * mode, where online purchase is replaced by a WhatsApp enquiry. Direct URLs or
 * a leftover local cart can still land here, so we redirect people to browsing.
 */
export function EnquiryOnlyNotice() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />
      <section className="pt-36 lg:pt-44 pb-24 lg:pb-32">
        <div className="mx-auto max-w-xl px-6 lg:px-10 text-center">
          <p className="eyebrow">By enquiry</p>
          <h1 className="mt-4 font-display text-4xl lg:text-5xl leading-tight">
            We work by personal enquiry
          </h1>
          <p className="mt-6 text-muted-foreground leading-relaxed">
            Each piece is quoted individually at the day's gold rate. Browse the collection and
            tap “Enquire” on any piece, our atelier will share pricing and details on WhatsApp.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link
              to="/collection"
              className="bg-foreground text-background px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors"
            >
              Browse the Collection
            </Link>
            <Link
              to="/visit"
              className="border border-border px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:border-foreground transition-colors"
            >
              Visit the Atelier
            </Link>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
