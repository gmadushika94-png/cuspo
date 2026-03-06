import { Bell, Search, Menu, Globe, Settings as SettingsIcon, Sun, Moon, Contrast, Type, Activity, RefreshCcw, ChevronDown, BarChart3, Users, FileText, DollarSign, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Link, useLocation } from "wouter";

export function Header({ title = "JAL MRO Portal - Serving Asia Pacific Airlines" }: { title?: string }) {
  const [lang, setLang] = useState(localStorage.getItem('lang') || "EN");
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [fontSize, setFontSize] = useState(localStorage.getItem('fontSize') || 'normal');
  const [contrast, setContrast] = useState(localStorage.getItem('contrast') || 'standard');
  const [motion, setMotion] = useState(localStorage.getItem('motion') || 'full');
  const [location] = useLocation();

  useEffect(() => {
    const root = document.documentElement;
    
    // Theme and Contrast
    root.classList.remove('light', 'dark', 'high-contrast');
    if (contrast === 'high') {
      root.classList.add('high-contrast');
    } else {
      root.classList.add(theme);
    }

    // Font Size
    root.classList.remove('font-normal', 'font-large', 'font-xl');
    root.classList.add(`font-${fontSize}`);

    // Motion
    root.classList.remove('reduced-motion');
    if (motion === 'reduced') {
      root.classList.add('reduced-motion');
    }

    // Save to local storage
    localStorage.setItem('theme', theme);
    localStorage.setItem('fontSize', fontSize);
    localStorage.setItem('contrast', contrast);
    localStorage.setItem('motion', motion);
    localStorage.setItem('lang', lang);
  }, [theme, fontSize, contrast, motion, lang]);

  const resetSettings = () => {
    setTheme('dark');
    setFontSize('normal');
    setContrast('standard');
    setMotion('full');
    setLang('EN');
  };

  return (
    <header className="h-16 border-b border-border bg-background/50 backdrop-blur-sm sticky top-0 z-10 flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="md:hidden min-w-[48px] min-h-[48px]" aria-label="Menu">
          <Menu className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-heading font-semibold text-foreground tracking-tight hidden lg:block">{title}</h1>
      </div>
      
      {/* Top Header Navigation per user prompt */}
      <div className="hidden lg:flex items-center gap-1 mx-4">
        <Link href="/">
          <Button variant={location === '/' ? 'secondary' : 'ghost'} size="sm" className="font-semibold text-sm">
            <BarChart3 className="w-4 h-4 mr-2" /> Dashboard
          </Button>
        </Link>
        <Link href="/customers">
          <Button variant={location === '/customers' ? 'secondary' : 'ghost'} size="sm" className="font-semibold text-sm">
            <Users className="w-4 h-4 mr-2" /> All Customers
          </Button>
        </Link>
        <Link href="/invoices">
          <Button variant={location === '/invoices' ? 'secondary' : 'ghost'} size="sm" className="font-semibold text-sm">
            <DollarSign className="w-4 h-4 mr-2" /> Invoices
          </Button>
        </Link>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="font-semibold text-sm">
              <FileText className="w-4 h-4 mr-2" /> Reports <ChevronDown className="w-3 h-3 ml-1 opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuLabel>Financial Reports</DropdownMenuLabel>
            <DropdownMenuItem>Invoicing Summary</DropdownMenuItem>
            <DropdownMenuItem>Contract Cap Usage</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Operational Reports</DropdownMenuLabel>
            <DropdownMenuItem>Fleet TAT Status</DropdownMenuItem>
            <DropdownMenuItem>AOG History</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Link href="/help">
          <Button variant={location === '/help' ? 'secondary' : 'ghost'} size="sm" className="font-semibold text-sm">
            <HelpCircle className="w-4 h-4 mr-2" /> Help
          </Button>
        </Link>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="font-semibold text-sm ml-2 bg-primary/10 text-primary border-primary/20">
              Active Customer: ANA Group <ChevronDown className="w-3 h-3 ml-2 opacity-70" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72">
            <DropdownMenuItem className="flex justify-between">
              <span className="font-semibold">ANA Group</span>
              <span className="text-xs text-muted-foreground">73 AC | 3 WP | ¥450M</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex justify-between">
              <span className="font-semibold">JAL Cargo</span>
              <span className="text-xs text-muted-foreground">8 AC | 1 WP | ¥250M</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex justify-between">
              <span className="font-semibold">ZIPAIR</span>
              <span className="text-xs text-muted-foreground">8 AC | 0 WP | ¥100M</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex justify-between">
              <span className="font-semibold">Skymark</span>
              <span className="text-xs text-muted-foreground">15 AC | 1 WP | ¥120M</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex justify-between">
              <span className="font-semibold">Air Do</span>
              <span className="text-xs text-muted-foreground">12 AC | 0 WP | ¥80M</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex justify-between">
              <span className="font-semibold">Peach</span>
              <span className="text-xs text-muted-foreground">34 AC | 2 WP | ¥180M</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex justify-between">
              <span className="font-semibold">STARLUX</span>
              <span className="text-xs text-muted-foreground">21 AC | 0 WP | ¥300M</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex justify-between">
              <span className="font-semibold">HK Express</span>
              <span className="text-xs text-muted-foreground">28 AC | 0 WP | ¥210M</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex items-center gap-4 ml-auto">
        <div className="relative hidden xl:block">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search assets, WPs, tasks..." 
            className="h-10 w-64 rounded-md border border-input bg-background pl-9 pr-4 text-sm outline-none focus:ring-1 focus:ring-primary placeholder:text-muted-foreground/50 transition-all focus:w-80"
            aria-label="Search"
          />
        </div>
        
        <Button 
          variant="outline" 
          size="sm" 
          className="hidden md:flex gap-2 bg-background border-border/50 hover:text-primary transition-colors min-w-[48px] min-h-[48px]"
          onClick={() => setLang(lang === "EN" ? "JP" : "EN")}
          aria-label="Toggle Language"
        >
          <Globe className="h-4 w-4" />
          <span>{lang}</span>
        </Button>

        <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-primary transition-colors hover:shadow-[0_0_10px_rgba(200,16,46,0.3)] min-w-[48px] min-h-[48px]" aria-label="Notifications">
          <Bell className="h-5 w-5" />
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-primary border border-background shadow-[0_0_8px_rgba(200,16,46,0.8)]"></span>
        </Button>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary transition-colors hover:shadow-[0_0_10px_rgba(200,16,46,0.3)] min-w-[48px] min-h-[48px]" aria-label="Accessibility Settings">
              <SettingsIcon className="h-5 w-5" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-4" align="end">
            <div className="flex items-center justify-between mb-4 border-b border-border pb-2">
              <h4 className="font-semibold text-foreground flex items-center gap-2">
                <SettingsIcon className="h-4 w-4" /> Accessibility Settings
              </h4>
              <Button variant="ghost" size="sm" onClick={resetSettings} className="h-8 px-2 text-xs" aria-label="Reset Settings">
                <RefreshCcw className="h-3 w-3 mr-1" /> Reset
              </Button>
            </div>

            <div className="space-y-5">
              {/* Theme Toggle */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Theme</Label>
                <div className="flex bg-muted/50 p-1 rounded-md">
                  <button 
                    onClick={() => setTheme('light')} 
                    className={`flex-1 flex items-center justify-center gap-2 py-1.5 px-3 text-sm rounded-sm transition-colors ${theme === 'light' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                    aria-pressed={theme === 'light'}
                  >
                    <Sun className="h-4 w-4" /> Light
                  </button>
                  <button 
                    onClick={() => setTheme('dark')} 
                    className={`flex-1 flex items-center justify-center gap-2 py-1.5 px-3 text-sm rounded-sm transition-colors ${theme === 'dark' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                    aria-pressed={theme === 'dark'}
                  >
                    <Moon className="h-4 w-4" /> Dark
                  </button>
                </div>
              </div>

              {/* Font Size */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Font Size</Label>
                <div className="flex bg-muted/50 p-1 rounded-md">
                  {['normal', 'large', 'xl'].map((size) => (
                    <button 
                      key={size}
                      onClick={() => setFontSize(size)} 
                      className={`flex-1 flex items-center justify-center py-1.5 px-2 text-sm rounded-sm transition-colors capitalize ${fontSize === size ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                      aria-pressed={fontSize === size}
                    >
                      <Type className={`h-4 w-4 mr-1 ${size === 'large' ? 'scale-110' : size === 'xl' ? 'scale-125' : ''}`} />
                      {size === 'normal' ? 'Norm' : size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Contrast */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Contrast</Label>
                <div className="flex bg-muted/50 p-1 rounded-md">
                  <button 
                    onClick={() => setContrast('standard')} 
                    className={`flex-1 flex items-center justify-center gap-2 py-1.5 px-3 text-sm rounded-sm transition-colors ${contrast === 'standard' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                    aria-pressed={contrast === 'standard'}
                  >
                    Standard
                  </button>
                  <button 
                    onClick={() => setContrast('high')} 
                    className={`flex-1 flex items-center justify-center gap-2 py-1.5 px-3 text-sm rounded-sm transition-colors ${contrast === 'high' ? 'bg-background shadow-sm text-foreground font-bold' : 'text-muted-foreground hover:text-foreground'}`}
                    aria-pressed={contrast === 'high'}
                  >
                    <Contrast className="h-4 w-4" /> High
                  </button>
                </div>
              </div>

              {/* Motion */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Motion / Animation</Label>
                <div className="flex bg-muted/50 p-1 rounded-md">
                  <button 
                    onClick={() => setMotion('full')} 
                    className={`flex-1 flex items-center justify-center gap-2 py-1.5 px-3 text-sm rounded-sm transition-colors ${motion === 'full' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                    aria-pressed={motion === 'full'}
                  >
                    <Activity className="h-4 w-4" /> Full
                  </button>
                  <button 
                    onClick={() => setMotion('reduced')} 
                    className={`flex-1 flex items-center justify-center gap-2 py-1.5 px-3 text-sm rounded-sm transition-colors ${motion === 'reduced' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                    aria-pressed={motion === 'reduced'}
                  >
                    Reduced
                  </button>
                </div>
              </div>

            </div>
          </PopoverContent>
        </Popover>
      </div>
    </header>
  );
}
