import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { toast } from "sonner";

const COMPARE_KEY = "hon_compare_v1";
const MAX_COMPARE = 3;

interface CompareCtx {
  ids: string[];
  toggle: (id: string, name?: string) => void;
  remove: (id: string) => void;
  clear: () => void;
  has: (id: string) => boolean;
  count: number;
}

const CompareContext = createContext<CompareCtx | null>(null);

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(COMPARE_KEY);
      if (raw) setIds(JSON.parse(raw));
    } catch {}
  }, []);

  const persist = (next: string[]) => {
    localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
    setIds(next);
  };

  const toggle = useCallback((id: string, name?: string) => {
    setIds((prev) => {
      let next: string[];
      if (prev.includes(id)) {
        next = prev.filter((x) => x !== id);
        toast(`Removed from compare`, { duration: 1500 });
      } else {
        if (prev.length >= MAX_COMPARE) {
          toast.error(`You can compare up to ${MAX_COMPARE} pieces`, { duration: 2000 });
          return prev;
        }
        next = [...prev, id];
        toast.success(`${name ?? "Piece"} added to compare`, { duration: 1800 });
      }
      localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const remove = useCallback((id: string) => {
    setIds((prev) => {
      const next = prev.filter((x) => x !== id);
      localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const clear = useCallback(() => persist([]), []);
  const has = useCallback((id: string) => ids.includes(id), [ids]);

  return (
    <CompareContext.Provider value={{ ids, toggle, remove, clear, has, count: ids.length }}>
      {children}
    </CompareContext.Provider>
  );
}

export const useCompare = () => {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error("useCompare outside CompareProvider");
  return ctx;
};

export const MAX_COMPARE_ITEMS = MAX_COMPARE;
