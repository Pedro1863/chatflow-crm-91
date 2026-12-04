import { MessageSquare, BarChart3, Users, Settings, TrendingUp } from "lucide-react";
import { NavLink } from "@/components/NavLink";

const items = [
  { title: "Conversas", url: "/", icon: MessageSquare },
  { title: "Pipeline", url: "/pipeline", icon: BarChart3 },
  { title: "Contatos", url: "/clients", icon: Users },
  { title: "Métricas", url: "/metricas", icon: TrendingUp },
  { title: "Ajustes", url: "/settings", icon: Settings },
];

export function MobileNav() {
  return (
    <nav className="shrink-0 border-t border-border bg-card/95 backdrop-blur-sm pb-[env(safe-area-inset-bottom)]">
      <div className="grid grid-cols-5">
        {items.map((item) => (
          <NavLink
            key={item.title}
            to={item.url}
            end={item.url === "/"}
            className="flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium text-muted-foreground transition-colors active:scale-95"
            activeClassName="text-primary"
          >
            <item.icon className="h-5 w-5" />
            <span className="leading-none">{item.title}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
