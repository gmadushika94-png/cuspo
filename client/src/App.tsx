import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import WorkPackages from "@/pages/WorkPackages";
import ActionItems from "@/pages/ActionItems";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/work-packages" component={WorkPackages} />
      <Route path="/work-packages/:id" component={WorkPackages} />
      <Route path="/action-items" component={ActionItems} />
      
      {/* Placeholders for other routes so sidebar links don't 404 immediately */}
      <Route path="/contracts" component={() => <div className="p-8 text-muted-foreground">Contracts Module - Coming Soon</div>} /> 
      <Route path="/materials" component={() => <div className="p-8 text-muted-foreground">Materials Module - Coming Soon</div>} /> 
      <Route path="/admin/customers" component={() => <div className="p-8 text-muted-foreground">Admin Customer Management - Coming Soon</div>} /> 
      <Route path="/admin/config" component={() => <div className="p-8 text-muted-foreground">Admin Configuration - Coming Soon</div>} /> 

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
