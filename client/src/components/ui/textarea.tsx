import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<"textarea">>(({ className, ...props }, ref) => (
  <textarea className={cn("flex min-h-[80px] py-2.5 w-full border border-field bg-background px-3.5 text-[17px] transition-colors placeholder:text-quiet hover:border-foreground focus-visible:border-foreground disabled:cursor-not-allowed disabled:opacity-60", className)} ref={ref} {...props} />
));
Textarea.displayName = "Textarea";

export { Textarea };
