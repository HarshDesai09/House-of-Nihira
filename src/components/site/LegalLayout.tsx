import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { STORE } from "@/data/brand";

export interface LegalSection {
  heading: string;
  body: string[];
}

export function LegalLayout({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />
      <section className="pt-36 lg:pt-44 pb-14 border-b border-border">
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          <p className="eyebrow-gold">Legal</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl text-balance">{title}</h1>
          <p className="mt-5 text-sm text-muted-foreground">Last updated: {updated}</p>
        </div>
      </section>
      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          <p className="text-base text-muted-foreground leading-relaxed">{intro}</p>
          <div className="mt-12 space-y-10">
            {sections.map((s, i) => (
              <div key={i}>
                <h2 className="font-display text-2xl">{s.heading}</h2>
                {s.body.map((p, j) => (
                  <p key={j} className="mt-3 text-sm text-muted-foreground leading-relaxed">
                    {p}
                  </p>
                ))}
              </div>
            ))}
          </div>
          <p className="mt-14 pt-8 border-t border-border text-sm text-muted-foreground">
            Questions? Email{" "}
            <a
              href={`mailto:${STORE.email}`}
              className="text-primary underline underline-offset-4"
            >
              {STORE.email}
            </a>{" "}
            or call {STORE.phone}.
          </p>
        </div>
      </section>
      <Footer />
    </main>
  );
}
