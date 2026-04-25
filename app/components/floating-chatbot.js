"use client";

import { MessageCircle, Send, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

const STORAGE_KEY = "jaruratcare_chat_history_v1";

const starterMessages = [
  {
    id: "welcome",
    role: "assistant",
    text: "Hi - I'm Jarurat Care's assistant. Ask me about requesting patient help, volunteering, or admin access.",
  },
];

function parseStoredMessages(rawValue) {
  if (!rawValue) {
    return null;
  }

  try {
    const parsed = JSON.parse(rawValue);
    if (!Array.isArray(parsed) || !parsed.length) {
      return null;
    }

    const normalized = parsed
      .filter((msg) => msg?.text && typeof msg.text === "string")
      .slice(-30)
      .map((msg) => ({
        id: typeof msg.id === "string" ? msg.id : `msg-${Date.now()}`,
        role: msg.role === "user" ? "user" : "assistant",
        text: msg.text,
      }));

    return normalized.length ? normalized : null;
  } catch {
    return null;
  }
}

export default function FloatingChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState(starterMessages);
  const [isTyping, setIsTyping] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const endOfMessagesRef = useRef(null);

  const canSend = useMemo(() => input.trim().length > 0 && !isTyping, [input, isTyping]);

  useEffect(() => {
    // Keep server + first client render identical (avoid hydration mismatch),
    // then hydrate message history after mount.
    const stored = parseStoredMessages(sessionStorage.getItem(STORAGE_KEY));
    if (stored) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMessages(stored);
    }
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // ignore
    }
  }, [messages]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping, isOpen]);

  const handleSend = async () => {
    const value = input.trim();
    if (!value || isTyping) {
      return;
    }

    const userMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: value,
    };

    const nextConversation = [...messages, userMessage];

    setMessages(nextConversation);
    setInput("");
    setIsTyping(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: nextConversation.map((msg) => ({
            role: msg.role,
            text: msg.text,
          })),
        }),
      });

      const payload = await response.json();

      if (!response.ok || !payload?.success || typeof payload?.reply !== "string") {
        throw new Error(payload?.error || "Unable to respond right now.");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: "assistant",
          text: payload.reply,
        },
      ]);
    } catch (error) {
      setErrorMessage(error?.message || "Something went wrong.");
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: "assistant",
          text: "Sorry — I couldn’t respond just now. Please try again in a moment.",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleInputKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="fixed right-4 bottom-4 z-50 sm:right-6 sm:bottom-6">
      <div
        className={`glass-card mb-4 w-[min(92vw,22rem)] origin-bottom-right overflow-hidden bg-gray-900/75 backdrop-blur-2xl transition-all duration-300 ${
          isOpen
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none translate-y-3 scale-95 opacity-0"
        }`}
      >
        <header className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <h2 className="text-sm font-semibold text-white">Healthcare Assistant</h2>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="btn-icon h-8 w-8 rounded-md text-gray-300 hover:bg-white/10 hover:text-white"
            aria-label="Close chat"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="scrollbar-none max-h-80 space-y-3 overflow-y-auto overscroll-contain px-4 py-4">
          {errorMessage ? (
            <div className="rounded-xl border border-red-300/35 bg-red-500/10 px-3 py-2 text-xs text-red-100">
              {errorMessage}
            </div>
          ) : null}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <p
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-6 ${
                  message.role === "user"
                    ? "bg-linear-to-r from-blue-500 to-cyan-400 text-gray-900"
                    : "bg-white/10 text-gray-100"
                }`}
              >
                {message.text}
              </p>
            </div>
          ))}

          {isTyping ? (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-white/10 px-3.5 py-2.5 text-sm text-gray-200">
                <span className="animate-pulse">Assistant is typing...</span>
              </div>
            </div>
          ) : null}

          <div ref={endOfMessagesRef} />
        </div>

        <div className="border-t border-white/10 p-3">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Type your message..."
              className="input-base px-3 py-2.5"
            />
            <button
              type="button"
              onClick={handleSend}
              disabled={!canSend}
              className="btn-primary h-10 w-10 shrink-0 px-0"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="btn-primary inline-flex h-12 w-12 rounded-full border border-cyan-300/35 px-0 shadow-xl shadow-cyan-500/25 hover:shadow-cyan-400/45"
        aria-label={isOpen ? "Close healthcare assistant chat" : "Open healthcare assistant chat"}
      >
        <MessageCircle className="h-6 w-6" />
      </button>
    </div>
  );
}
