import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center p-8 text-center">
      <h1 className="mb-3 font-serif text-4xl tracking-tight">There is no page here.</h1>
      <p className="mb-6 max-w-sm text-muted-foreground">The link may be old, or the address has a typo.</p>
      <Link href="/" className="font-medium text-accent underline underline-offset-4">
        Back to Orchard
      </Link>
    </div>
  );
}
