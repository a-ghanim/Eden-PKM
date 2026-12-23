import { useEffect, useRef, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useReturnFocus } from "@/components/ui/dialog";
import { partLang } from "@/components/reader/lib";
import { useEden } from "@/lib/store";
import { apiRequest } from "@/lib/queryClient";
import type { ChatMessage } from "@shared/schema";

const QUESTIONS = ["What should I read next?", "What do my last few saves have in common?", "Which of these disagree with each other?"];

/** Questions about the whole library. The reader's own words are ink, Claude's are blue. */
export function ChatInterface() {
  const { isChatOpen, setIsChatOpen, chatMessages, setChatMessages, items, itemsLoaded, reloadItems } = useEden();
  const [input, setInput] = useState("");
  const [waiting, setWaiting] = useState(false);
  const [failed, setFailed] = useState<{ question: string; notice: string } | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const { remember, onCloseAutoFocus } = useReturnFocus();

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [chatMessages, waiting, failed, isChatOpen]);

  const ask = async (question: string) => {
    const content = question.trim();
    if (!content || waiting) return;
    // Without the library Claude would answer that nothing is saved.
    if (!itemsLoaded) {
      reloadItems();
      return setFailed({ question: content, notice: "Your library is still loading." });
    }
    const say = (role: ChatMessage["role"], words: string): ChatMessage => ({ id: crypto.randomUUID(), role, content: words, timestamp: Date.now() });
    const asked = [...chatMessages, say("user", content)];
    setChatMessages(asked);
    setInput("");
    setFailed(null);
    setWaiting(true);
    try {
      const response = await apiRequest("POST", "/api/chat", {
        message: content,
        items: items.map(({ id, title, summary, tags, concepts, url }) => ({ id, title, summary, tags, concepts, url })),
      });
      const { response: answer, notice } = (await response.json()) as { response?: string; notice?: string };
      if (answer) return setChatMessages([...asked, say("assistant", answer)]);
      setChatMessages(chatMessages);
      setFailed({ question: content, notice: notice ?? "That didn’t go through." });
    } catch {
      setChatMessages(chatMessages);
      setFailed({ question: content, notice: "That didn’t go through." });
    } finally {
      setWaiting(false);
      field.current?.focus();
    }
  };

  return (
    <DialogPrimitive.Root open={isChatOpen} onOpenChange={setIsChatOpen}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-scrim data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[560px] flex-col border-l border-foreground bg-background outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-right motion-reduce:animate-none"
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            field.current?.focus();
          }}
          onCloseAutoFocus={onCloseAutoFocus}
        >
          {remember}
          <header className="flex items-start justify-between gap-4 px-6 pb-5 pt-6">
            <div>
              <DialogPrimitive.Title className="subtitle">Ask your library</DialogPrimitive.Title>
              <DialogPrimitive.Description className="mt-1 text-[16px] text-quiet">Claude answers from what you saved.</DialogPrimitive.Description>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setIsChatOpen(false)} aria-label="Close" data-testid="button-chat-close">
              <X />
            </Button>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto border-t border-rule px-6 py-6" tabIndex={0} role="log" aria-label="Conversation" aria-busy={waiting}>
            {chatMessages.length === 0 && !failed && (
              <ul className="space-y-1">
                {QUESTIONS.map((question) => (
                  <li key={question}>
                    <button type="button" className="link min-h-11 text-start text-[17px]" onClick={() => ask(question)}>
                      {question}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="space-y-5">
              {chatMessages.map((message) =>
                message.role === "user" ? (
                  <p key={message.id} dir="auto" lang={partLang(message.content)} className="ms-auto w-fit max-w-[85%] whitespace-pre-wrap border border-rule-strong px-4 py-2.5 text-[16px] font-medium">
                    {message.content}
                  </p>
                ) : (
                  <p key={message.id} dir="auto" lang={partLang(message.content)} className="whitespace-pre-wrap border-s-2 border-claude bg-claude/10 px-4 py-3 text-[16px] leading-relaxed text-claude">
                    {message.content}
                  </p>
                ),
              )}
              {waiting && <p className="text-[16px] text-claude motion-safe:animate-pulse">Claude is looking through your saves…</p>}
              {failed && (
                <p role="alert" className="text-[16px]">
                  {failed.notice}{" "}
                  <button type="button" className="link" onClick={() => ask(failed.question)}>
                    Ask it again
                  </button>
                </p>
              )}
            </div>
            <div ref={end} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void ask(input);
            }}
            className="flex gap-3 border-t border-rule px-6 py-5"
          >
            <Input ref={field} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about anything you saved" aria-label="Your question" data-testid="input-chat" />
            <Button type="submit" size="lg" disabled={!input.trim() || waiting} data-testid="button-chat-send">
              Ask
            </Button>
          </form>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
