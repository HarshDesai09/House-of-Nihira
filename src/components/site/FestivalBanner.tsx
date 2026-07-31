import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { publicSettingsFn } from "@/rpc";

/**
 * Shows a festival/campaign band on the homepage when the store has enabled one
 * in admin Settings (festival_active = "1"). Reads the public settings feed.
 */
export function FestivalBanner() {
  const [f, setF] = useState<Record<string, string> | null>(null);

  useEffect(() => {
    publicSettingsFn()
      .then((s) => {
        if (s?.festival_active === "1" && s?.festival_title) setF(s);
      })
      .catch(() => {});
  }, []);

  if (!f) return null;
  const link = f.festival_cta_link || "/collection";
  const isExternal = /^https?:\/\//.test(link);

  return (
    <section className="bg-ink text-ivory">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 py-10 lg:py-14 text-center">
        <p className="eyebrow-gold inline-flex items-center gap-2 justify-center">
          <Sparkles className="h-3.5 w-3.5" /> Festive Collection
        </p>
        <h2 className="mt-4 font-display text-3xl sm:text-4xl lg:text-5xl text-balance">
          {f.festival_title}
        </h2>
        {f.festival_subtitle && (
          <p className="mt-4 text-sm sm:text-base text-ivory/70 max-w-xl mx-auto leading-relaxed">
            {f.festival_subtitle}
          </p>
        )}
        {f.festival_coupon && (
          <p className="mt-5 inline-block border border-gold/40 text-gold px-4 py-2 text-[11px] uppercase tracking-[0.24em]">
            Use code <span className="font-medium">{f.festival_coupon}</span>
          </p>
        )}
        <div className="mt-7">
          <a
            href={link}
            {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="inline-block bg-gold text-ink px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 transition-opacity"
          >
            {f.festival_cta_label || "Shop the Collection"}
          </a>
        </div>
      </div>
    </section>
  );
}
