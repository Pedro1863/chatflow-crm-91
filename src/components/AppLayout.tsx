import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { MobileNav } from "@/components/MobileNav";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { useIsMobile } from "@/hooks/use-mobile";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const isMobile = useIsMobile();

  return (
    <SidebarProvider>
      <div className="h-[100dvh] flex w-full overflow-hidden">
        {!isMobile && <AppSidebar />}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-12 shrink-0 flex items-center justify-between border-b border-border bg-card/50 backdrop-blur-sm px-4">
            {isMobile ? (
              <span className="text-sm font-bold tracking-tight text-foreground">
                Safira
              </span>
            ) : (
              <SidebarTrigger />
            )}
            <div className="flex items-center gap-1">
              <ThemeToggle />
              {isMobile && <LogoutButton withLabel={false} className="h-8 w-8 rounded-lg" />}
            </div>
          </header>
          <main className="flex-1 overflow-hidden">{children}</main>
          {isMobile && <MobileNav />}
        </div>
      </div>
    </SidebarProvider>
  );
}
