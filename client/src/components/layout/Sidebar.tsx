import { Link, useLocation } from "wouter";
import { LayoutDashboard, Package, ClipboardCheck, ClipboardList, FileText, Plane } from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Work Packages', href: '/work-packages', icon: Plane },
  { name: 'Non-Routines', href: '/non-routines', icon: ClipboardList },
  { name: 'Action Center', href: '/action-items', icon: ClipboardCheck },
  { name: 'Contracts', href: '/contracts', icon: FileText },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="flex flex-col h-full bg-[#0a1526] text-white w-64 border-r border-[#1e3459] shadow-2xl z-20">
      <div className="h-16 flex items-center px-6 border-b border-[#1e3459] bg-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center p-1">
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/JAL_logo.svg/200px-JAL_logo.svg.png" alt="Japan Airlines" className="w-full h-full object-contain" />
          </div>
          <span className="font-heading font-bold text-xl tracking-tight text-white">MRO Japan</span>
        </div>
      </div>

      <div className="flex-1 py-6 flex flex-col gap-6 overflow-y-auto">
        <div className="px-4">
          <div className="text-[10px] font-mono uppercase tracking-wider text-white/50 mb-2 px-2">Operational Portal</div>
          <nav className="space-y-1">
            {navigation.map((item) => {
              const isActive = location === item.href || (item.href !== '/' && location.startsWith(item.href));
              return (
                <Link key={item.name} href={item.href}>
                  <div
                    className={cn(
                      "flex items-center px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 group cursor-pointer",
                      isActive
                        ? "bg-primary text-white shadow-[0_0_15px_rgba(200,16,46,0.3)]"
                        : "text-white/70 hover:bg-white/10 hover:text-white"
                    )}
                  >
                    <item.icon className={cn("mr-3 h-5 w-5 transition-colors", isActive ? "text-white" : "text-white/50 group-hover:text-white group-hover:drop-shadow-[0_0_8px_rgba(200,16,46,0.8)]")} />
                    {item.name}
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="p-4 border-t border-[#1e3459] bg-white/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#1e3459] flex items-center justify-center border border-white/10">
            <span className="font-medium text-sm text-white">MJ</span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-white">Admin | MRO Japan</span>
            <span className="text-xs text-white/50">Naha Airport Base</span>
          </div>
        </div>
      </div>
    </div>
  );
}
