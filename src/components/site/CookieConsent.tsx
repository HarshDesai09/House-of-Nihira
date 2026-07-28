import { useState, useEffect } from "react";

const COOKIE_KEY = "tmk_cookie_consent_v1";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem(COOKIE_KEY)) setVisible(true);
  }, []);

  const respond = (choice: "accepted" | "declined") => {
    localStorage.setItem(COOKIE_KEY, choice);
    setVisible(false);
  };

  // Esc dismisses (treated as decline), so the notice never traps the user.
  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") respond("declined");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible]);

  if (!visible) return null;

  return (
    // Compact corner card, not a full-width bar: sits bottom-left and stops
    // short of the right edge (right-20) so it never covers the chat button on
    // mobile. animate-fade-up already has a prefers-reduced-motion fallback.
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed bottom-4 left-4 right-20 sm:right-auto sm:max-w-sm z-[45] animate-fade-up bg-ink text-ivory border border-ivory/10 shadow-luxe"
    >
      <div className="p-5">
        <p className="text-sm text-ivory/80 leading-relaxed">
          We use cookies to remember your bag, wishlist, and preferences. We don't sell your data.{" "}
          <a href="/faq" className="underline underline-offset-4 hover:text-gold transition-colors">
            Learn more
          </a>
          .
        </p>
        <div className="mt-4 flex items-center gap-3">
          <button
            onClick={() => respond("accepted")}
            className="px-5 py-2.5 text-[11px] uppercase tracking-[0.24em] bg-ivory text-ink hover:bg-gold transition-colors duration-300"
          >
            Accept
          </button>
          <button
            onClick={() => respond("declined")}
            className="px-5 py-2.5 text-[11px] uppercase tracking-[0.24em] border border-ivory/30 hover:border-ivory transition-colors text-ivory/70 hover:text-ivory"
          >
            Decline
          </button>
        </div>
      </div>
    </div>
  );
}
