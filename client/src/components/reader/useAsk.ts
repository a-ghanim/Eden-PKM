import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";

export type AskStatus = "streaming" | "done" | "cut" | "stopped" | "refused" | "busy" | "limit" | "no_ai" | "failed";

export interface AskTurn {
  id: number;
  question: string;
  passage?: string;
  answer: string;
  status: AskStatus;
}

const STATUS_KEY = ["/api/ai/status"];
/** The server's limits: a longer passage or earlier answer is sent cut to these. */
export const MAX_QUESTION = 1000;
const MAX_PASSAGE = 4000;
const MAX_ANSWER = 12000;
/** As many earlier turns as the server takes, so a follow-up can refer back. */
const HISTORY_TURNS = 6;

/**
 * Ask about the open article: one thread per visit. Each answer streams in line by line
 * (newline-delimited JSON from the server) and can be retried.
 */
export function useAsk(itemId: string) {
  const status = useQuery<{ connected: boolean }>({ queryKey: STATUS_KEY, staleTime: 60_000 });
  const [turns, setTurns] = useState<AskTurn[]>([]);
  const turnsRef = useRef(turns);
  turnsRef.current = turns;
  const abortRef = useRef<AbortController | null>(null);
  const nextId = useRef(1);
  // The turn started last, so the screen-reader line reads that one's end.
  const [activeId, setActiveId] = useState<number | null>(null);
  // The question being typed lives here with the thread, so closing the panel keeps it.
  const [draft, setDraft] = useState("");

  // Leaving the article stops the answer that's still coming.
  useEffect(() => () => abortRef.current?.abort(), []);

  const run = useCallback(
    async (id: number, question: string, passage: string | undefined, history: AskTurn[]) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const update = (patch: Partial<AskTurn> | ((turn: AskTurn) => Partial<AskTurn>)) =>
        setTurns((all) =>
          all.map((turn) => (turn.id === id ? { ...turn, ...(typeof patch === "function" ? patch(turn) : patch) } : turn)),
        );

      try {
        const res = await fetch(`/api/items/${encodeURIComponent(itemId)}/ask`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: question.slice(0, MAX_QUESTION),
            passage: passage?.slice(0, MAX_PASSAGE),
            history: history.map(({ question: q, passage: p, answer }) => ({
              question: q.slice(0, MAX_QUESTION),
              passage: p?.slice(0, MAX_PASSAGE),
              answer: answer.slice(0, MAX_ANSWER),
            })),
          }),
          signal: controller.signal,
        });
        if (!res.ok || !res.body) {
          const body = await res.json().catch(() => ({}));
          const error = body?.error;
          if (error === "no_ai") queryClient.setQueryData(STATUS_KEY, { connected: false });
          update({
            status:
              error === "limit" ? "limit" : res.status === 429 || error === "busy" ? "busy" : error === "no_ai" ? "no_ai" : "failed",
          });
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let ended = false;
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let newline: number;
          while ((newline = buffer.indexOf("\n")) >= 0) {
            const line = buffer.slice(0, newline).trim();
            buffer = buffer.slice(newline + 1);
            if (!line) continue;
            const event = JSON.parse(line);
            if (typeof event.t === "string") {
              update((turn) => ({ answer: turn.answer + event.t }));
            } else if (event.done) {
              ended = true;
              // An answer with no text is a failure, not a finished answer.
              update((turn) => ({ status: !turn.answer ? "failed" : event.cut ? "cut" : "done" }));
            } else if (event.error) {
              ended = true;
              if (event.error === "no_ai") queryClient.setQueryData(STATUS_KEY, { connected: false });
              // A declined answer is dropped, even the part that already arrived.
              if (event.error === "refused") {
                update({ status: "refused", answer: "" });
                setDraft((current) => current || question);
              } else {
                update({ status: event.error });
              }
            }
          }
        }
        // A stream that dropped keeps what arrived and says it stopped.
        if (!ended) update((turn) => ({ status: turn.answer ? "stopped" : "failed" }));
      } catch {
        if (!controller.signal.aborted) update({ status: "failed" });
      }
    },
    [itemId],
  );

  const answered = (upTo: AskTurn[]) =>
    upTo.filter((turn) => (turn.status === "done" || turn.status === "cut") && turn.answer).slice(-HISTORY_TURNS);

  const ask = useCallback(
    (question: string, passage?: string) => {
      const id = nextId.current++;
      const history = answered(turnsRef.current);
      setTurns((all) => [...all, { id, question, passage, answer: "", status: "streaming" }]);
      setActiveId(id);
      void run(id, question, passage, history);
    },
    [run],
  );

  const retry = useCallback(
    (id: number) => {
      const index = turnsRef.current.findIndex((turn) => turn.id === id);
      if (index < 0) return;
      const turn = turnsRef.current[index];
      const history = answered(turnsRef.current.slice(0, index));
      setTurns((all) => all.map((t) => (t.id === id ? { ...t, answer: "", status: "streaming" } : t)));
      setActiveId(id);
      void run(id, turn.question, turn.passage, history);
    },
    [run],
  );

  return {
    /** Only a reply that says "not connected" turns Ask off; if the check itself fails, asking is still tried. */
    connected: status.data ? status.data.connected : true,
    checking: status.isLoading,
    turns,
    activeId,
    draft,
    setDraft,
    busy: turns.some((turn) => turn.status === "streaming"),
    ask,
    retry,
  };
}

export type AskController = ReturnType<typeof useAsk>;
