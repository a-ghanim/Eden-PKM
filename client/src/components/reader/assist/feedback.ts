import type { FeedbackAction, FeedbackKind } from "@shared/assist";
import { apiRequest } from "@/lib/queryClient";

/**
 * Tells the server what the reader said about one piece of Claude's help (Wrong?, Hide, I know this word, Undo),
 * so it stays out of their assists on every device. The reader's own browser already shows the result at once
 * (store.ts), so a failure here is not shown: the choice holds on this device.
 */
export function sendFeedback(itemId: string, kind: FeedbackKind, key: string, action: FeedbackAction): void {
  if (import.meta.env.DEV && new URLSearchParams(window.location.search).get("assistFixture") === "1") return;
  apiRequest("POST", `/api/items/${itemId}/assist-feedback`, { kind, key, action }).catch(() => undefined);
}

/** The feedback kind a client annotation key belongs to (`g:` gloss, `n:` note, `p:` plain words). */
export function kindOfKey(key: string): FeedbackKind {
  return key.startsWith("n:") ? "note" : key.startsWith("p:") ? "plain" : key.startsWith("r:") ? "recap" : "gloss";
}
