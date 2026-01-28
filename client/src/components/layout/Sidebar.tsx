import { Link, useLocation } from "wouter";
import { LayoutDashboard, Package, ClipboardCheck, Bell, FileText, Settings, Users, PenTool, Plane } from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Work Packages', href: '/work-packages', icon: Plane },
  { name: 'Action Items', href: '/action-items', icon: ClipboardCheck },
  { name: 'HM Contracts', href: '/contracts', icon: FileText },
  { name: 'Materials & Resources', href: '/materials', icon: PenTool },
];

const adminNavigation = [
  { name: 'Customer Mgmt', href: '/admin/customers', icon: Users },
  { name: 'Configuration', href: '/admin/config', icon: Settings },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="flex flex-col h-full bg-sidebar text-sidebar-foreground w-64 border-r border-sidebar-border shadow-2xl z-20">
      <div className="h-16 flex items-center px-6 border-b border-sidebar-border bg-sidebar-accent/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center">
            <Plane className="w-5 h-5 text-white transform -rotate-45" />
          </div>
          <span className="font-heading font-bold text-xl tracking-tight">AeroMRO</span>
        </div>
      </div>

      <div className="flex-1 py-6 flex flex-col gap-6 overflow-y-auto">
        <div className="px-4">
          <div className="text-xs-technical mb-2 px-2 text-sidebar-foreground/60">Operational</div>
          <nav className="space-y-1">
            {navigation.map((item) => {
              const isActive = location === item.href || (item.href !== '/' && location.startsWith(item.href));
              return (
                <Link key={item.name} href={item.href}>
                  <div
                    className={cn(
                      "flex items-center px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 group cursor-pointer",
                      isActive
                        ? "bg-primary text-white shadow-lg shadow-primary/20"
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-white"
                    )}
                  >
                    <item.icon className={cn("mr-3 h-5 w-5", isActive ? "text-white" : "text-sidebar-foreground/50 group-hover:text-white")} />
                    {item.name}
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="px-4">
          <div className="text-xs-technical mb-2 px-2 text-sidebar-foreground/60">Administration</div>
          <nav className="space-y-1">
            {adminNavigation.map((item) => {
               const isActive = location === item.href;
               return (
                <Link key={item.name} href={item.href}>
                  <div
                    className={cn(
                      "flex items-center px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 group cursor-pointer",
                      isActive
                        ? "bg-sidebar-accent text-white"
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-white"
                    )}
                  >
                    <item.icon className={cn("mr-3 h-5 w-5", isActive ? "text-white" : "text-sidebar-foreground/50 group-hover:text-white")} />
                    {item.name}
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="p-4 border-t border-sidebar-border bg-sidebar-accent/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-sidebar-accent flex items-center justify-center border border-sidebar-border">
            <span className="font-medium text-sm">JD</span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-white">John Doe</span>
            <span className="text-xs text-sidebar-foreground/50">SkyLine Airways</span>
          </div>
        </div>
      </div>
    </div>
  );
}
