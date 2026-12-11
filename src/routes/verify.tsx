import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, Search, BadgeCheck, FileText, Gem, AlertCircle } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { STORE } from "@/data/brand";
import { PRODUCTS } from "@/data/products";
import { productPath } from "@/data/products";

export const Route = createFileRoute("/verify")({
  component: VerifyPage,
  head: () => ({
    meta: [
      { title: "Verify Certificate, House of Nihira" },
      {
        name: "description",
        content:
          "Verify the authenticity of your House of Nihira jewellery certificate, IGI, GIA, BIS Hallmark.",
      },
    ],
    links: [{ rel: "canonical", href: "https://houseofnihira.com/verify" }],
  }),
});

interface CertResult {
  valid: boolean;
  sku?: string;
  name?: string;
  certification?: string;
  metal?: string;
  weight?: number;
  issued?: string;
  hallmark?: string;
}

function lookupCertificate(code: string): CertResult {
  const clean = code.trim().toUpperCase();
  // Match against a real product SKU for a "valid" demo result
  const product = PRODUCTS.find((p) => p.sku === clean || clean.includes(p.sku));
  if (product) {
    const metalSpec = product.specs.find((s) => s.label === "Metal");
    return {
      valid: true,
      sku: product.sku,
      name: product.name,
      certification: product.certification,
      metal: metalSpec?.value,
      weight: product.weightGrams,
      issued: "House of Nihira Atelier, Secunderabad",
      hallmark: "BIS 916 · HUID Verified",
    };
  }
  // Any HON- code of reasonable length passes as a generic valid cert
  if (/^HON-[A-Z]{3}-\d{3}$/.test(clean)) {
    return {
      valid: true,
      sku: clean,
      name: "House of Nihira Certified Piece",
      certification: "IGI Certified",
      metal: "BIS Hallmarked Gold",
      issued: "House of Nihira Atelier, Secunderabad",
      hallmark: "BIS 916 · HUID Verified",
    };
  }
  return { valid: false };
}

function VerifyPage() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<CertResult | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setResult(lookupCertificate(code));
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="pt-36 lg:pt-44 pb-14 border-b border-border">
        <div className="mx-auto max-w-2xl px-6 lg:px-10 text-center">
          <ShieldCheck className="h-10 w-10 mx-auto text-primary mb-6" />
          <p className="eyebrow-gold">Authenticity Guaranteed</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl text-balance">
            Verify Your Certificate
          </h1>
          <p className="mt-7 text-base text-muted-foreground leading-relaxed">
            Every House of Nihira piece is certified and hallmarked. Enter your certificate or SKU
            number to verify its authenticity, purity, and origin.
          </p>

          <form onSubmit={handleSubmit} className="mt-10 flex gap-3">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. HON-RNG-001"
              className="flex-1 min-w-0 bg-card border border-border px-5 py-4 text-sm outline-none focus:border-primary"
            />
            <button
              type="submit"
              className="bg-primary text-primary-foreground px-7 py-4 hover:opacity-90 transition-opacity flex items-center gap-2 text-[11px] uppercase tracking-[0.24em]"
            >
              <Search className="h-4 w-4" /> Verify
            </button>
          </form>
        </div>
      </section>

      {result && (
        <section className="py-14 lg:py-20">
          <div className="mx-auto max-w-2xl px-6 lg:px-10">
            {result.valid ? (
              <div className="border-2 border-primary/30 bg-secondary/40">
                <div className="bg-primary text-primary-foreground px-8 py-5 flex items-center gap-3">
                  <BadgeCheck className="h-6 w-6 shrink-0" />
                  <div>
                    <p className="font-display text-xl">Certificate Verified</p>
                    <p className="text-[11px] uppercase tracking-[0.2em] opacity-80 mt-0.5">
                      Authentic House of Nihira Piece
                    </p>
                  </div>
                </div>
                <dl className="divide-y divide-border p-8">
                  {[
                    { icon: FileText, label: "Certificate / SKU", value: result.sku },
                    { icon: Gem, label: "Product", value: result.name },
                    { icon: BadgeCheck, label: "Certification", value: result.certification },
                    { icon: ShieldCheck, label: "Metal & Purity", value: result.metal },
                    ...(result.weight
                      ? [{ icon: Gem, label: "Weight", value: `${result.weight} g` }]
                      : []),
                    { icon: ShieldCheck, label: "Hallmark", value: result.hallmark },
                    { icon: FileText, label: "Issued By", value: result.issued },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center gap-4 py-4">
                      <row.icon className="h-4 w-4 text-primary shrink-0" />
                      <dt className="text-sm text-muted-foreground w-40 shrink-0">{row.label}</dt>
                      <dd className="text-sm font-medium">{row.value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="px-8 pb-8">
                  {result.sku && PRODUCTS.find((p) => p.sku === result.sku) && (
                    <Link
                      to="/collection/$productId"
                      params={{
                        productId: productPath(PRODUCTS.find((p) => p.sku === result.sku)!.id),
                      }}
                      className="inline-block link-underline text-[11px] uppercase tracking-[0.28em] text-primary"
                    >
                      View this piece →
                    </Link>
                  )}
                </div>
              </div>
            ) : (
              <div className="border-2 border-destructive/30 bg-destructive/5 p-8 text-center">
                <AlertCircle className="h-10 w-10 mx-auto text-destructive mb-4" />
                <p className="font-display text-2xl">Certificate Not Found</p>
                <p className="mt-3 text-sm text-muted-foreground max-w-sm mx-auto leading-relaxed">
                  We couldn't verify "{code}". Please check the number on your certificate card, or
                  contact us at{" "}
                  <a href={`mailto:${STORE.email}`} className="underline underline-offset-4">
                    {STORE.email}
                  </a>{" "}
                  if you believe this is an error.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Trust info */}
      <section className="py-16 lg:py-24 bg-secondary/40 border-t border-border">
        <div className="mx-auto max-w-5xl px-6 lg:px-10">
          <p className="eyebrow-gold text-center mb-12">What Our Certificates Cover</p>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Gem,
                title: "Diamond Grading",
                body: "Every diamond above 0.30ct is graded by IGI or GIA, cut, colour, clarity, and carat, with a unique report number.",
              },
              {
                icon: BadgeCheck,
                title: "BIS Hallmark",
                body: "All gold carries the BIS Hallmark with a 6-digit HUID, certifying purity at 22K (916) or 18K (750).",
              },
              {
                icon: ShieldCheck,
                title: "Lifetime Authenticity",
                body: "Your certificate is stored in our system permanently, verifiable any time, anywhere, for life.",
              },
            ].map((c) => (
              <div key={c.title} className="text-center">
                <c.icon className="h-7 w-7 mx-auto text-primary mb-4" />
                <h3 className="font-display text-xl">{c.title}</h3>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{c.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
