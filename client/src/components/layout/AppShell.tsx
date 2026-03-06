import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { Toaster } from "@/components/ui/toaster";

export function AppShell({ children, title }: { children: React.ReactNode; title?: string }) {
  return (
    <div className="flex h-screen w-full bg-muted/20 overflow-hidden font-sans">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-4 focus:bg-background focus:text-foreground">Skip to dashboard</a>
      <Sidebar />
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        <Header title={title} />
        <main id="main-content" className="flex-1 overflow-y-auto p-6 scroll-smooth">
          <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500 min-h-[calc(100vh-8rem)]">
            {children}
          </div>
          <footer className="mt-8 pt-4 border-t border-border/50 text-center text-sm text-muted-foreground">
            JAL Engineering & MRO Japan | Naha Airport Base
          </footer>
        </main>
      </div>
      <Toaster />
    </div>
  );
}
