import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Copy, Check, Users, Gift, Star } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/refer")({
  component: ReferPage,
  head: () => ({
    meta: [
      { title: "Refer a Friend — Time Machine Kiosk" },
      { name: "description", content: "Refer a friend to Time Machine Kiosk and earn rewards." },
    ],
  }),
});

const REFER_KEY = "tmk_referral_v1";

function generateReferralCode(name: string) {
  const clean = name.trim().toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4).padEnd(4, "X");
  return clean + Math.floor(1000 + Math.random() * 9000);
}

function ReferPage() {
  const [name, setName] = useState("");
  const [code, setCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(REFER_KEY);
    if (saved) setCode(saved);
  }, []);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const newCode = generateReferralCode(name);
    localStorage.setItem(REFER_KEY, newCode);
    setCode(newCode);
  };

  const copyCode = async () => {
    if (!code) return;
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyLink = async () => {
    if (!code) return;
    await navigator.clipboard.writeText(`${window.location.origin}/?ref=${code}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setEmail("");
  };

  const REWARDS = [
    { icon: Gift, title: "You get $100 off", body: "When your friend makes their first purchase, you receive a $100 credit on your next order." },
    { icon: Star, title: "Your friend gets 10% off", body: "Their first purchase is automatically discounted 10% when they use your referral code." },
    { icon: Users, title: "No limit", body: "Refer as many friends as you like. Credits stack and never expire." },
  ];

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="pt-36 lg:pt-44 pb-14 border-b border-border">
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          <p className="eyebrow">Referrals</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-7xl text-balance">
            Refer a friend.
          </h1>
          <p className="mt-7 text-base text-muted-foreground leading-relaxed max-w-lg">
            Share the pieces you love. Earn $100 for every friend who shops with us for the first time.
          </p>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 lg:py-24 border-b border-border">
        <div className="mx-auto max-w-5xl px-6 lg:px-10">
          <p className="eyebrow mb-12">How it works</p>
          <div className="grid md:grid-cols-3 gap-8">
            {REWARDS.map((r) => (
              <div key={r.title} className="border-t border-border pt-8">
                <r.icon className="h-6 w-6 text-primary mb-4" />
                <h3 className="font-display text-2xl">{r.title}</h3>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{r.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Get / show code */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          {!code ? (
            <div>
              <h2 className="font-display text-3xl mb-8">Get your referral code</h2>
              <form onSubmit={handleGenerate} className="flex gap-3">
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your first name"
                  className="flex-1 bg-background border border-border px-5 py-4 text-sm outline-none focus:border-foreground"
                />
                <button
                  type="submit"
                  className="bg-foreground text-background px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors duration-500 whitespace-nowrap"
                >
                  Generate
                </button>
              </form>
            </div>
          ) : (
            <div>
              <h2 className="font-display text-3xl mb-8">Your referral code</h2>
              <div className="bg-secondary/40 p-8 lg:p-10">
                <p className="eyebrow mb-3">Share this code</p>
                <div className="flex items-center gap-5 flex-wrap">
                  <code className="font-display text-4xl lg:text-5xl tracking-[0.15em] text-primary">{code}</code>
                  <button onClick={copyCode} className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] hover:text-primary transition-colors">
                    {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
                    {copied ? "Copied" : "Copy code"}
                  </button>
                </div>
                <button onClick={copyLink} className="mt-4 flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-muted-foreground hover:text-foreground transition-colors">
                  <Copy className="h-3.5 w-3.5" /> Copy referral link
                </button>
              </div>

              {/* Invite by email */}
              <div className="mt-10">
                <h3 className="font-display text-2xl mb-5">Invite by email</h3>
                {sent ? (
                  <div className="flex items-center gap-2 text-sm text-primary">
                    <Check className="h-4 w-4" /> Invitation sent — we'll let them know.
                  </div>
                ) : (
                  <form onSubmit={handleInvite} className="flex gap-3">
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Friend's email address"
                      className="flex-1 bg-background border border-border px-5 py-4 text-sm outline-none focus:border-foreground"
                    />
                    <button
                      type="submit"
                      className="bg-foreground text-background px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors duration-500 whitespace-nowrap"
                    >
                      Send Invite
                    </button>
                  </form>
                )}
              </div>

              <div className="mt-10 pt-8 border-t border-border flex flex-wrap gap-4">
                <Link to="/shop" className="bg-foreground text-background px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors">
                  Shop the Collection
                </Link>
                <button onClick={() => { localStorage.removeItem(REFER_KEY); setCode(null); }} className="border border-border px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:border-foreground transition-colors text-muted-foreground">
                  Reset Code
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}
