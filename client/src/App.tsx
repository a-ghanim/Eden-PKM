import { SIGNED_IN_KEY } from "@/lib/signedIn";
import { Redirect, Switch, Route, useLocation, useSearch } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import { EdenProvider } from "@/components/EdenProvider";
import { useAuth } from "@/hooks/use-auth";
import LandingPage from "@/pages/landing";
import AuthPage, { type AuthMode } from "@/pages/auth";
import { Broken } from "@/components/Broken";
import { lazy, Suspense, useEffect, useLayoutEffect, type ComponentType } from "react";

/** A part that loads when it is needed. If a new version went up while the page was open, its old file is gone: load the page again, once. */
function later(load: () => Promise<{ default: ComponentType }>) {
  return lazy(() =>
    load().then(
      (part) => {
        sessionStorage.removeItem("orchard-reloaded");
        return part;
      },
      (error) => {
        if (sessionStorage.getItem("orchard-reloaded")) throw error;
        sessionStorage.setItem("orchard-reloaded", "1");
        window.location.reload();
        return new Promise<never>(() => {});
      },
    ),
  );
}
const AppLayout = later(() => import("./AppLayout"));
const ReadPage = later(() => import("@/pages/read"));
const PrivacyPage = later(() => import("@/pages/privacy"));
const DemoPage = later(() => import("@/pages/demo"));

function Waiting() {
  return (
    <div className="px-6 py-3" role="status" data-testid="loading">
      <span className="wordmark motion-safe:animate-pulse">Orchard</span>
      <span className="sr-only">Loading</span>
    </div>
  );
}

/** Where the visitor was on the front page when they opened a form, so Back returns them there. */
let frontScroll = 0;

/** The page a signed-out visitor had asked for, opened once they are in. Google's sign-in leaves the site, so it is kept here. */
const WANTED_KEY = "orchard-wanted";

function FrontPage() {
  const [, go] = useLocation();
  useEffect(() => {
    document.title = "Orchard: read what you save";
  }, []);
  useLayoutEffect(() => {
    if (frontScroll) window.scrollTo({ top: frontScroll, behavior: "instant" });
    frontScroll = 0;
  }, []);
  const open = (path: string) => {
    frontScroll = window.scrollY;
    sessionStorage.removeItem(WANTED_KEY);
    go(path);
  };
  return <LandingPage onSignUp={() => open("/sign-up")} onSignIn={() => open("/sign-in")} onDemo={(url) => open(url ? `/demo?open=${encodeURIComponent(url)}` : "/demo")} />;
}

function AuthRoute({ mode, demo }: { mode: AuthMode; demo?: boolean }) {
  const [, go] = useLocation();
  const wanted = sessionStorage.getItem(WANTED_KEY);
  const look = () => {
    // The demo has its own saves, not the one that was asked for.
    if (wanted?.startsWith("/read/")) sessionStorage.removeItem(WANTED_KEY);
    go("/demo");
  };
  return <AuthPage mode={mode} asked={!!wanted} onMode={(next) => go(`/${next}`, { replace: true })} onBack={() => go("/")} onDemo={demo ? look : undefined} />;
}

/** A page behind the sign-in, or a link on its way to being saved. */
const isInside = (path: string, search: string) => /^\/(search|collections|graph|settings|bookmarklet|read\/.+)$/.test(path) || (path === "/" && new URLSearchParams(search).has("save"));

/** Somebody signed out followed a link to a page inside: they sign in first, and it opens after. */
function Asked() {
  const [, go] = useLocation();
  useEffect(() => {
    sessionStorage.setItem(WANTED_KEY, window.location.pathname + window.location.search);
    go("/sign-in", { replace: true });
  }, [go]);
  return <Waiting />;
}

/** What a signed-out visitor sees. Until it is certain that they are signed out, a page inside is not refused. */
function FrontDoor({ certain }: { certain: boolean }) {
  const [here] = useLocation();
  const search = useSearch();
  if (isInside(here, search)) return certain ? <Asked /> : <Waiting />;
  return (
    <Switch>
      <Route path="/sign-up">
        <AuthRoute mode="sign-up" demo />
      </Route>
      <Route path="/sign-in">
        <AuthRoute mode="sign-in" demo />
      </Route>
      <Route component={FrontPage} />
    </Switch>
  );
}

function AuthenticatedApp() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const [here, go] = useLocation();

  useEffect(() => {
    const wanted = sessionStorage.getItem(WANTED_KEY);
    if (!isAuthenticated || !wanted) return;
    sessionStorage.removeItem(WANTED_KEY);
    if (here === "/" || here.startsWith("/sign-")) go(wanted, { replace: true });
  }, [isAuthenticated, here, go]);

  useEffect(() => {
    if (isLoading) return;
    if (isAuthenticated) localStorage.setItem(SIGNED_IN_KEY, "1");
    else localStorage.removeItem(SIGNED_IN_KEY);
  }, [isLoading, isAuthenticated]);

  if (isLoading) {
    if (!localStorage.getItem(SIGNED_IN_KEY)) return <FrontDoor certain={false} />;
    return <Waiting />;
  }

  if (!isAuthenticated) return <FrontDoor certain />;

  return (
    <Suspense fallback={<Waiting />}>
      <Switch>
        <Route path="/read/:id" component={ReadPage} />
        {/* Somebody in the demo may still make an account, or sign in to theirs. */}
        <Route path="/sign-up">{user?.guest ? <AuthRoute mode="sign-up" /> : <Redirect to="/" replace />}</Route>
        <Route path="/sign-in">{user?.guest ? <AuthRoute mode="sign-in" /> : <Redirect to="/" replace />}</Route>
        <Route>
          <AppLayout />
        </Route>
      </Switch>
    </Suspense>
  );
}

function MainRouter() {
  return (
    <Switch>
      <Route path="/landing" component={FrontPage} />
      <Route path="/demo">
        <Suspense fallback={<Waiting />}>
          <DemoPage />
        </Suspense>
      </Route>
      <Route path="/privacy">
        <Suspense fallback={<Waiting />}>
          <PrivacyPage />
        </Suspense>
      </Route>
      <Route>
        <AuthenticatedApp />
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <EdenProvider>
          <TooltipProvider>
            <Broken>
              <MainRouter />
            </Broken>
            <Toaster />
          </TooltipProvider>
        </EdenProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
