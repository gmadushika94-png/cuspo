import { Link, useLocation } from "wouter";
import { LayoutDashboard, Package, ClipboardCheck, ClipboardList, FileText, Plane, Users, DollarSign, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { AppContext } from "@/App";
import { useContext } from "react";

const navigation = [
  { name: 'All Customers', href: '/customers', icon: Users, role: 'MRO Admin' },
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Action Center', href: '/action-items', icon: ClipboardCheck },
  { name: 'Work Packages', href: '/work-packages', icon: Plane },
  { name: 'Non-Routines', href: '/non-routines', icon: ClipboardList },
  { name: 'Invoices', href: '/invoices', icon: DollarSign },
  { name: 'Contracts', href: '/contracts', icon: FileText },
  { name: 'Customer Inventory', href: '/inventory', icon: Package },
  { name: 'Customer Materials', href: '/customer-materials', icon: Package },
  { name: 'Reports', href: '/reports', icon: FileText, hidden: true },
  { name: 'Help', href: '/help', icon: HelpCircle },
];

export function Sidebar() {
  const [location] = useLocation();
  const ctx = useContext(AppContext);

  return (
    <div className="flex flex-col h-full bg-[#0a1526] text-white w-64 border-r border-[#1e3459] shadow-2xl z-20">
      <div className="h-16 flex items-center px-6 border-b border-[#1e3459] bg-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-[0_0_12px_rgba(200,16,46,0.6)]">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-white">
              <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.2-1.1.6L3 8l6 4-4 4-2.5-.5c-.3 0-.6.2-.7.5L1.5 17l4 1 1 4 .8-.3c.3-.1.5-.4.5-.7L7 19l4-4 4 6 1.8-.8c.4-.2.7-.6.6-1.1z" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="font-heading font-bold text-xl tracking-tight text-white leading-tight">AeroBase</span>
            <span className="text-[10px] font-medium text-white/70 uppercase tracking-widest leading-none">AeroBase MRO</span>
          </div>
        </div>
      </div>

      <div className="flex-1 py-6 flex flex-col gap-6 overflow-y-auto">
        <div className="px-4">
          <div className="text-[10px] font-mono uppercase tracking-wider text-white/50 mb-2 px-2">Operational Portal</div>
          <nav className="space-y-1">
            {navigation.map((item) => {
              if (item.hidden) return null;
              if (item.role && item.role !== ctx?.userRole) return null;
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
            <span className="font-medium text-sm text-white">{ctx?.userRole === 'MRO Admin' ? 'MJ' : 'CU'}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-white">{ctx?.userRole === 'MRO Admin' ? 'AeroBase MRO' : ctx?.activeCustomer === 'ana' ? 'Global Airways' : ctx?.activeCustomer === 'peach' ? 'Nova Airlines' : ctx?.activeCustomer === 'skymark' ? 'Horizon Air' : 'Customer'}</span>
            <span className="text-xs text-white/50">{ctx?.userRole === 'MRO Admin' ? 'AeroBase MRO | International Airport' : 'Customer Portal'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
