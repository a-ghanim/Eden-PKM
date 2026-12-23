import { ToastAction } from "@/components/ui/toast";
import { toast } from "@/hooks/use-toast";
import { cancelDelete, commitDelete, holdDelete } from "./pendingDelete";

const UNDO_MS = 10000;

/**
 * Takes a save out of the library, with a way back. The server hears about it when the toast closes without Undo (or
 * the page is hidden), never before.
 */
export function deleteSave(id: string, onUndo?: () => void) {
  const shown = toast({
    title: "Save deleted",
    duration: UNDO_MS,
    onOpenChange: (open) => {
      if (!open) commitDelete(id);
    },
    action: (
      // Once the delete has been sent there is nothing to undo (the toast is still fading out).
      <ToastAction altText="Undo" onClick={() => cancelDelete(id) && onUndo?.()} data-testid="button-toast-undo-delete">
        Undo
      </ToastAction>
    ),
  });
  holdDelete(id, shown.dismiss);
}
