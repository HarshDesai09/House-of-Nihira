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
    // Compact corner card, not a full-width bar: sits bottom-left and is width-
    // capped (max-w-xs) so it stays small on mobile and never covers the chat
    // button in the bottom-right. animate-fade-up already has a
    // prefers-reduced-motion fallback.
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed bottom-4 left-4 right-4 max-w-xs sm:right-auto sm:max-w-sm z-[45] animate-fade-up bg-ink text-ivory border border-ivory/10 shadow-luxe"
    >
      <div className="p-4 sm:p-5">
        <p className="text-xs sm:text-sm text-ivory/80 leading-relaxed">
          We use cookies to remember your bag, wishlist, and preferences.{" "}
          <a href="/faq" className="underline underline-offset-4 hover:text-gold transition-colors">
            Learn more
          </a>
          .
        </p>
        <div className="mt-3 sm:mt-4 flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => respond("accepted")}
            className="px-4 py-2 sm:px-5 sm:py-2.5 text-[11px] uppercase tracking-[0.24em] bg-ivory text-ink hover:bg-gold transition-colors duration-300"
          >
            Accept
          </button>
          <button
            onClick={() => respond("declined")}
            className="px-4 py-2 sm:px-5 sm:py-2.5 text-[11px] uppercase tracking-[0.24em] border border-ivory/30 hover:border-ivory transition-colors text-ivory/70 hover:text-ivory"
          >
            Decline
          </button>
        </div>
      </div>
    </div>
  );
}
