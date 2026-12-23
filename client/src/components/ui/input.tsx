import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(({ className, ...props }, ref) => (
  <input className={cn("flex min-h-12 w-full border border-field bg-background px-3.5 text-[17px] transition-colors placeholder:text-quiet hover:border-foreground focus-visible:border-foreground disabled:cursor-not-allowed disabled:opacity-60", className)} ref={ref} {...props} />
));
Input.displayName = "Input";

export { Input };
