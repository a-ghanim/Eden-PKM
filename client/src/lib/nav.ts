/**
 * Opening a save from inside the app leaves a mark on its history entry. The reader's Back uses the mark:
 * with it, the page before is in the app and Back goes there; without it (a pasted link, a new tab) Back
 * goes to the library.
 */
const FROM_APP = { fromApp: true } as const;

type Navigate = (to: string, options?: { replace?: boolean; state?: unknown }) => void;

export function openReader(navigate: Navigate, id: string, options: { replace?: boolean } = {}) {
  navigate(`/read/${id}`, { ...options, state: FROM_APP });
}

export function cameFromApp(): boolean {
  return (window.history.state as { fromApp?: boolean } | null)?.fromApp === true;
}

export function goBack(navigate: Navigate) {
  if (cameFromApp()) window.history.back();
  else navigate("/");
}
