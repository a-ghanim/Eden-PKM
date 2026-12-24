import { useEffect } from "react";
import { Link, Route, Switch, useLocation } from "wouter";
import { SidebarProvider, SidebarTrigger, SidebarInset, useSidebar } from "@/components/ui/sidebar";
import { SavePocket } from "@/components/save/SavePocket";
import { AppSidebar } from "@/components/AppSidebar";
import { SaveModal } from "@/components/SaveModal";
import { DemoBar } from "@/components/DemoBar";
import { ChatInterface } from "@/components/ChatInterface";
import { TOP_BAR_CLASS } from "@/lib/layout";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/home";
import SearchPage from "@/pages/search";
import CollectionsPage from "@/pages/collections";
import GraphPage from "@/pages/graph";
import SettingsPage from "@/pages/settings";
import BookmarkletPage from "@/pages/bookmarklet";
import { MotionConfig } from "framer-motion";

function AppRouter() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/search" component={SearchPage} />
      <Route path="/collections" component={CollectionsPage} />
      <Route path="/graph" component={GraphPage} />
      <Route path="/settings" component={SettingsPage} />
      <Route path="/bookmarklet" component={BookmarkletPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

const PAGE_TITLES: Record<string, string> = {
  "/": "Library",
  "/search": "Search",
  "/collections": "Collections",
  "/graph": "Graph",
  "/settings": "Settings",
  "/bookmarklet": "Save from any page",
};

/** While the menu is out of sight, on a phone or put away: the way back to it, and the pocket, small. */
function TopBar() {
  const { isMobile, state } = useSidebar();
  if (!isMobile && state === "expanded") return null;
  return (
    <header className={TOP_BAR_CLASS}>
      <div className="flex items-center gap-2">
        <SidebarTrigger data-testid="button-sidebar-toggle" className="text-quiet" />
        <Link href="/" className="wordmark">
          Orchard
        </Link>
      </div>
      <SavePocket small />
    </header>
  );
}

/** Everything behind the sign-in, apart from the reading page. The front page never downloads it. */
export default function AppLayout() {
  const [location] = useLocation();
  useEffect(() => {
    document.title = `${PAGE_TITLES[location] ?? "Page not found"} · Orchard`;
  }, [location]);
  const sidebarStyle = {
    "--sidebar-width": "16rem",
  } as React.CSSProperties;

  return (
    // People who ask their system for less motion get none of the slides and scales.
    <MotionConfig reducedMotion="user">
    <SidebarProvider style={sidebarStyle} defaultOpen={!document.cookie.includes("sidebar_state=false")}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:bg-foreground focus:px-4 focus:py-2 focus:text-sm focus:text-background"
      >
        Skip to content
      </a>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <SidebarInset className="flex flex-col flex-1 bg-background">
          <TopBar />
          <DemoBar />
          <main id="main" tabIndex={-1} className="flex-1 overflow-auto [scrollbar-gutter:stable] focus:outline-none">
            <AppRouter />
          </main>
        </SidebarInset>
      </div>
      <SaveModal />
      <ChatInterface />
    </SidebarProvider>
    </MotionConfig>
  );
}
