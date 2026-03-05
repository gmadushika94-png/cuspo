import { Bell, Search, Menu, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export function Header({ title = "JAL Fleet Coordinator Portal | Narita Base" }: { title?: string }) {
  const [lang, setLang] = useState("EN");
  
  return (
    <header className="h-16 border-b border-border bg-background/50 backdrop-blur-sm sticky top-0 z-10 flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-heading font-semibold text-foreground tracking-tight">{title}</h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative hidden md:block">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search assets, WPs, tasks..." 
            className="h-9 w-64 rounded-md border border-input bg-background pl-9 pr-4 text-sm outline-none focus:ring-1 focus:ring-primary placeholder:text-muted-foreground/50 transition-all focus:w-80"
          />
        </div>
        
        <Button 
          variant="outline" 
          size="sm" 
          className="hidden md:flex gap-2 bg-background border-border/50 hover:text-primary transition-colors"
          onClick={() => setLang(lang === "EN" ? "JP" : "EN")}
        >
          <Globe className="h-4 w-4" />
          <span>{lang}</span>
        </Button>

        <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-primary transition-colors hover:shadow-[0_0_10px_rgba(200,16,46,0.3)]">
          <Bell className="h-5 w-5" />
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-primary border border-background shadow-[0_0_8px_rgba(200,16,46,0.8)]"></span>
        </Button>
      </div>
    </header>
  );
}
