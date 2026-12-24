import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { X } from "lucide-react";
import { Sidebar, SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { SavePocket } from "@/components/save/SavePocket";
import { useAuth } from "@/hooks/use-auth";
import { useEden } from "@/lib/store";

const PLACES = [
  { title: "Library", url: "/" },
  { title: "Search", url: "/search" },
  { title: "Collections", url: "/collections" },
  { title: "Graph", url: "/graph" },
];
const REST = [
  { title: "Save from any page", url: "/bookmarklet" },
  { title: "Settings", url: "/settings" },
];

const row = "group flex min-h-11 w-full items-center justify-between text-start";
const word = "underline decoration-transparent decoration-1 underline-offset-[6px] transition-colors group-hover:decoration-current group-aria-[current=page]:decoration-current group-aria-[current=page]:decoration-2";

function Place({ title, url, count }: { title: string; url: string; count?: number }) {
  const [location, go] = useLocation();
  const here = location === url;
  return (
    <li>
      <Link href={url} aria-current={here ? "page" : undefined} className={row} data-testid={`link-nav-${title.toLowerCase().replace(/ /g, "-")}`}>
        <span className={word}>{title}</span>
        {Boolean(count) && (
          <span className="text-[14px] text-quiet">
            {count}
            <span className="sr-only"> to read</span>
          </span>
        )}
      </Link>
    </li>
  );
}

/** The way around, in words, like the front page. The one big thing in it is the pocket. */
export function AppSidebar() {
  const [location, go] = useLocation();
  const { items, setIsChatOpen } = useEden();
  const { user, logout } = useAuth();
  const { isMobile, setOpenMobile } = useSidebar();
  useEffect(() => {
    setOpenMobile(false);
  }, [location, setOpenMobile]);

  return (
    <Sidebar className="border-rule">
      <div className="flex min-h-[57px] items-center justify-between pe-3 ps-6">
        <Link href="/" className="wordmark">
          Orchard
        </Link>
        <div className="flex items-center text-quiet">
          <ThemeToggle />
          {isMobile ? (
            <Button variant="ghost" size="icon" onClick={() => setOpenMobile(false)} aria-label="Close the menu">
              <X />
            </Button>
          ) : (
            <SidebarTrigger data-testid="button-sidebar-toggle" />
          )}
        </div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-10 overflow-y-auto px-6 pb-6 pt-4">
        <SavePocket onOpen={() => setOpenMobile(false)} />
        <ul className="text-[19px] font-medium">
          {PLACES.map((place) => (
            <Place key={place.url} {...place} count={place.url === "/" ? items.filter((item) => !item.isRead).length : undefined} />
          ))}
          <li>
            <button
              type="button"
              className={row}
              onClick={() => {
                setOpenMobile(false);
                setIsChatOpen(true);
              }}
              data-testid="button-open-chat"
            >
              <span className={word}>Ask</span>
            </button>
          </li>
        </ul>
        <div className="mt-auto text-[15px]">
          <ul>
            {REST.map((place) => (
              <Place key={place.url} {...place} />
            ))}
            <li>
              <button type="button" className={row} onClick={() => (go("/"), logout())} data-testid="button-logout">
                <span className={word}>{user?.guest ? "Leave the demo" : "Sign out"}</span>
              </button>
            </li>
          </ul>
          {user && !user.guest && (
            <p className="mt-3 truncate border-t border-rule pt-4 text-[14px] text-quiet" data-testid="text-user-name">
              {user.email || user.firstName}
            </p>
          )}
        </div>
      </div>
    </Sidebar>
  );
}
