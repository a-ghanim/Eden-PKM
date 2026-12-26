import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import "@/components/reader/reader.css";
import "@/components/front/front.css";
import { FrontBar } from "@/components/front/FrontBar";
import { Specimen } from "@/components/front/Specimen";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { SIGNED_IN_KEY } from "@/lib/signedIn";

export type AuthMode = "sign-in" | "sign-up";

interface AuthPageProps {
  mode: AuthMode;
  /** They came for a page inside, which opens once they are in. */
  asked?: boolean;
  onMode: (mode: AuthMode) => void;
  onBack: () => void;
  onDemo?: () => void;
}

/** Why Google sent someone back without signing them in (server/auth/google.ts). */
const PROBLEMS: Record<string, string> = {
  google: "Google sign-in didn’t finish. Try again, or use your email.",
  email_taken: "That email already has an Orchard password. Sign in with it here.",
  limit: "Too many new accounts from here. Try again in an hour.",
};
const cameBackWith = () => PROBLEMS[new URLSearchParams(window.location.search).get("problem") ?? ""] ?? null;

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
      {/* look: colour Google’s own mark */}
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      {/* look: colour Google’s own mark */}
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      {/* look: colour Google’s own mark */}
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      {/* look: colour Google’s own mark */}
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

export default function AuthPage({ mode, asked, onMode, onBack, onDemo }: AuthPageProps) {
  const { login, register } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(cameBackWith);
  const [shown, setShown] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const { data: methods } = useQuery<{ google: boolean }>({ queryKey: ["/api/auth/methods"], staleTime: Infinity });
  const isNew = mode === "sign-up";

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    document.title = isNew ? "Create an account · Orchard" : "Sign in · Orchard";
    heading.current?.focus({ preventScroll: true });
    return () => {
      document.title = "Orchard: read what you save";
    };
  }, [isNew]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setError(null);
    setSending(true);
    try {
      await (isNew ? register : login)({ email, password });
    } catch (err) {
      // fetch rejects with a TypeError when the server can't be reached.
      setError(err instanceof Error && !(err instanceof TypeError) ? err.message : "Couldn’t reach Orchard. Check your connection and try again.");
      setSending(false);
    }
  };

  return (
    <div className="reader-page front front-auth">
      <FrontBar onHome={onBack} />
      <main className="auth">
        <div className="auth-form">
          <h1 ref={heading} tabIndex={-1}>
            {isNew ? "Create an account" : "Sign in"}
          </h1>
          {asked && <p className="auth-asked">The page you’re after is inside. It opens right after this.</p>}
          {methods?.google && (
            <>
              <a className="front-button is-line google" href="/api/auth/google" onClick={() => localStorage.setItem(SIGNED_IN_KEY, "1")}>
                <GoogleMark />
                Continue with Google
              </a>
              <p className="auth-or">or</p>
            </>
          )}
          <form onSubmit={submit}>
            <label htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <label htmlFor="password">Password</label>
            <div className="auth-password">
              <input
                id="password"
                type={shown ? "text" : "password"}
                autoComplete={isNew ? "new-password" : "current-password"}
                required
                minLength={isNew ? 8 : undefined}
                aria-describedby={isNew ? "password-rule" : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button type="button" aria-label={shown ? "Hide password" : "Show password"} onClick={() => setShown(!shown)}>
                {shown ? "Hide" : "Show"}
              </button>
            </div>
            {isNew && (
              <p id="password-rule" className="auth-rule">
                At least 8 characters
              </p>
            )}
            {error && (
              <p role="alert" className="auth-error">
                {error}
              </p>
            )}
            <button type="submit" className="front-button" disabled={sending}>
              {sending ? (isNew ? "Creating…" : "Signing in…") : isNew ? "Create an account" : "Sign in"}
            </button>
          </form>
          <p className="auth-switch">
            {isNew ? "Already have an account?" : "New here?"}{" "}
            <button
              type="button"
              className="front-link"
              onClick={() => {
                setError(null);
                onMode(isNew ? "sign-in" : "sign-up");
              }}
            >
              {isNew ? "Sign in" : "Create an account"}
            </button>
          </p>
          {onDemo && (
            <p className="auth-switch">
              Just looking?{" "}
              <button type="button" className="front-link" onClick={onDemo}>
                Open the demo
              </button>
            </p>
          )}
          {isNew && (
            <p className="auth-privacy">
              {/* Without a page load, so files waiting in Save are still there after. */}
              What Orchard keeps, and who sees it: <Link href="/privacy">Privacy</Link>.
            </p>
          )}
        </div>
        <Specimen />
      </main>
    </div>
  );
}
