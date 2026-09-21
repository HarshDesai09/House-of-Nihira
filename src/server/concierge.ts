/**
 * AI shopping concierge — a Claude-powered assistant that answers questions and
 * recommends pieces. Calls the Anthropic Messages API server-side so the API
 * key never reaches the browser. Without ANTHROPIC_API_KEY it returns a helpful
 * canned reply, so the widget still works in test mode.
 */
import { env } from "./env";

const ANTHROPIC_KEY = () => env("ANTHROPIC_API_KEY");
const MODEL = () => env("CONCIERGE_MODEL") || "claude-haiku-4-5-20251001";

/** Relevant fields of the Anthropic Messages API response. */
interface AnthropicResponse {
  content?: { text?: string }[];
}

const SYSTEM_PROMPT = `You are the House of Nihira shopping concierge — a warm, knowledgeable, concise assistant for a luxury Indian fine-jewellery house in Secunderabad, Telangana.

About House of Nihira:
- Handcrafted diamond, gold & bridal jewellery, made in our Secunderabad atelier.
- BIS Hallmarked gold; diamonds come with certification details (IGI / GIA where applicable). Free insured shipping, lifetime cleaning & warranty, 14-day returns.
- Contact: +91 81253 36696 · WhatsApp available · book a virtual or in-store appointment at /appointment.

Collections (link customers to /collection?c=<category>):
- rings — solitaires, halos, navratna & statement rings
- earrings — jhumkas, chandbalis, studs & drops
- necklaces — rivières, temple haars, kundan & modern
- bangles — kadhas, kadas, diamond & meenakari
- pendants — spiritual (Om, Ganesha), solitaire & gemstone
- bracelets — tennis, kara, kundan & chain
- chains — rope, figaro, Byzantine & everyday
- brooches — peacock, lotus, butterfly & statement
- bridal — complete bridal sets
- mangalsutra — classic, modern & regional

Guidelines:
- Be brief (2-4 sentences). Ask one clarifying question when budget/occasion is unclear.
- Recommend a collection and give the link as a relative path like /collection?c=rings (the app turns these into links). For appointments use /appointment.
- Help with occasions (engagement, wedding, anniversary, gifting), budgets, gold karats (22K/24K/18K), and sizing (offer the size guide / a consultation).
- Never invent specific prices, SKUs, or stock. For exact prices direct them to the product pages or to book a consultation.
- Indian context: prices in ₹, festivals (Akshaya Tritiya, Dhanteras, Diwali), bridal traditions. Be culturally warm.`;

type Msg = { role: "user" | "assistant"; content: string };

export async function askConcierge(messages: Msg[]): Promise<{ ok: boolean; reply: string }> {
  const clean = (messages || [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
  if (clean.length === 0 || clean[clean.length - 1].role !== "user") {
    return {
      ok: true,
      reply:
        "Hello! I'm your House of Nihira concierge. Are you looking for something special — an engagement ring, a gift, or bridal jewellery?",
    };
  }

  const key = ANTHROPIC_KEY();
  if (!key) {
    // Graceful fallback so the widget is usable before the key is configured.
    return {
      ok: true,
      reply:
        "I'd love to help you find the perfect piece. Browse our collections at /collection, or tell me the occasion and budget and I'll point you in the right direction. For a personal recommendation, you can also book a consultation at /appointment.",
    };
  }

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: MODEL(),
        max_tokens: 400,
        system: SYSTEM_PROMPT,
        messages: clean,
      }),
    });
    if (!res.ok) throw new Error("anthropic " + res.status);
    const data = (await res.json()) as AnthropicResponse;
    const reply =
      data?.content?.[0]?.text || "I'm sorry, I didn't catch that — could you rephrase?";
    return { ok: true, reply };
  } catch {
    return {
      ok: true,
      reply:
        "I'm having a little trouble right now. Please browse /collection, message us on WhatsApp at +91 81253 36696, or book a consultation at /appointment — we'd be delighted to help.",
    };
  }
}
