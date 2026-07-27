import { useState, useEffect } from "react";

const COOKIE_KEY = "tmk_cookie_consent_v1";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const accepted = localStorage.getItem(COOKIE_KEY);
    if (!accepted) setVisible(true);
  }, []);

  const accept = () => {
    localStorage.setItem(COOKIE_KEY, "accepted");
    setVisible(false);
  };

  const decline = () => {
    localStorage.setItem(COOKIE_KEY, "declined");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-[45] bg-ink text-ivory border-t border-ivory/10 shadow-luxe">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 py-5 flex flex-col sm:flex-row items-start sm:items-center gap-5 justify-between">
        <p className="text-sm text-ivory/80 leading-relaxed max-w-xl">
          We use cookies to remember your bag, wishlist, and preferences. We don't sell your data.{" "}
          <a href="/faq" className="underline underline-offset-4 hover:text-gold transition-colors">
            Learn more
          </a>
          .
        </p>
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={decline}
            className="px-5 py-2.5 text-[11px] uppercase tracking-[0.24em] border border-ivory/30 hover:border-ivory transition-colors text-ivory/70 hover:text-ivory"
          >
            Decline
          </button>
          <button
            onClick={accept}
            className="px-5 py-2.5 text-[11px] uppercase tracking-[0.24em] bg-ivory text-ink hover:bg-gold transition-colors duration-300"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
