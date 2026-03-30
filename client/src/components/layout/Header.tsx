import { Bell, Search, Menu, Globe, Settings as SettingsIcon, Sun, Moon, Contrast, Type, Activity, RefreshCcw, ChevronDown, BarChart3, Users, FileText, DollarSign, HelpCircle, LogOut, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect, useContext } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Link, useLocation } from "wouter";
import { AppContext } from "@/App";

export function Header({ title = "MRO Portal" }: { title?: string }) {
  const [lang, setLang] = useState(localStorage.getItem('lang') || "EN");
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [fontSize, setFontSize] = useState(localStorage.getItem('fontSize') || 'normal');
  const [contrast, setContrast] = useState(localStorage.getItem('contrast') || 'standard');
  const [motion, setMotion] = useState(localStorage.getItem('motion') || 'full');
  const [location] = useLocation();
  const ctx = useContext(AppContext);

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
        {(location !== '/' || new URLSearchParams(window.location.search).get('from') === 'customers') && (
          <Button variant="ghost" size="sm" onClick={() => window.history.back()} className="text-muted-foreground hover:text-foreground hidden lg:flex mr-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 mr-1"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
            Back
          </Button>
        )}
        <h1 className="text-xl font-heading font-semibold text-foreground tracking-tight hidden lg:block">{title}</h1>
      </div>
      
      <div className="hidden lg:flex items-center gap-1 mx-4">
        {ctx?.userRole === 'MRO Admin' && location !== '/customers' && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="font-semibold text-sm ml-2 bg-primary/10 text-primary border-primary/20">
                Active Customer: {ctx?.activeCustomer === 'ana' ? 'ANA Group' : ctx?.activeCustomer === 'peach' ? 'Peach Aviation' : ctx?.activeCustomer === 'skymark' ? 'Skymark Airlines' : ctx?.activeCustomer === 'global_cargo' ? 'Global Cargo' : ctx?.activeCustomer} <ChevronDown className="w-3 h-3 ml-2 opacity-70" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              <DropdownMenuItem className="flex justify-between" onClick={() => ctx?.setActiveCustomer('ana')}>
                <span className="font-semibold">ANA Group</span>
                <span className="text-xs text-muted-foreground">7 AC</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="flex justify-between" onClick={() => ctx?.setActiveCustomer('peach')}>
                <span className="font-semibold">Peach Aviation</span>
                <span className="text-xs text-muted-foreground">3 AC</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="flex justify-between" onClick={() => ctx?.setActiveCustomer('skymark')}>
                <span className="font-semibold">Skymark Airlines</span>
                <span className="text-xs text-muted-foreground">2 AC</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="flex justify-between" onClick={() => ctx?.setActiveCustomer('global_cargo')}>
                <span className="font-semibold">Global Cargo</span>
                <span className="text-xs text-muted-foreground">2 AC</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="flex justify-between" onClick={() => ctx?.setActiveCustomer('zipair')}>
                <span className="font-semibold">ZIPAIR</span>
                <span className="text-xs text-muted-foreground">0 AC</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="flex justify-between" onClick={() => ctx?.setActiveCustomer('airdo')}>
                <span className="font-semibold">Air Do</span>
                <span className="text-xs text-muted-foreground">0 AC</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="flex justify-between" onClick={() => ctx?.setActiveCustomer('starlux')}>
                <span className="font-semibold">STARLUX</span>
                <span className="text-xs text-muted-foreground">0 AC</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="flex justify-between" onClick={() => ctx?.setActiveCustomer('hkexpress')}>
                <span className="font-semibold">HK Express</span>
                <span className="text-xs text-muted-foreground">0 AC</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      <div className="flex items-center gap-4 ml-auto">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="hidden md:flex gap-2 bg-background border-border/50 hover:text-primary transition-colors h-9">
              <Download className="h-4 w-4" /> Export Portal Data
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">📊 EXPORT OPTIONS:</DropdownMenuLabel>
            <DropdownMenuItem>├─ [PDF] Work Package Summary</DropdownMenuItem>
            <DropdownMenuItem>├─ [Excel] All WP + Approvals</DropdownMenuItem>
            <DropdownMenuItem>├─ [PDF] Contract Status Report</DropdownMenuItem>
            <DropdownMenuItem>└─ [CSV] Strip Report</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="relative hidden xl:block">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search assets, WPs, tasks..." 
            className="h-10 w-64 rounded-md border border-input bg-background pl-9 pr-4 text-sm outline-none focus:ring-1 focus:ring-primary placeholder:text-muted-foreground/50 transition-all focus:w-80"
            aria-label="Search"
          />
        </div>
        
        <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-primary transition-colors hover:shadow-[0_0_10px_rgba(200,16,46,0.3)] min-w-[48px] min-h-[48px]" aria-label="Notifications">
          <Bell className="h-5 w-5" />
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-primary border border-background shadow-[0_0_8px_rgba(200,16,46,0.8)]"></span>
        </Button>
        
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
        <Button variant="ghost" size="sm" onClick={ctx?.logout} className="text-muted-foreground hover:text-foreground hidden md:flex min-w-[48px] min-h-[48px]">
          <LogOut className="w-4 h-4" /> 
        </Button>
      </div>
    </header>
  );
}
