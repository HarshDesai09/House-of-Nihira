import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";

const BANNER_KEY = "tmk_banner_dismissed_v1";

export function AnnouncementBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem(BANNER_KEY);
    if (!dismissed) setVisible(true);
  }, []);

  const dismiss = () => {
    localStorage.setItem(BANNER_KEY, "1");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed top-0 inset-x-0 z-[60] bg-primary text-primary-foreground border-b border-primary-foreground/10">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 py-2.5 flex items-center justify-center gap-6 relative">
        <p className="text-[11px] uppercase tracking-[0.26em] text-center">
          Free insured shipping on all orders &nbsp;·&nbsp;{" "}
          <Link
            to="/visit"
            onClick={dismiss}
            className="underline underline-offset-4 hover:opacity-80 transition-opacity"
          >
            Book a private viewing →
          </Link>
        </p>
        <button
          onClick={dismiss}
          aria-label="Dismiss"
          className="absolute right-4 lg:right-10 p-1 hover:opacity-70 transition-opacity"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
