import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useEden } from "@/lib/store";

/** Says so while the library is on its way, and when it didn't come. Nothing about what is saved is said before then. */
export function ItemsReady({ children }: { children: ReactNode }) {
  const { itemsLoaded, itemsFailed, reloadItems } = useEden();
  if (itemsLoaded) return <>{children}</>;
  if (itemsFailed) {
    return (
      <div role="alert">
        <p className="mb-5 text-[17px]">Your library didn’t load. Check your connection and try again.</p>
        <Button variant="outline" onClick={reloadItems}>
          Try again
        </Button>
      </div>
    );
  }
  return (
    <p role="status" className="text-[17px] text-quiet">
      Loading what you saved…
    </p>
  );
}
