import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/badge";
import { Settings, Shield } from "lucide-react";

export function AdminLayout({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <AppShell title={title}>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-heading font-semibold tracking-tight">{title}</h2>
          <p className="text-sm text-muted-foreground">Admin tools for customer access, roles, and data visibility (mock only).</p>
        </div>
        <Badge variant="outline" className="bg-sidebar text-sidebar-foreground border-sidebar-border">
          <Shield className="mr-2 h-4 w-4" /> Admin
        </Badge>
      </div>
      <div className="mt-6">{children}</div>
    </AppShell>
  );
}
