import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";

/** Over a demo visitor's library: what this is, and how to keep it. */
export function DemoBar() {
  const { user } = useAuth();
  if (!user?.guest) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-border px-4 py-2.5 text-sm md:px-8" data-testid="demo-bar">
      <p className="text-muted-foreground">
        <span className="font-medium text-foreground">This is a demo.</span> Try anything. It’s deleted within two days.
      </p>
      <Link href="/sign-up" className="font-medium text-foreground underline underline-offset-4" data-testid="link-demo-keep">
        Create an account to keep it
      </Link>
    </div>
  );
}
