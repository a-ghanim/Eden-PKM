import { useEffect, useLayoutEffect, useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import "@/components/reader/reader.css";
import "@/components/front/front.css";
import { FrontBar } from "@/components/front/FrontBar";
import { useTheme } from "@/components/ThemeProvider";
import { openDemo } from "@/hooks/use-auth";

/** Opens the demo and goes to its library. Somebody already signed in goes to their own. */
export default function DemoPage() {
  const { holdTheme } = useTheme();
  const [, go] = useLocation();
  const queryClient = useQueryClient();
  const [problem, setProblem] = useState<string | null>(null);
  const [tries, setTries] = useState(0);

  useLayoutEffect(() => {
    holdTheme("light");
    document.title = "Demo · Orchard";
    return () => holdTheme(null);
  }, [holdTheme]);

  useEffect(() => {
    let live = true;
    setProblem(null);
    openDemo(queryClient).then(
      () => live && go("/", { replace: true }),
      (error: Error) => live && setProblem(error.message),
    );
    return () => {
      live = false;
    };
  }, [tries]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="reader-page front">
      <FrontBar onHome={() => go("/landing")} />
      <main className="demo-door">
        <h1 role="status">{problem ?? "Opening the demo…"}</h1>
        {problem && (
          <button type="button" className="front-button" onClick={() => setTries((n) => n + 1)}>
            Try again
          </button>
        )}
      </main>
    </div>
  );
}
