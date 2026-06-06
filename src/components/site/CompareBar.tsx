import { Link, useRouterState } from "@tanstack/react-router";
import { X, GitCompare } from "lucide-react";
import { useCompare } from "@/store/compare";
import { PRODUCTS } from "@/data/products";

export function CompareBar() {
  const { ids, remove, clear } = useCompare();
  const { location } = useRouterState();

  // Hide on the compare page itself
  if (ids.length === 0 || location.pathname === "/compare") return null;

  const items = ids
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean) as typeof PRODUCTS;

  return (
    <div className="fixed bottom-0 inset-x-0 z-[70] bg-foreground text-background border-t border-gold/30 shadow-luxe">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="flex items-center gap-2 shrink-0">
            <GitCompare className="h-4 w-4 text-gold" />
            <span className="text-[11px] uppercase tracking-[0.2em] hidden sm:inline">
              Compare ({items.length})
            </span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {items.map((p) => (
              <div
                key={p.id}
                className="relative shrink-0 w-11 h-11 bg-background/10 overflow-hidden group"
              >
                <img src={p.gallery[0]} alt={p.name} className="h-full w-full object-cover" />
                <button
                  onClick={() => remove(p.id)}
                  className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                  aria-label="Remove"
                >
                  <X className="h-4 w-4 text-white" />
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={clear}
            className="text-[10px] uppercase tracking-[0.18em] text-background/60 hover:text-background transition-colors hidden sm:inline"
          >
            Clear
          </button>
          <Link
            to="/compare"
            className="bg-gold text-black px-6 py-2.5 text-[11px] uppercase tracking-[0.22em] hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            Compare Now
          </Link>
        </div>
      </div>
    </div>
  );
}
