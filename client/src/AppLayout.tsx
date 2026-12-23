import { useEffect } from "react";
import { Route, Switch, useLocation } from "wouter";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AppSidebar } from "@/components/AppSidebar";
import { CaptureModal } from "@/components/CaptureModal";
import { BatchImportModal } from "@/components/BatchImportModal";
import { FileUploadModal } from "@/components/FileUploadModal";
import { DemoBar } from "@/components/DemoBar";
import { ChatInterface } from "@/components/ChatInterface";
import { useEden } from "@/lib/store";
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
  "/graph": "Knowledge graph",
  "/settings": "Settings",
  "/bookmarklet": "Bookmarklet",
};

/** Everything behind the sign-in, apart from the reading page. The front page never downloads it. */
export default function AppLayout() {
  const [location] = useLocation();
  useEffect(() => {
    document.title = `${PAGE_TITLES[location] ?? "Page not found"} · Orchard`;
  }, [location]);
  const { isBatchImporting, setIsBatchImporting, isFileUploading, setIsFileUploading } = useEden();
  const sidebarStyle = {
    "--sidebar-width": "14rem",
    "--sidebar-width-icon": "3rem",
  } as React.CSSProperties;

  return (
    // People who ask their system for less motion get none of the slides and scales.
    <MotionConfig reducedMotion="user">
    <SidebarProvider style={sidebarStyle}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-foreground focus:px-4 focus:py-2 focus:text-sm focus:text-background"
      >
        Skip to content
      </a>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <SidebarInset className="flex flex-col flex-1 bg-background">
          <header className={TOP_BAR_CLASS}>
            <SidebarTrigger data-testid="button-sidebar-toggle" className="text-muted-foreground" />
            <ThemeToggle />
          </header>
          <DemoBar />
          <main id="main" tabIndex={-1} className="flex-1 overflow-auto focus:outline-none">
            <AppRouter />
          </main>
        </SidebarInset>
      </div>
      <CaptureModal />
      <BatchImportModal open={isBatchImporting} onOpenChange={setIsBatchImporting} />
      <FileUploadModal open={isFileUploading} onOpenChange={setIsFileUploading} />
      <ChatInterface />
    </SidebarProvider>
    </MotionConfig>
  );
}
