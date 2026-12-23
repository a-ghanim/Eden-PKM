import * as React from "react";
import { cn } from "@/lib/utils";

/** A word set apart by a line. Claude's words in it are blue. */
export function Badge({ className, claude, ...props }: React.HTMLAttributes<HTMLSpanElement> & { claude?: boolean }) {
  return <span className={cn("inline-flex items-center whitespace-nowrap border border-current px-2 py-0.5 text-[13px]", claude ? "text-claude" : "text-quiet", className)} {...props} />;
}
