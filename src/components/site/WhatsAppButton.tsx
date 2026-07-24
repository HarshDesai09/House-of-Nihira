import { MessageCircle } from "lucide-react";
import { STORE } from "@/data/brand";

const WA_NUMBER = STORE.whatsapp;
const WA_MESSAGE = encodeURIComponent(
  "Hello House of Nihira! I am interested in your jewellery collection and would love to know more.",
);

export function WhatsAppButton() {
  return (
    <a
      href={`https://wa.me/${WA_NUMBER}?text=${WA_MESSAGE}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with House of Nihira on WhatsApp"
      className="fixed bottom-6 right-6 z-[79] flex items-center gap-2.5 bg-[#0A120D] text-gold px-4 py-3 shadow-luxe ring-1 ring-gold/25 hover:bg-[#152018] transition-colors duration-300 group"
    >
      <MessageCircle className="h-5 w-5 shrink-0" />
      <span className="text-[10px] uppercase tracking-[0.2em] font-medium hidden sm:block">
        Chat with us
      </span>
    </a>
  );
}
