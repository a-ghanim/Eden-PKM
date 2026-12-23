import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";

/** Over a demo visitor's library: what this is, and how to keep it. */
export function DemoBar() {
  const { user } = useAuth();
  if (!user?.guest) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 border-b border-rule px-5 py-1 text-[15px] md:gap-x-6 md:px-[clamp(32px,4vw,88px)]" data-testid="demo-bar">
      <p className="text-quiet">
        <span className="font-medium text-foreground max-sm:hidden">This is a demo.</span>
        <span className="font-medium text-foreground sm:hidden">Demo.</span>
        <span className="max-sm:hidden"> Try anything. It’s deleted within two days.</span>
        <span className="sm:hidden"> Deleted within two days.</span>
      </p>
      <Link href="/sign-up" className="link inline-flex min-h-9 items-center [@media(pointer:coarse)]:min-h-11" data-testid="link-demo-keep">
        <span className="max-sm:hidden">Create an account to keep it</span>
        <span className="sm:hidden">Keep it</span>
      </Link>
    </div>
  );
}
