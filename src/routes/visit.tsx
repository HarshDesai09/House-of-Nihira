/**
 * /visit — store locations + contact page.
 */
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Phone, Mail, Clock, ChevronLeft, ChevronRight, Check } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { BRAND, STORE } from "@/data/brand";
import workshop from "@/assets/atelier-workshop.jpg";

const TIME_SLOTS = [
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "1:00 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
  "5:00 PM",
  "6:00 PM",
];

function AppointmentForm() {
  const [step, setStep] = useState<"date" | "time" | "details" | "done">("date");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [calMonth, setCalMonth] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return d;
  });
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    message: "",
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return { firstDay, daysInMonth };
  };

  const { firstDay, daysInMonth } = getDaysInMonth(calMonth);
  const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  const MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep("done");
  };

  if (step === "done") {
    return (
      <div className="bg-secondary/40 p-8 lg:p-10 flex flex-col items-center text-center gap-4">
        <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center">
          <Check className="h-6 w-6 text-primary" />
        </div>
        <p className="eyebrow">Appointment Requested</p>
        <h3 className="font-display text-3xl">We'll confirm shortly.</h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          {selectedDate?.toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}{" "}
          at {selectedTime}.
          <br />
          We'll email {form.email} to confirm your private viewing.
        </p>
        <button
          onClick={() => {
            setStep("date");
            setSelectedDate(null);
            setSelectedTime(null);
          }}
          className="mt-4 link-underline text-[11px] uppercase tracking-[0.24em] text-muted-foreground"
        >
          Book another
        </button>
      </div>
    );
  }

  return (
    <div className="bg-secondary/40 p-8 lg:p-10 space-y-6">
      <div>
        <p className="eyebrow">Make an Appointment</p>
        <h3 className="font-display text-3xl">Private viewing</h3>
        <p className="text-sm text-muted-foreground mt-2">
          Reserve a one-on-one consultation with our atelier team.
        </p>
      </div>

      {/* Step indicators */}
      <div className="flex gap-2">
        {(["date", "time", "details"] as const).map((s, i) => (
          <div
            key={s}
            className={`flex-1 h-1 transition-colors ${step === s || (s === "date" && selectedDate) || (s === "time" && selectedTime) ? "bg-primary" : "bg-border"}`}
          />
        ))}
      </div>

      {step === "date" && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() =>
                setCalMonth((m) => {
                  const d = new Date(m);
                  d.setMonth(d.getMonth() - 1);
                  return d;
                })
              }
              aria-label="Previous month"
              className="p-1 hover:text-primary transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <p className="text-sm font-medium">
              {MONTHS[calMonth.getMonth()]} {calMonth.getFullYear()}
            </p>
            <button
              onClick={() =>
                setCalMonth((m) => {
                  const d = new Date(m);
                  d.setMonth(d.getMonth() + 1);
                  return d;
                })
              }
              aria-label="Next month"
              className="p-1 hover:text-primary transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center">
            {DAYS.map((d) => (
              <div
                key={d}
                className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground py-1"
              >
                {d}
              </div>
            ))}
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`e${i}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const date = new Date(calMonth.getFullYear(), calMonth.getMonth(), day);
              const isPast = date < today;
              const isSunday = date.getDay() === 0;
              const isSelected = selectedDate?.toDateString() === date.toDateString();
              const disabled = isPast || isSunday;
              return (
                <button
                  key={day}
                  disabled={disabled}
                  onClick={() => {
                    setSelectedDate(date);
                    setStep("time");
                  }}
                  className={`py-2 text-sm transition-colors ${isSelected ? "bg-primary text-primary-foreground" : disabled ? "text-muted-foreground/40 cursor-not-allowed" : "hover:bg-foreground hover:text-background"}`}
                >
                  {day}
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-[10px] text-muted-foreground">
            Sundays closed. Select any available date.
          </p>
        </div>
      )}

      {step === "time" && selectedDate && (
        <div>
          <p className="text-sm font-medium mb-4">
            {selectedDate.toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </p>
          <div className="grid grid-cols-3 gap-2">
            {TIME_SLOTS.map((t) => (
              <button
                key={t}
                onClick={() => {
                  setSelectedTime(t);
                  setStep("details");
                }}
                className={`py-2.5 text-sm border transition-colors ${selectedTime === t ? "bg-foreground text-background border-foreground" : "border-border hover:border-foreground"}`}
              >
                {t}
              </button>
            ))}
          </div>
          <button
            onClick={() => setStep("date")}
            className="mt-4 text-[11px] uppercase tracking-[0.24em] text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Change date
          </button>
        </div>
      )}

      {step === "details" && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {selectedDate?.toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}{" "}
            at {selectedTime}
          </p>
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              value={form.firstName}
              onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
              placeholder="First name"
              className="bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground"
            />
            <input
              required
              value={form.lastName}
              onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
              placeholder="Last name"
              className="bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground"
            />
          </div>
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            placeholder="Email"
            className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground"
          />
          <input
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            placeholder="Phone (optional)"
            className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground"
          />
          <textarea
            value={form.message}
            onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
            rows={3}
            placeholder="Tell us what you're looking for…"
            className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground resize-none"
          />
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setStep("time")}
              className="border border-border px-5 py-3 text-[11px] uppercase tracking-[0.24em] hover:border-foreground transition-colors text-muted-foreground"
            >
              Back
            </button>
            <button
              type="submit"
              className="flex-1 bg-foreground text-background py-3 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors duration-500"
            >
              Confirm Appointment
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export const Route = createFileRoute("/visit")({
  component: VisitPage,
  head: () => ({
    meta: [
      { title: `Visit Our Store — ${BRAND.name}` },
      {
        name: "description",
        content: `Visit ${BRAND.name} at ${STORE.addressLine1}, ${STORE.addressLine2}.`,
      },
      { property: "og:image", content: workshop },
    ],
  }),
});

function VisitPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      {/* Hero */}
      <section className="relative h-[60vh] min-h-[460px] overflow-hidden">
        <img
          src={workshop}
          alt="The House of Nihira atelier"
          className="absolute inset-0 h-full w-full object-cover animate-ken-burns"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/70" />
        <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10 h-full flex flex-col justify-end pb-16 text-ivory">
          <p className="eyebrow text-ivory/80">{STORE.city}</p>
          <h1 className="mt-4 font-display text-5xl lg:text-7xl text-balance max-w-3xl">
            Visit our <em className="text-gold not-italic font-light">showroom</em>.
          </h1>
        </div>
      </section>

      {/* Info */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 grid lg:grid-cols-2 gap-12 lg:gap-20">
          <div>
            <p className="eyebrow">{BRAND.name}</p>
            <h2 className="mt-4 font-display text-4xl lg:text-5xl">Secunderabad</h2>
            <p className="mt-5 text-muted-foreground leading-relaxed max-w-md">
              Visit our showroom at Pot Market, near Monda Market — where every piece is sized, set
              and wrapped by hand. Walk-ins welcome, or book a private appointment below.
            </p>

            <ul className="mt-10 space-y-6">
              <li className="flex items-start gap-4">
                <MapPin className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm">{STORE.addressLine1}</p>
                  <p className="text-sm">{STORE.addressLine2}</p>
                  <p className="text-sm text-muted-foreground">{STORE.country}</p>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(STORE.mapQuery)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block text-[11px] uppercase tracking-[0.24em] text-primary link-underline"
                  >
                    Get directions →
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <Clock className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm">{STORE.hoursStore}</p>
                  <ul className="mt-2 text-xs text-muted-foreground space-y-1">
                    {STORE.hoursContact.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <Phone className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <a href={STORE.phoneHref} className="text-sm hover:text-primary transition-colors">
                  {STORE.phone}
                </a>
              </li>
              <li className="flex items-start gap-4">
                <Mail className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <a
                  href={`mailto:${STORE.email}`}
                  className="text-sm hover:text-primary transition-colors break-all"
                >
                  {STORE.email}
                </a>
              </li>
            </ul>
          </div>

          {/* Appointment form with date/time picker */}
          <AppointmentForm />
        </div>
      </section>

      {/* Map */}
      <section className="pb-20 lg:pb-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="aspect-[16/9] sm:aspect-[21/9] w-full overflow-hidden border border-border bg-secondary/40">
            <iframe
              title={`${BRAND.name} — ${STORE.city}`}
              src={`https://maps.google.com/maps?q=${encodeURIComponent(STORE.mapQuery)}&output=embed`}
              className="h-full w-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
