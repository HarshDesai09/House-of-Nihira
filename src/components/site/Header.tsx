import { useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  X,
  Moon,
  Sun,
  ChevronDown,
  User,
  GitCompare,
} from "lucide-react";
import { BRAND as BRAND_INFO } from "@/data/brand";
import { useCart, useCartDrawer, useWishlist } from "@/store/cart";
import { useDark, useCurrency, CURRENCIES, type Currency } from "@/store/ui";
import { useAuth } from "@/store/auth";
import { useLang } from "@/store/lang";
import { useCompare } from "@/store/compare";
import { PRODUCTS, formatPrice, type Category } from "@/data/products";

const BRAND = BRAND_INFO.name;

const NAV_SHOP: { label: string; c: Category }[] = [
  { label: "Rings", c: "rings" },
  { label: "Earrings", c: "earrings" },
  { label: "Necklaces", c: "necklaces" },
  { label: "Bangles", c: "bangles" },
  { label: "Pendants", c: "pendants" },
  { label: "Bracelets", c: "bracelets" },
  { label: "Chains", c: "chains" },
  { label: "Brooches", c: "brooches" },
  { label: "Bridal", c: "bridal" },
  { label: "Mangalsutra", c: "mangalsutra" },
];

function SearchOverlay({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const { convert } = useCurrency();

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const results =
    query.trim().length >= 2
      ? PRODUCTS.filter(
          (p) =>
            p.name.toLowerCase().includes(query.toLowerCase()) ||
            p.category.toLowerCase().includes(query.toLowerCase()) ||
            p.meta.toLowerCase().includes(query.toLowerCase()) ||
            (p.sku && p.sku.toLowerCase().includes(query.toLowerCase())),
        ).slice(0, 6)
      : [];

  return (
    <div className="fixed inset-0 z-[60] flex flex-col" onClick={onClose}>
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
      <div
        className="relative z-10 bg-background border-b border-border mt-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto max-w-3xl px-6 lg:px-10 py-6">
          <div className="flex items-center gap-4 border-b border-border pb-4">
            <Search className="h-5 w-5 text-gold shrink-0" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search jewellery — rings, bridal, mangalsutra…"
              className="flex-1 bg-transparent text-lg outline-none placeholder:text-muted-foreground text-foreground"
            />
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-gold transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {results.length > 0 && (
            <ul className="py-4 divide-y divide-border">
              {results.map((p) => (
                <li key={p.id}>
                  <Link
                    to="/shop/$productId"
                    params={{ productId: p.id }}
                    onClick={onClose}
                    className="flex items-center gap-5 py-4 hover:bg-secondary -mx-3 px-3 transition-colors group"
                  >
                    <div className="w-14 h-14 bg-secondary overflow-hidden shrink-0">
                      <img src={p.gallery[0]} alt={p.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-display text-lg leading-tight truncate text-foreground">
                        {p.name}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {p.sku} · {p.meta}
                      </p>
                    </div>
                    <span className="text-sm tabular-nums text-gold">{convert(p.price)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {query.trim().length >= 2 && results.length === 0 && (
            <p className="py-10 text-center text-muted-foreground text-sm">
              No jewellery found for "{query}"
            </p>
          )}

          {query.trim().length === 0 && (
            <div className="py-6">
              <p className="eyebrow-gold mb-4">Popular Searches</p>
              <div className="flex flex-wrap gap-2">
                {[
                  "Diamond Rings",
                  "Bridal Set",
                  "Mangalsutra",
                  "Gold Chains",
                  "Jhumka Earrings",
                  "Bangles",
                ].map((s) => (
                  <button
                    key={s}
                    onClick={() => setQuery(s)}
                    className="px-4 py-2 text-xs border border-border hover:border-gold hover:text-gold transition-colors text-muted-foreground"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const { location } = useRouterState();
  const { count } = useCart();
  const { ids } = useWishlist();
  const { setOpen: setCartOpen } = useCartDrawer();
  const { dark, toggle: toggleDark } = useDark();
  const { currency, setCurrency } = useCurrency();
  const { isLoggedIn } = useAuth();
  const { lang, setLang } = useLang();
  const { count: compareCount } = useCompare();

  const onHome = location.pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setShopOpen(false);
  }, [location.pathname]);

  const solid = scrolled || !onHome;

  return (
    <>
      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}

      <header
        className={`fixed inset-x-0 top-9 z-50 transition-all duration-700 ${
          solid
            ? "bg-background/95 backdrop-blur-xl border-b border-border text-foreground"
            : "bg-transparent text-ivory"
        }`}
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div
            className={`grid grid-cols-[1fr_auto_1fr] items-center transition-all duration-500 ${solid ? "h-16 lg:h-[72px]" : "h-20 lg:h-24"}`}
          >
            {/* Left nav */}
            <nav className="hidden lg:flex items-center gap-8">
              {/* Shop megamenu */}
              <div
                className="relative"
                onMouseEnter={() => setShopOpen(true)}
                onMouseLeave={() => setShopOpen(false)}
              >
                <button
                  className={`flex items-center gap-1 text-[11px] uppercase tracking-[0.24em] transition-colors duration-300 ${solid ? "hover:text-gold" : "text-ivory/85 hover:text-gold"}`}
                >
                  Collections{" "}
                  <ChevronDown
                    className={`h-3 w-3 transition-transform ${shopOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {shopOpen && (
                  <div className="absolute top-full left-0 w-56 bg-background border border-border shadow-luxe py-3 mt-2">
                    {NAV_SHOP.map((item) => (
                      <Link
                        key={item.c}
                        to="/shop"
                        search={{ c: item.c }}
                        className="block px-5 py-2.5 text-[11px] uppercase tracking-[0.22em] text-muted-foreground hover:text-gold hover:bg-secondary transition-colors"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
              <Link
                to="/occasions"
                className={`text-[11px] uppercase tracking-[0.24em] transition-colors duration-300 ${solid ? "hover:text-gold" : "text-ivory/85 hover:text-gold"}`}
              >
                Occasions
              </Link>
              <Link
                to="/try-on"
                className={`text-[11px] uppercase tracking-[0.24em] transition-colors duration-300 ${solid ? "hover:text-gold" : "text-ivory/85 hover:text-gold"}`}
              >
                Try-On
              </Link>
              <Link
                to="/atelier"
                className={`text-[11px] uppercase tracking-[0.24em] transition-colors duration-300 ${solid ? "hover:text-gold" : "text-ivory/85 hover:text-gold"}`}
              >
                Custom Design
              </Link>
            </nav>

            {/* Mobile menu */}
            <button
              aria-label="Open menu"
              onClick={() => setOpen(true)}
              className="lg:hidden justify-self-start p-2 -ml-2"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Center — wordmark */}
            <Link
              to="/"
              className="flex flex-col items-center px-4 lg:px-8 hover:opacity-80 transition-opacity duration-500"
            >
              <span
                className={`font-display font-normal tracking-[0.22em] uppercase whitespace-nowrap transition-all duration-300 ${solid ? "text-[13px] lg:text-[15px] text-foreground" : "text-[15px] lg:text-[17px] text-ivory"}`}
              >
                {BRAND}
              </span>
              <span
                className={`mt-0.5 text-[8px] tracking-[0.42em] uppercase text-gold/80 ${solid ? "" : "text-gold/70"}`}
              >
                Fine Jewellery
              </span>
            </Link>

            {/* Right */}
            <div className="flex items-center justify-end gap-4 lg:gap-5">
              <nav className="hidden lg:flex items-center gap-7 mr-3">
                <Link
                  to="/journal"
                  className={`text-[11px] uppercase tracking-[0.24em] transition-colors ${solid ? "hover:text-gold" : "text-ivory/85 hover:text-gold"}`}
                >
                  Journal
                </Link>
                <Link
                  to="/visit"
                  className={`text-[11px] uppercase tracking-[0.24em] transition-colors ${solid ? "hover:text-gold" : "text-ivory/85 hover:text-gold"}`}
                >
                  Visit
                </Link>
              </nav>

              {/* Language toggle */}
              <button
                onClick={() => setLang(lang === "en" ? "hi" : "en")}
                aria-label="Toggle language"
                className="text-[10px] uppercase tracking-[0.14em] hover:text-gold transition-colors font-medium"
              >
                {lang === "en" ? "हिं" : "EN"}
              </button>

              {/* Currency */}
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as Currency)}
                className="bg-transparent text-[10px] uppercase tracking-[0.18em] border-none outline-none cursor-pointer hover:text-gold transition-colors hidden sm:block"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              {/* Dark mode */}
              <button
                onClick={toggleDark}
                aria-label="Toggle dark mode"
                className="hover:text-gold transition-colors"
              >
                {dark ? (
                  <Sun className="h-[16px] w-[16px]" />
                ) : (
                  <Moon className="h-[16px] w-[16px]" />
                )}
              </button>

              {/* Search */}
              <button
                aria-label="Search"
                onClick={() => setSearchOpen(true)}
                className="hover:text-gold transition-colors"
              >
                <Search className="h-[18px] w-[18px]" />
              </button>

              {/* Compare */}
              <Link
                to="/compare"
                aria-label="Compare"
                className="relative hidden sm:block hover:text-gold transition-colors"
              >
                <GitCompare className="h-[18px] w-[18px]" />
                {compareCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 text-[9px] font-medium tabular-nums text-gold">
                    {compareCount}
                  </span>
                )}
              </Link>

              {/* Account — auth aware */}
              <Link
                to={isLoggedIn ? "/account" : "/login"}
                aria-label="My account"
                className="hidden sm:block hover:text-gold transition-colors"
              >
                <User className="h-[18px] w-[18px]" />
              </Link>

              {/* Wishlist */}
              <Link
                to="/wishlist"
                aria-label="Wishlist"
                className="relative hidden sm:block hover:text-gold transition-colors"
              >
                <Heart className="h-[18px] w-[18px]" />
                {ids.length > 0 && (
                  <span className="absolute -top-1.5 -right-2 text-[9px] font-medium tabular-nums text-gold">
                    {ids.length}
                  </span>
                )}
              </Link>

              {/* Cart */}
              <button
                aria-label="Bag"
                onClick={() => setCartOpen(true)}
                className="relative hover:text-gold transition-colors"
              >
                <ShoppingBag className="h-[18px] w-[18px]" />
                {count > 0 && (
                  <span className="absolute -top-1.5 -right-2 text-[9px] font-medium tabular-nums text-gold">
                    {count}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile drawer */}
        {open && (
          <div className="lg:hidden fixed inset-0 z-50 bg-background text-foreground animate-fade-in overflow-y-auto">
            <div className="flex items-center justify-between h-20 px-6 border-b border-border">
              <div>
                <span className="font-display text-xl tracking-[0.22em] uppercase text-foreground">
                  {BRAND}
                </span>
                <p className="text-[8px] tracking-[0.38em] uppercase text-gold/70 mt-0.5">
                  Fine Jewellery
                </p>
              </div>
              <button aria-label="Close menu" onClick={() => setOpen(false)} className="p-2">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex flex-col px-6 py-8 gap-1">
              <p className="eyebrow-gold mb-3 mt-2">Collections</p>
              {NAV_SHOP.map((item) => (
                <Link
                  key={item.c}
                  to="/shop"
                  search={{ c: item.c }}
                  className="font-display text-2xl py-2 hover:text-gold transition-colors"
                >
                  {item.label}
                </Link>
              ))}
              <div className="my-5 border-t border-border" />
              {[
                {
                  label: isLoggedIn ? "My Account" : "Login / Sign Up",
                  to: isLoggedIn ? "/account" : "/login",
                },
                { label: "Find Your Style", to: "/stylist" },
                { label: "Virtual Try-On", to: "/try-on" },
                { label: "Compare Pieces", to: "/compare" },
                { label: "Birthstone Finder", to: "/birthstone" },
                { label: "Bridal Planner", to: "/bridal-planner" },
                { label: "Price Calculators", to: "/tools" },
                { label: "Shop by Occasion", to: "/occasions" },
                { label: "Ring Builder", to: "/build" },
                { label: "Custom Design", to: "/atelier" },
                { label: "Gold Savings Plan", to: "/savings" },
                { label: "Book Consultation", to: "/consultation" },
                { label: "Repair & Restoration", to: "/repair" },
                { label: "#MyNihira Community", to: "/community" },
                { label: "Verify Certificate", to: "/verify" },
                { label: "Buyback & Exchange", to: "/buyback" },
                { label: "Our Stores", to: "/stores" },
                { label: "Journal", to: "/journal" },
                { label: "About Us", to: "/about" },
                { label: "FAQ", to: "/faq" },
                { label: "Wishlist", to: "/wishlist" },
                { label: "Bag", to: "/cart" },
              ].map((item) => (
                <Link
                  key={item.label}
                  to={item.to as never}
                  className="font-display text-xl py-1.5 text-muted-foreground hover:text-gold transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
