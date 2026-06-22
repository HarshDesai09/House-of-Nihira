import { MapPin, Phone, Mail, Clock, MessageCircle } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { BRAND, STORE } from "@/data/brand";
import workshop from "@/assets/atelier-workshop.jpg";

export function VisitStore() {
  return (
    <section
      className="relative py-24 lg:py-32 overflow-hidden"
      style={{ backgroundColor: "#0A120D" }}
    >
      <div className="absolute inset-0 opacity-25">
        <img src={workshop} alt="" className="h-full w-full object-cover" />
      </div>
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to right, rgba(10,18,13,0.96) 0%, rgba(10,18,13,0.80) 55%, rgba(10,18,13,0.60) 100%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10 grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
        <div>
          <p className="font-sans text-[10px] tracking-[0.42em] uppercase text-[#B8960C] mb-5">
            {STORE.city}
          </p>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.05] text-balance text-[#F0EDE8]">
            Visit Our <em className="not-italic font-normal text-gradient-gold">Atelier</em>
          </h2>
          <p className="mt-5 text-[#F0EDE8]/55 leading-relaxed max-w-md">
            Experience our jewellery in person. Touch the stones, feel the weight, wear the pieces —
            our team will guide you to the jewel that speaks to you.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/visit"
              className="bg-primary text-primary-foreground px-8 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:bg-[#2D6A4F] transition-colors duration-500"
            >
              Book a Viewing
            </Link>
            <a
              href={`https://wa.me/${STORE.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 border border-[#B8960C]/40 text-[#B8960C] px-8 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:bg-[#B8960C] hover:text-white transition-all duration-500"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp
            </a>
          </div>
        </div>

        <ul className="space-y-6">
          {[
            {
              Icon: MapPin,
              content: (
                <>
                  <p className="text-sm text-[#F0EDE8]">{BRAND.name}</p>
                  <p className="text-sm text-[#F0EDE8]/65 mt-0.5">{STORE.addressLine1}</p>
                  <p className="text-sm text-[#F0EDE8]/65">{STORE.addressLine2}</p>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(STORE.mapQuery)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-block text-[11px] uppercase tracking-[0.24em] text-gold link-underline"
                  >
                    Get directions →
                  </a>
                </>
              ),
            },
            {
              Icon: Clock,
              content: (
                <>
                  <p className="text-sm text-[#F0EDE8]">{STORE.hoursStore}</p>
                  <ul className="mt-1 space-y-0.5">
                    {STORE.hoursContact.map((h) => (
                      <li key={h} className="text-xs text-[#F0EDE8]/45">
                        {h}
                      </li>
                    ))}
                  </ul>
                </>
              ),
            },
            {
              Icon: Phone,
              content: (
                <a
                  href={STORE.phoneHref}
                  className="text-sm text-[#F0EDE8]/75 hover:text-[#B8960C] transition-colors"
                >
                  {STORE.phone}
                </a>
              ),
            },
            {
              Icon: Mail,
              content: (
                <a
                  href={`mailto:${STORE.email}`}
                  className="text-sm text-[#F0EDE8]/75 hover:text-[#B8960C] transition-colors break-all"
                >
                  {STORE.email}
                </a>
              ),
            },
          ].map(({ Icon, content }, i) => (
            <li key={i} className="flex items-start gap-4">
              <Icon className="h-4 w-4 text-[#B8960C] mt-1 shrink-0" />
              <div>{content}</div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
