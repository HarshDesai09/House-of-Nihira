import { useEffect, useRef, useState } from "react";
import { Sparkles, X, Send } from "lucide-react";
import { conciergeFn } from "@/rpc";

interface Msg {
  role: "user" | "assistant";
  content: string;
}

const WELCOME =
  "Namaste! I'm your House of Nihira concierge ✨ Tell me the occasion and budget — an engagement ring, a gift, bridal sets — and I'll guide you to the perfect piece.";

// Turn relative paths in a reply (/shop?c=rings, /appointment) into links.
function renderReply(text: string) {
  const parts = text.split(/(\/[a-z][a-z0-9?=&._-]*)/gi);
  return parts.map((p, i) => {
    if (/^\/[a-z]/i.test(p)) {
      return (
        <a key={i} href={p} className="text-primary underline underline-offset-2 hover:opacity-80">
          {p}
        </a>
      );
    }
    return <span key={i}>{p}</span>;
  });
}

export function Concierge() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([{ role: "assistant", content: WELCOME }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  const send = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    setInput("");
    setBusy(true);
    try {
      const res = (await conciergeFn({
        data: { messages: next.filter((m) => m.content !== WELCOME) },
      })) as any;
      setMessages((m) => [...m, { role: "assistant", content: res.reply }]);
    } catch {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content:
            "I'm having trouble right now — please try again, or WhatsApp us at +91 88855 90577.",
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  const QUICK = ["Engagement ring under ₹1,00,000", "Gift for my mother", "Bridal set ideas"];

  return (
    <>
      {/* Launcher */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label="Open shopping concierge"
          className="fixed bottom-6 left-6 z-[79] inline-flex items-center gap-2.5 bg-primary text-primary-foreground px-4 py-3 shadow-luxe hover:opacity-90 transition-opacity duration-300"
        >
          <Sparkles className="h-5 w-5" />
          <span className="text-[11px] uppercase tracking-[0.22em] hidden sm:inline">
            Concierge
          </span>
        </button>
      )}

      {/* Panel */}
      {open && (
        <div className="fixed bottom-6 left-6 right-6 sm:right-auto z-[90] w-auto sm:w-[380px] max-w-[calc(100vw-3rem)] bg-background border border-border shadow-luxe flex flex-col h-[70vh] sm:h-[520px]">
          <div className="flex items-center justify-between px-5 py-4 bg-primary text-primary-foreground">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-gold" />
              <div>
                <p className="font-display text-base leading-none">Concierge</p>
                <p className="text-[10px] uppercase tracking-[0.2em] opacity-70 mt-1">
                  House of Nihira
                </p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3 no-scrollbar">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 text-sm leading-relaxed ${
                    m.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-foreground"
                  }`}
                >
                  {m.role === "assistant" ? renderReply(m.content) : m.content}
                </div>
              </div>
            ))}
            {busy && (
              <div className="flex justify-start">
                <div className="bg-secondary text-muted-foreground px-3.5 py-2.5 text-sm">…</div>
              </div>
            )}
            {messages.length <= 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {QUICK.map((q) => (
                  <button
                    key={q}
                    onClick={() => {
                      setInput(q);
                      setTimeout(() => send(), 0);
                    }}
                    className="text-[11px] border border-border px-3 py-1.5 hover:border-primary hover:text-primary transition-colors text-muted-foreground"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={send} className="flex items-center gap-2 p-3 border-t border-border">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about a piece, occasion or budget…"
              className="flex-1 bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="Send"
              className="bg-primary text-primary-foreground p-2.5 hover:opacity-90 disabled:opacity-40 transition-opacity"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
