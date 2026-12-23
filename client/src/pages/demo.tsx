import { useEffect, useLayoutEffect, useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import "@/components/reader/reader.css";
import "@/components/front/front.css";
import { FrontBar } from "@/components/front/FrontBar";
import { useTheme } from "@/components/ThemeProvider";
import { openDemo } from "@/hooks/use-auth";
import type { ItemSummary } from "@shared/schema";

/** The save the front page was asked to open, if it named one. */
async function find(): Promise<string | undefined> {
  const url = new URLSearchParams(window.location.search).get("open");
  if (!url) return undefined;
  const items = await fetch("/api/items", { credentials: "include" })
    .then((r) => (r.ok ? (r.json() as Promise<ItemSummary[]>) : []))
    .catch(() => []);
  return items.find((item) => item.url === url)?.id;
}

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
    openDemo(queryClient)
      .then(find)
      .then(
      (id) => live && go(id ? `/read/${id}` : "/", { replace: true }),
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
