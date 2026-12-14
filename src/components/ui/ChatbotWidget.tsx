import { useEffect, useRef, useState } from "react";

interface ChatMessage {
  from: "bot" | "user";
  text: string;
}

const CANNED_REPLIES: { match: RegExp; reply: string }[] = [
  {
    match: /ticket|buy|book|payment|pay/i,
    reply:
      "You can buy tickets from any event's detail page using the Buy Ticket button. Need anything else?",
  },
  {
    match: /refund|cancel/i,
    reply:
      "Refunds are handled by the event organiser. Try contacting them from the event page.",
  },
  {
    match: /login|password|account|sign/i,
    reply:
      "You can sign in from the Login page. Use the demo accounts shown there if you're just exploring.",
  },
  {
    match: /event|when|where|date/i,
    reply:
      "Browse everything on the Events page — you can filter by category and date there.",
  },
];

function getReply(text: string): string {
  const found = CANNED_REPLIES.find((r) => r.match.test(text));
  return (
    found?.reply ??
    "Thanks for your message! One of our virtual assistants will get back to you shortly."
  );
}

export function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      from: "bot",
      text: "Hi there! 👋 I'm Eva, your event assistant. How can I help?",
    },
  ]);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const liveRegionRef = useRef<HTMLDivElement>(null);

  // C1: Open only on explicit user action — removed auto-open timer

  // Keep the transcript scrolled to the newest message.
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  // Announce new bot messages via aria-live region (C6)
  useEffect(() => {
    if (liveRegionRef.current && open) {
      const lastBotMsg = [...messages].reverse().find((m) => m.from === "bot");
      if (lastBotMsg) {
        liveRegionRef.current.textContent = lastBotMsg.text;
      }
    }
  }, [messages, open]);

  // Move focus into chat when opened (C5)
  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  const send = () => {
    const text = draft.trim();
    if (!text) {
      return;
    }
    setMessages((prev) => [...prev, { from: "user", text }]);
    setDraft("");
    // Bot "thinks" and replies silently — no live-region announcement.
    window.setTimeout(() => {
      setMessages((prev) => [...prev, { from: "bot", text: getReply(text) }]);
    }, 700);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
    if (e.key === "Escape" && open) {
      setOpen(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-[9999]" aria-label="Eva chat support">
      {/* C4: dialog semantics */}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Eva Event Assistant chat"
          className="mb-3 flex h-96 w-80 flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
        >
          <div className="flex items-center justify-between bg-brand-500 px-4 py-3 text-white">
            <span className="text-sm font-semibold">Eva — Event Assistant</span>
            {/* C9: real button with accessible name instead of bare × glyph */}
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="cursor-pointer rounded-md p-1 text-lg leading-none text-white hover:bg-brand-600"
            >
              ×
            </button>
          </div>

          {/* C6: aria-live polite region for bot messages */}
          <div aria-live="polite" className="sr-only" ref={liveRegionRef} />

          <div
            ref={listRef}
            className="flex-1 space-y-2 overflow-y-auto px-3 py-3"
            role="log"
            aria-label="Chat messages"
          >
            {messages.map((m, i) => (
              <div
                key={i}
                className={
                  m.from === "bot"
                    // C10: higher contrast text color (slate-600 instead of slate-300)
                    ? "max-w-[80%] rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-600"
                    : "ml-auto max-w-[80%] rounded-lg bg-brand-500/90 px-3 py-2 text-sm text-white"
                }
              >
                {m.text}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 border-t border-slate-200 px-3 py-2">
            {/* C7: associated label + visible placeholder */}
            <label htmlFor="chat-input" className="sr-only">
              Type a message
            </label>
            <input
              id="chat-input"
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message…"
              className="flex-1 rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-300"
            />
            {/* C8: real button with aria-label instead of icon-only div */}
            <button
              type="button"
              onClick={send}
              aria-label="Send message"
              className="rounded-md bg-brand-500 px-3 py-2 text-white"
            >
              ➤
            </button>
          </div>
        </div>
      )}

      {/* Launcher: C2 real button instead of div+onClick */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close Eva chat" : "Open Eva chat"}
        className="ml-auto flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-brand-500 text-2xl text-white shadow-lg hover:bg-brand-600"
      >
        💬
      </button>
    </div>
  );
}
