import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Instagram, Facebook, Youtube } from "lucide-react";
import { BRAND, STORE } from "@/data/brand";
import { footerPagesFn, publicSettingsFn } from "@/rpc";

export function Footer() {
  const [cmsPages, setCmsPages] = useState<{ slug: string; title: string }[]>([]);
  const [s, setS] = useState<Record<string, string>>({});
  useEffect(() => {
    footerPagesFn()
      .then((r) => Array.isArray(r) && setCmsPages(r))
      .catch(() => {});
    publicSettingsFn()
      .then((r) => r && setS(r))
      .catch(() => {});
  }, []);
  const year = new Date().getFullYear();
  const socials = [
    { Icon: Instagram, href: s.social_instagram || STORE.instagram, label: "Instagram" },
    { Icon: Facebook, href: s.social_facebook || STORE.facebook, label: "Facebook" },
    { Icon: Youtube, href: s.social_youtube || "#", label: "YouTube" },
  ].filter((x) => x.href && x.href !== "#");
  return (
    <footer className="bg-primary text-primary-foreground border-t border-primary/20">
      <hr className="hairline-gold" />
      <div className="mx-auto max-w-7xl px-6 lg:px-10 py-20 lg:py-24">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16">
          {/* Brand */}
          <div className="lg:col-span-4">
            <img
              src="/img/nihira-emblem.png"
              alt="House of Nihira emblem"
              loading="lazy"
              width={160}
              height={160}
              className="mb-6 h-32 w-auto lg:h-40"
            />
            <div className="mb-6">
              <p className="font-display text-2xl tracking-[0.22em] uppercase text-ivory">
                {BRAND.name}
              </p>
              <p className="text-[9px] tracking-[0.4em] uppercase text-champagne mt-1">
                Fine Jewellery
              </p>
            </div>
            <p className="text-sm text-primary-foreground/80 leading-relaxed max-w-xs">
              {s.footer_about ||
                "Handcrafted jewellery that celebrates love, heritage, and life's most precious moments. BIS Hallmarked. IGI & GIA Certified."}
            </p>
            <div className="mt-8 flex items-center gap-5">
              {socials.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="inline-flex items-center justify-center h-11 w-11 -m-2.5 text-primary-foreground/80 hover:text-gold transition-colors"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              {["BIS Hallmarked", "IGI Certified", "GIA Partner"].map((cert) => (
                <span
                  key={cert}
                  className="border border-gold/40 text-champagne px-3 py-1 text-[9px] uppercase tracking-[0.24em]"
                >
                  {cert}
                </span>
              ))}
            </div>
          </div>

          {/* Collections */}
          <div className="lg:col-span-3">
            <h3 className="text-[0.65rem] font-medium uppercase tracking-[0.38em] text-ivory/75 mb-5">
              Collections
            </h3>
            <ul className="space-y-2.5">
              {[
                { label: "Rings", c: "rings" },
                { label: "Earrings", c: "earrings" },
                { label: "Necklaces", c: "necklaces" },
                { label: "Bangles", c: "bangles" },
                { label: "Pendants", c: "pendants" },
                { label: "Bracelets", c: "bracelets" },
                { label: "Chains", c: "chains" },
                { label: "Brooches", c: "brooches" },
                { label: "Bridal Jewellery", c: "bridal" },
                { label: "Mangalsutra", c: "mangalsutra" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    to="/collection"
                    search={{ c: item.c as never }}
                    className="text-sm text-primary-foreground/80 hover:text-gold transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div className="lg:col-span-2">
            <h3 className="text-[0.65rem] font-medium uppercase tracking-[0.38em] text-ivory/75 mb-5">
              Company
            </h3>
            <ul className="space-y-2.5">
              {[
                { label: "Our Story", to: "/about" },
                { label: "Book Appointment", to: "/appointment" },
                { label: "Gift Registry", to: "/registry" },
                { label: "Refer a Friend", to: "/refer" },
                { label: "Find Your Style", to: "/stylist" },
                { label: "Birthstone Finder", to: "/birthstone" },
                { label: "Bridal Planner", to: "/bridal-planner" },
                { label: "Price Calculators", to: "/tools" },
                { label: "Shop by Occasion", to: "/occasions" },
                { label: "#MyNihira", to: "/community" },
                { label: "Gold Savings Plan", to: "/savings" },
                { label: "Journal", to: "/journal" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to as never}
                    className="text-sm text-primary-foreground/80 hover:text-gold transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help + Contact */}
          <div className="lg:col-span-3">
            <h3 className="text-[0.65rem] font-medium uppercase tracking-[0.38em] text-ivory/75 mb-5">
              Help
            </h3>
            <ul className="space-y-2.5 mb-8">
              {[
                { label: "My Account", to: "/account" },
                { label: "Our Stores", to: "/stores" },
                { label: "Repair & Restoration", to: "/repair" },
                { label: "Verify Certificate", to: "/verify" },
                { label: "Buyback & Exchange", to: "/buyback" },
                { label: "FAQ", to: "/faq" },
                { label: "Care Guide", to: "/care" },
                { label: "Returns", to: "/returns" },
                { label: "Track Order", to: "/track" },
                { label: "Compare", to: "/compare" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to as never}
                    className="text-sm text-primary-foreground/80 hover:text-gold transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            <h3 className="text-[0.65rem] font-medium uppercase tracking-[0.38em] text-ivory/75 mb-4">
              Contact
            </h3>
            <div className="space-y-2 text-sm">
              <a
                href={STORE.phoneHref}
                className="block text-primary-foreground/80 hover:text-gold transition-colors"
              >
                {STORE.phone}
              </a>
              <a
                href={`https://wa.me/${STORE.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-primary-foreground/80 hover:text-gold transition-colors"
              >
                WhatsApp Us
              </a>
              <a
                href={`mailto:${STORE.email}`}
                className="block text-primary-foreground/80 hover:text-gold transition-colors break-all"
              >
                {STORE.email}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-primary-foreground/10">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-primary-foreground/75">
          <p>
            © {year} {BRAND.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-5 flex-wrap justify-center">
            <Link to="/privacy" className="hover:text-ivory transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-ivory transition-colors">
              Terms of Use
            </Link>
            <Link to="/shipping-policy" className="hover:text-ivory transition-colors">
              Shipping & Refunds
            </Link>
            <Link to="/returns" className="hover:text-ivory transition-colors">
              Returns
            </Link>
            <Link to="/sitemap" className="hover:text-ivory transition-colors">
              Sitemap
            </Link>
            {cmsPages.map((p) => (
              <a
                key={p.slug}
                href={`/pages/${p.slug}`}
                className="hover:text-ivory transition-colors"
              >
                {p.title}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
