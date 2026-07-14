"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Bot, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

type Message = { role: "user" | "assistant"; content: string };

const SUGGESTED = [
  "How many flights were delayed today at EBB?",
  "Top 3 routes by passenger volume this week",
  "What's the current weather impact on African aviation?",
];

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(text: string) {
    if (!text.trim() || loading) return;

    const userMsg: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    const assistantMsg: Message = { role: "assistant", content: "" };
    setMessages((prev) => [...prev, assistantMsg]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });

      if (!res.ok) {
        const err = await res.text();
        setMessages((prev) => [
          ...prev.slice(0, -1),
          { role: "assistant", content: err || "Error processing request" },
        ]);
        return;
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          setMessages((prev) => {
            const last = prev[prev.length - 1];
            return [
              ...prev.slice(0, -1),
              {
                role: "assistant",
                content: (last?.content ?? "") + chunk,
              },
            ];
          });
        }
      }
    } catch {
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { role: "assistant", content: "Failed to connect to AI assistant." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-3 sm:px-4 py-4 sm:py-8 flex flex-col h-[calc(100svh-3.5rem)] sm:h-[calc(100svh-4rem)]">
      <div className="mb-4 sm:mb-6 shrink-0 animate-fade-up">
        <h1 className="font-display text-3xl sm:text-4xl">AI Ops Assistant</h1>
        <span className="section-rule" />
        <p className="text-sm sm:text-base text-muted-foreground mt-2">
          Ask questions about flights, delays, and station performance
        </p>
      </div>

      {messages.length === 0 && (
        <div className="flex flex-col gap-2 mb-4 shrink-0">
          {SUGGESTED.map((prompt) => (
            <button
              key={prompt}
              onClick={() => sendMessage(prompt)}
              className="rounded-md border border-l-4 border-l-signal px-3 sm:px-4 py-2.5 text-left text-sm hover:bg-signal/10 transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      <ScrollArea className="flex-1 min-h-0 rounded-xl border bg-surface p-3 sm:p-4 mb-3 sm:mb-4">
        <div className="space-y-4">
          {messages.length === 0 && (
            <div className="text-center text-muted-foreground py-10 sm:py-12">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-signal/15 text-signal">
                <Bot className="h-7 w-7" />
              </div>
              <p className="text-sm sm:text-base">Start a conversation about ground operations</p>
            </div>
          )}
          {messages.map((msg, i) => (
            <div
              key={i}
              className={cn("flex gap-2 sm:gap-3", msg.role === "user" ? "justify-end" : "justify-start")}
            >
              {msg.role === "assistant" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-signal">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div
                className={cn(
                  "rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 max-w-[85%] sm:max-w-[80%] text-sm whitespace-pre-wrap wrap-break-word",
                  msg.role === "user"
                    ? "bg-signal text-signal-fg"
                    : "bg-muted border border-mist/80"
                )}
              >
                {msg.content ||
                  (loading && i === messages.length - 1 ? (
                    <span className="inline-flex gap-1 items-center py-0.5" aria-label="Thinking">
                      <span className="h-1.5 w-1.5 rounded-full bg-signal animate-pulse" />
                      <span className="h-1.5 w-1.5 rounded-full bg-signal animate-pulse [animation-delay:150ms]" />
                      <span className="h-1.5 w-1.5 rounded-full bg-signal animate-pulse [animation-delay:300ms]" />
                    </span>
                  ) : (
                    ""
                  ))}
              </div>
              {msg.role === "user" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-alert text-alert-fg">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex gap-2 shrink-0 pb-[env(safe-area-inset-bottom)]"
      >
        <input
          className="flex-1 min-w-0 rounded-lg border border-input bg-surface px-3 sm:px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-signal"
          placeholder="Ask about flights, delays, analytics..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
        />
        <Button type="submit" disabled={loading || !input.trim()} className="shrink-0 h-auto px-3 sm:px-4" aria-label="Send">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
