import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type Lang = "en" | "hi";
const LANG_KEY = "hon_lang_v1";

// Translation dictionary — covers the most visible UI strings.
// Expandable: add keys and Hindi values as the site grows.
const DICT: Record<string, { en: string; hi: string }> = {
  "nav.collections": { en: "Collections", hi: "संग्रह" },
  "nav.occasions": { en: "Occasions", hi: "अवसर" },
  "nav.tryon": { en: "Try-On", hi: "ट्राई-ऑन" },
  "nav.custom": { en: "Custom Design", hi: "कस्टम डिज़ाइन" },
  "nav.journal": { en: "Journal", hi: "जर्नल" },
  "nav.visit": { en: "Visit", hi: "स्टोर" },
  "nav.ringBuilder": { en: "Ring Builder", hi: "रिंग बिल्डर" },

  "hero.eyebrow": {
    en: "Mumbai · Est. 2010 · BIS Hallmarked",
    hi: "मुंबई · स्थापित 2010 · BIS हॉलमार्क",
  },
  "hero.tagline": {
    en: "Timeless Elegance. Crafted for Generations.",
    hi: "कालातीत सुंदरता। पीढ़ियों के लिए निर्मित।",
  },
  "hero.desc": {
    en: "Discover handcrafted jewellery that celebrates love, heritage, beauty, and life's most precious moments.",
    hi: "हस्तनिर्मित आभूषण खोजें जो प्रेम, विरासत, सौंदर्य और जीवन के सबसे अनमोल पलों का उत्सव मनाते हैं।",
  },
  "hero.explore": { en: "Explore Collections", hi: "संग्रह देखें" },
  "hero.bridal": { en: "Bridal Collection", hi: "ब्राइडल संग्रह" },

  "trust.hallmark": { en: "BIS Hallmarked", hi: "BIS हॉलमार्क" },
  "trust.certified": { en: "IGI Certified", hi: "IGI प्रमाणित" },
  "trust.shipping": { en: "Free Shipping in India", hi: "भारत में मुफ़्त शिपिंग" },
  "trust.support": { en: "Lifetime Support", hi: "आजीवन सहायता" },

  "common.shopNow": { en: "Shop Now", hi: "अभी खरीदें" },
  "common.viewAll": { en: "View All", hi: "सभी देखें" },
  "common.addToBag": { en: "Add to Bag", hi: "बैग में जोड़ें" },
  "common.account": { en: "My Account", hi: "मेरा खाता" },
  "common.login": { en: "Login", hi: "लॉगिन" },
  "common.search": { en: "Search", hi: "खोजें" },
};

interface LangCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
}

const LangContext = createContext<LangCtx | null>(null);

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = localStorage.getItem(LANG_KEY) as Lang | null;
    if (saved === "en" || saved === "hi") setLangState(saved);
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem(LANG_KEY, l);
    document.documentElement.lang = l;
  }, []);

  const t = useCallback(
    (key: string) => {
      const entry = DICT[key];
      if (!entry) return key;
      return entry[lang];
    },
    [lang],
  );

  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export const useLang = () => {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang outside LangProvider");
  return ctx;
};
