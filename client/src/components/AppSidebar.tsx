import { useLocation, Link } from "wouter";
import {
  Home,
  Search,
  FolderOpen,
  Network,
  MessageCircle,
  Plus,
  Settings,
  Bookmark,
  LogOut,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  SidebarRail,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useEden } from "@/lib/store";
import { useAuth } from "@/hooks/use-auth";

const mainNavItems = [
  { title: "Home", url: "/", icon: Home },
  { title: "Search", url: "/search", icon: Search },
  { title: "Collections", url: "/collections", icon: FolderOpen },
  { title: "Graph", url: "/graph", icon: Network },
  { title: "Bookmarklet", url: "/bookmarklet", icon: Bookmark },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { items, setIsCapturing, setIsChatOpen } = useEden();
  const { user, logout } = useAuth();

  const unreadCount = items.filter((item) => !item.isRead).length;

  const userInitials = user 
    ? `${user.firstName?.charAt(0) || ''}${user.lastName?.charAt(0) || ''}`.toUpperCase() || user.email?.charAt(0).toUpperCase() || 'U'
    : 'U';

  return (
    <Sidebar className="border-r border-sidebar-border/50">
      <SidebarHeader className="p-4 pb-2">
        <Link href="/">
          <span className="font-serif text-2xl tracking-tight cursor-pointer hover:opacity-80 transition-opacity">
            orchard
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <div className="p-2 space-y-2">
          <Button
            onClick={() => setIsCapturing(true)}
            className="w-full justify-center gap-2 h-10 rounded-xl bg-accent text-accent-foreground hover:bg-accent/90"
            data-testid="button-save-something"
          >
            <Plus className="w-4 h-4" />
            Save
          </Button>
        </div>

        <SidebarGroup className="mt-4">
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    className="rounded-xl"
                  >
                    <Link href={item.url} aria-current={location === item.url ? "page" : undefined} data-testid={`link-nav-${item.title.toLowerCase()}`}>
                      <item.icon className="w-4 h-4" />
                      <span className="font-medium">{item.title}</span>
                      {item.title === "Home" && unreadCount > 0 && (
                        <span className="ml-auto text-xs text-muted-foreground">
                          {unreadCount}<span className="sr-only"> unread</span>
                        </span>
                      )}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

      </SidebarContent>

      <SidebarFooter className="p-3 space-y-2">
        {user && !user.guest && (
          <div className="flex items-center gap-3 px-3 py-2" data-testid="container-user-profile">
            <Avatar className="h-8 w-8">
              <AvatarImage src={user.profileImageUrl || undefined} alt={user.firstName || 'User'} />
              <AvatarFallback className="text-xs bg-accent text-accent-foreground">
                {userInitials}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-medium truncate" data-testid="text-user-name">
                {user.firstName || user.email?.split('@')[0] || 'User'}
              </span>
              {user.email && (
                <span className="text-xs text-muted-foreground truncate" data-testid="text-user-email">
                  {user.email}
                </span>
              )}
            </div>
          </div>
        )}
        <SidebarMenuButton
          onClick={() => setIsChatOpen(true)}
          className="rounded-xl justify-start"
          data-testid="button-open-chat"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Ask Orchard</span>
        </SidebarMenuButton>
        <SidebarMenuButton asChild className="rounded-xl">
          <Link href="/settings" data-testid="link-settings">
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </Link>
        </SidebarMenuButton>
        <SidebarMenuButton
          onClick={() => logout()}
          className="rounded-xl"
          data-testid="button-logout"
        >
          <LogOut className="w-4 h-4" />
          <span>{user?.guest ? "Leave the demo" : "Log out"}</span>
        </SidebarMenuButton>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
