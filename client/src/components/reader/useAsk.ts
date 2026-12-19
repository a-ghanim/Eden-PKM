import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";

/** "stopped" is a stream that dropped; "cancelled" is the reader pressing Stop. */
export type AskStatus = "streaming" | "done" | "cut" | "stopped" | "cancelled" | "refused" | "busy" | "limit" | "no_ai" | "failed";

export interface AskTurn {
  id: number;
  question: string;
  passage?: string;
  answer: string;
  status: AskStatus;
  /** While Ask again is running: the answer it replaces, kept on screen until the first new text arrives. */
  previous?: { answer: string; status: "done" | "cut" };
  /** Ask again ended with no new text: the old answer is back, and this is how the new run ended. */
  failure?: AskStatus;
}

/** A re-run that ends with no text gives the old answer back; one that has text no longer needs it. */
function settle(turn: AskTurn): AskTurn {
  if (!turn.previous) return turn;
  if (turn.answer) return { ...turn, previous: undefined };
  if (turn.status === "streaming") return turn;
  const { answer, status } = turn.previous;
  return { ...turn, answer, status, previous: undefined, failure: turn.status };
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

  /** A turn still streaming becomes cancelled, with the text that already arrived; any other status stays. */
  const markCancelled = useCallback(
    (id?: number) =>
      setTurns((all) =>
        all.map((turn) => (turn.status === "streaming" && (id === undefined || turn.id === id) ? settle({ ...turn, status: "cancelled" }) : turn)),
      ),
    [],
  );

  const run = useCallback(
    async (id: number, question: string, passage: string | undefined, history: AskTurn[]) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      // Whatever this request was aborted for, nothing it was still going to say lands afterwards.
      const update = (patch: Partial<AskTurn> | ((turn: AskTurn) => Partial<AskTurn>)) => {
        if (controller.signal.aborted) return;
        setTurns((all) =>
          all.map((turn) => (turn.id === id ? settle({ ...turn, ...(typeof patch === "function" ? patch(turn) : patch) }) : turn)),
        );
      };
      // An earlier answer this request cut off is marked as stopped, never left streaming.
      setTurns((all) => all.map((turn) => (turn.id !== id && turn.status === "streaming" ? settle({ ...turn, status: "cancelled" }) : turn)));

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
        // A line that didn't parse, or a connection that broke, after text arrived keeps that text.
        if (!controller.signal.aborted) update((turn) => ({ status: turn.answer ? "stopped" : "failed" }));
        else if (abortRef.current === controller) markCancelled(id);
      }
    },
    [itemId, markCancelled],
  );

  /** Stops the answer that is coming and keeps what arrived. */
  const stop = useCallback(() => {
    abortRef.current?.abort();
    markCancelled();
  }, [markCancelled]);

  const answered = (upTo: AskTurn[]) =>
    upTo.filter((turn) => (turn.status === "done" || turn.status === "cut" || turn.status === "cancelled") && turn.answer).slice(-HISTORY_TURNS);

  const ask = useCallback(
    (question: string, passage?: string): boolean => {
      // One answer at a time: a question sent while one is coming is not started.
      if (turnsRef.current.some((turn) => turn.status === "streaming")) return false;
      const id = nextId.current++;
      const history = answered(turnsRef.current);
      const turn: AskTurn = { id, question, passage, answer: "", status: "streaming" };
      turnsRef.current = [...turnsRef.current, turn];
      setTurns((all) => [...all, turn]);
      setActiveId(id);
      void run(id, question, passage, history);
      return true;
    },
    [run],
  );

  const retry = useCallback(
    (id: number): boolean => {
      const index = turnsRef.current.findIndex((turn) => turn.id === id);
      if (index < 0 || turnsRef.current.some((t) => t.status === "streaming")) return false;
      const turn = turnsRef.current[index];
      const history = answered(turnsRef.current.slice(0, index));
      // Asking again after a finished answer keeps that answer on screen until the new one starts.
      const previous =
        (turn.status === "done" || turn.status === "cut") && turn.answer ? { answer: turn.answer, status: turn.status } : undefined;
      setTurns((all) =>
        all.map((t) => (t.id === id ? { ...t, answer: "", status: "streaming", previous, failure: undefined } : t)),
      );
      setActiveId(id);
      void run(id, turn.question, turn.passage, history);
      return true;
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
    stop,
  };
}

export type AskController = ReturnType<typeof useAsk>;
