import { useState, useRef, useEffect } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { Phone, ShieldCheck, ArrowLeft, Sparkles, MessageCircle } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { useAuth } from "@/store/auth";
import { useLoginEnabled } from "@/store/login-enabled";
import { STORE } from "@/data/brand";

export const Route = createFileRoute("/login")({
  component: LoginPage,
  head: () => ({
    meta: [
      { title: "Login, House of Nihira" },
      {
        name: "description",
        content: "Login or create your House of Nihira account with your mobile number.",
      },
    ],
  }),
});

/** Shown instead of the form while customer sign-in is paused (no SMS gateway). */
function LoginPaused() {
  const wa = `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(
    "Hello House of Nihira! I'd like some help with my account.",
  )}`;
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />
      <section className="pt-36 lg:pt-44 pb-20 lg:pb-28">
        <div className="mx-auto max-w-md px-6 lg:px-10 text-center">
          <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
            <MessageCircle className="h-6 w-6 text-primary" />
          </div>
          <p className="eyebrow-gold">My Account</p>
          <h1 className="mt-3 font-display text-4xl">Sign-in is paused</h1>
          <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
            Customer accounts are coming soon. In the meantime, our team is happy to help with
            enquiries, orders and appointments on WhatsApp. Your wishlist is saved on this device.
          </p>
          <div className="mt-8 flex flex-col gap-3">
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-foreground text-background px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors"
            >
              Message us on WhatsApp
            </a>
            <Link
              to="/collection"
              className="border border-border px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:border-foreground transition-colors"
            >
              Browse the Collection
            </Link>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}

function LoginPage() {
  const loginEnabled = useLoginEnabled();
  const { sendOtp, verify, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [devOtp, setDevOtp] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (isLoggedIn) navigate({ to: "/account" });
  }, [isLoggedIn, navigate]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn(resendIn - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{10}$/.test(phone.trim())) {
      setError("Enter a valid 10-digit mobile number");
      return;
    }
    setError("");
    setBusy(true);
    const res = await sendOtp(phone);
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? "Could not send OTP");
      return;
    }
    setDevOtp(res.devOtp ?? "");
    setStep("otp");
    setResendIn(30);
    setTimeout(() => otpRefs.current[0]?.focus(), 100);
  };

  const handleOtpChange = async (i: number, val: string) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[i] = val;
    setOtp(next);
    if (val && i < 3) otpRefs.current[i + 1]?.focus();
    if (next.every((d) => d !== "")) {
      setBusy(true);
      const res = await verify(phone, next.join(""), name);
      setBusy(false);
      if (res.ok) navigate({ to: "/account" });
      else {
        setError(res.error ?? "Incorrect OTP.");
        setOtp(["", "", "", ""]);
        otpRefs.current[0]?.focus();
      }
    }
  };

  const resend = async () => {
    const res = await sendOtp(phone);
    setDevOtp(res.devOtp ?? "");
    setResendIn(30);
    setOtp(["", "", "", ""]);
    setError("");
  };

  if (!loginEnabled) return <LoginPaused />;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="pt-36 lg:pt-44 pb-20 lg:pb-28">
        <div className="mx-auto max-w-md px-6 lg:px-10">
          <div className="text-center mb-10">
            <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
              {step === "phone" ? (
                <Phone className="h-6 w-6 text-primary" />
              ) : (
                <ShieldCheck className="h-6 w-6 text-primary" />
              )}
            </div>
            <p className="eyebrow-gold">{step === "phone" ? "Welcome" : "Verify"}</p>
            <h1 className="mt-3 font-display text-4xl">
              {step === "phone" ? "Login or Sign Up" : "Enter OTP"}
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">
              {step === "phone"
                ? "Use your mobile number, we'll send you a one-time password."
                : `We've sent a 4-digit code to +91 ${phone}`}
            </p>
          </div>

          {step === "phone" ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name (optional)"
                className="w-full bg-card border border-border px-4 py-3.5 text-sm outline-none focus:border-primary"
              />
              <div className="flex items-center border border-border focus-within:border-primary bg-card">
                <span className="px-4 text-sm text-muted-foreground border-r border-border py-3.5">
                  +91
                </span>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder="10-digit mobile number"
                  inputMode="numeric"
                  className="flex-1 bg-transparent px-4 py-3.5 text-sm outline-none"
                />
              </div>
              {error && <p className="text-xs text-destructive">{error}</p>}
              <button
                type="submit"
                disabled={busy}
                className="w-full bg-primary text-primary-foreground py-4 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {busy ? "Sending…" : "Send OTP"}
              </button>
            </form>
          ) : (
            <div className="space-y-5">
              {/* Demo OTP hint, shown only in dev (backend returns devOtp outside production) */}
              {devOtp && (
                <div className="flex items-center gap-2 justify-center bg-secondary px-4 py-2.5 text-xs text-muted-foreground">
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  Demo OTP:{" "}
                  <span className="font-medium text-primary tabular-nums tracking-widest">
                    {devOtp}
                  </span>
                </div>
              )}

              <div className="flex justify-center gap-3">
                {otp.map((d, i) => (
                  <input
                    key={i}
                    ref={(el) => {
                      otpRefs.current[i] = el;
                    }}
                    value={d}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Backspace" && !d && i > 0) otpRefs.current[i - 1]?.focus();
                    }}
                    inputMode="numeric"
                    maxLength={1}
                    className="w-14 h-16 text-center font-display text-2xl bg-card border border-border outline-none focus:border-primary"
                  />
                ))}
              </div>

              {error && <p className="text-xs text-destructive text-center">{error}</p>}

              <div className="text-center">
                {resendIn > 0 ? (
                  <p className="text-xs text-muted-foreground">Resend OTP in {resendIn}s</p>
                ) : (
                  <button onClick={resend} className="text-xs text-primary link-underline">
                    Resend OTP
                  </button>
                )}
              </div>

              <button
                onClick={() => {
                  setStep("phone");
                  setOtp(["", "", "", ""]);
                  setError("");
                }}
                className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-muted-foreground hover:text-foreground transition-colors mx-auto"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Change number
              </button>
            </div>
          )}

          <p className="mt-8 text-center text-[11px] text-muted-foreground leading-relaxed">
            By continuing you agree to our{" "}
            <Link to="/faq" className="underline underline-offset-2">
              Terms
            </Link>{" "}
            &{" "}
            <Link to="/faq" className="underline underline-offset-2">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </section>

      <Footer />
    </main>
  );
}
