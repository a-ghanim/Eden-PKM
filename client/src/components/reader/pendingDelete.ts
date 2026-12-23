import { apiRequest, queryClient } from "@/lib/queryClient";
import { toast } from "@/hooks/use-toast";
import type { ItemSummary } from "@shared/schema";

/**
 * A save the person has deleted stays on the server until its Undo toast closes. It lives here, outside
 * the reader, because the reader is gone by then. Three ways out: Undo (cancel), the toast closing without
 * Undo (commit), and the page being hidden (commit with keepalive, so the request survives the tab closing).
 */
const pending = new Map<string, () => void>();
/** Sent, not yet answered: still kept out of the list, so a refetch in between cannot show it again. */
const sending = new Set<string>();

/**
 * The list the person sees is the cached list minus these saves, so it must be recomputed when this set
 * changes even though the cached list did not (a refetch that returned the same rows, an Undo).
 * `useSyncExternalStore` reads `deletesVersion` and listens through `subscribeDeletes`.
 */
let version = 0;
const listeners = new Set<() => void>();

function changed() {
  version++;
  listeners.forEach((listener) => listener());
}

export function subscribeDeletes(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function deletesVersion(): number {
  return version;
}

/** `closeUndo` takes its Undo away, for when it is sent sooner than that. */
export function holdDelete(id: string, closeUndo: () => void) {
  pending.set(id, closeUndo);
  changed();
}

/** True when the delete was still waiting and is now cancelled; false when it had already been sent. */
export function cancelDelete(id: string): boolean {
  const was = pending.delete(id);
  if (was) changed();
  return was;
}

export function isDeletePending(id: string): boolean {
  return pending.has(id) || sending.has(id);
}

export async function commitDelete(id: string) {
  if (!pending.delete(id)) return;
  sending.add(id);
  changed();
  let gone = true;
  try {
    await apiRequest("DELETE", `/api/items/${id}`);
  } catch (error) {
    // 404: the save is already gone (deleted elsewhere), which is what was asked for.
    gone = error instanceof Error && error.message.startsWith("404");
    if (!gone) {
      toast({ variant: "destructive", title: "Couldn't delete that save.", description: "It is back in your Orchard." });
    }
  }
  // On success the save leaves the cached list first, so it cannot flash back before the refetch lands.
  if (gone) queryClient.setQueryData<ItemSummary[]>(["/api/items"], (old) => old?.filter((item) => item.id !== id));
  sending.delete(id);
  changed();
  // A deleted save's own cached copy goes. The list is refetched either way: on failure that brings the save back.
  if (gone) queryClient.removeQueries({ queryKey: ["/api/items", id], exact: true });
  queryClient.invalidateQueries({ queryKey: ["/api/items"], exact: true });
}

/** Sends every delete that is still waiting. Before anybody signs in or out, or it would go out in the wrong name. */
export async function commitDeletes() {
  await Promise.all(
    Array.from(pending, ([id, closeUndo]) => {
      closeUndo();
      return commitDelete(id);
    }),
  );
}

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => {
    pending.forEach((_, id) => {
      fetch(`/api/items/${id}`, { method: "DELETE", credentials: "include", keepalive: true }).catch(() => undefined);
    });
    pending.clear();
  });
}
