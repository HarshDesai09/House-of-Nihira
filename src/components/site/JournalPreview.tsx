import { Link } from "@tanstack/react-router";
import { POSTS } from "@/data/content/journal";

/**
 * Homepage journal teaser — the three latest entries linking into /journal.
 * Uses the same POSTS source as the journal route, so content never drifts.
 */
export function JournalPreview() {
  const posts = POSTS.slice(0, 3);
  return (
    <section className="section-y-lg bg-background border-t border-border">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex items-end justify-between gap-6 mb-12 lg:mb-16">
          <div>
            <p className="eyebrow-gold">The Journal</p>
            <h2 className="mt-4 font-display text-3xl sm:text-4xl lg:text-5xl text-balance">
              Stories &amp; jewellery guides
            </h2>
          </div>
          <Link
            to="/journal"
            className="hidden sm:inline-block link-underline text-[11px] uppercase tracking-[0.28em] text-primary shrink-0"
          >
            All articles
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {posts.map((p) => (
            <Link
              key={p.slug}
              to="/journal/$slug"
              params={{ slug: p.slug }}
              className="group block border border-border hover:border-gold/40 hover:shadow-soft transition-all duration-500 bg-background"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={p.image}
                  alt={p.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="p-6 lg:p-7">
                <p className="text-[10px] uppercase tracking-[0.24em] text-gold-ink">{p.category}</p>
                <h3 className="mt-3 font-display text-xl leading-snug text-balance">{p.title}</h3>
                <p className="mt-2 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                  {p.date} · {p.read}
                </p>
                <p className="mt-4 text-sm text-muted-foreground leading-relaxed line-clamp-3">
                  {p.excerpt}
                </p>
              </div>
            </Link>
          ))}
        </div>

        <Link
          to="/journal"
          className="sm:hidden mt-8 inline-block link-underline text-[11px] uppercase tracking-[0.28em] text-primary"
        >
          All articles
        </Link>
      </div>
    </section>
  );
}
