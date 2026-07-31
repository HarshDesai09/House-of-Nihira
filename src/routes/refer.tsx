import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Copy, Check, Users, Gift, Star } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { useAuth } from "@/store/auth";
import { myReferralFn } from "@/rpc";
import { copyToClipboard } from "@/lib/clipboard";

export const Route = createFileRoute("/refer")({
  component: ReferPage,
  head: () => ({
    meta: [
      { title: "Refer a Friend, House of Nihira" },
      {
        name: "description",
        content: "Refer a friend to House of Nihira, you both earn Maison Points.",
      },
    ],
  }),
});

function ReferPage() {
  const { token, isLoggedIn } = useAuth();
  const [data, setData] = useState<{ code: string; referred: number; reward: number } | null>(null);
  const [copied, setCopied] = useState<"code" | "link" | null>(null);

  useEffect(() => {
    if (!token) return;
    myReferralFn({ data: { token } })
      .then((r) => {
        if (r.ok) setData({ code: r.code, referred: r.referred, reward: r.reward });
      })
      .catch(() => {});
  }, [token]);

  const reward = data?.reward ?? 500;
  const link = data
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/?ref=${data.code}`
    : "";
  const copy = async (what: "code" | "link") => {
    await copyToClipboard(what === "code" ? data!.code : link);
    setCopied(what);
    setTimeout(() => setCopied(null), 2000);
  };

  const REWARDS = [
    {
      icon: Gift,
      title: `You earn ${reward.toLocaleString("en-IN")} points`,
      body: `When your friend signs up with your link, ${reward.toLocaleString("en-IN")} Maison Points (₹${reward.toLocaleString("en-IN")}) land in your account.`,
    },
    {
      icon: Star,
      title: `They earn ${reward.toLocaleString("en-IN")} points too`,
      body: "Your friend is welcomed with the same reward, points they can redeem at checkout straight away.",
    },
    {
      icon: Users,
      title: "No limit",
      body: "Refer as many friends as you like. Points stack and apply directly to your next piece.",
    },
  ];

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="pt-36 lg:pt-44 pb-14 border-b border-border">
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          <p className="eyebrow">Maison Rewards</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-7xl text-balance">
            Refer a friend.
          </h1>
          <p className="mt-7 text-base text-muted-foreground leading-relaxed max-w-lg">
            Share the pieces you love. You and your friend each earn{" "}
            {reward.toLocaleString("en-IN")} Maison Points when they join House of Nihira.
          </p>
        </div>
      </section>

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

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          {!isLoggedIn ? (
            <div className="text-center border border-border bg-card p-10">
              <h2 className="font-display text-3xl">Sign in to get your link</h2>
              <p className="mt-3 text-sm text-muted-foreground">
                Your referral link is tied to your Maison account so we can credit your points.
              </p>
              <Link
                to="/account"
                className="mt-6 inline-block bg-foreground text-background px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors"
              >
                Sign in
              </Link>
            </div>
          ) : !data ? (
            <p className="text-center text-sm text-muted-foreground">Loading your referral link…</p>
          ) : (
            <div>
              <h2 className="font-display text-3xl mb-8">Your referral code</h2>
              <div className="bg-secondary/40 p-8 lg:p-10">
                <p className="eyebrow mb-3">Share this code</p>
                <div className="flex items-center gap-5 flex-wrap">
                  <code className="font-display text-3xl lg:text-4xl tracking-[0.12em] text-primary">
                    {data.code}
                  </code>
                  <button
                    onClick={() => copy("code")}
                    className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] hover:text-primary transition-colors"
                  >
                    {copied === "code" ? (
                      <Check className="h-4 w-4 text-primary" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                    {copied === "code" ? "Copied" : "Copy code"}
                  </button>
                </div>
                <div className="mt-6">
                  <p className="eyebrow mb-2">Or share your link</p>
                  <div className="flex items-center gap-2">
                    <input
                      readOnly
                      value={link}
                      className="flex-1 bg-background border border-border px-4 py-3 text-sm outline-none truncate"
                    />
                    <button
                      onClick={() => copy("link")}
                      className="inline-flex items-center gap-2 bg-foreground text-background px-5 py-3 text-[11px] uppercase tracking-[0.22em] hover:bg-primary transition-colors shrink-0"
                    >
                      {copied === "link" ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-between flex-wrap gap-4">
                <p className="inline-flex items-center gap-2 text-sm text-primary">
                  <Users className="h-4 w-4" /> {data.referred} friend
                  {data.referred !== 1 ? "s" : ""} joined through you
                </p>
                <Link
                  to="/collection"
                  className="bg-foreground text-background px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors"
                >
                  Shop the Collection
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}
