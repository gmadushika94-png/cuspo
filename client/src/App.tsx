import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState } from "react";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import WorkPackages from "@/pages/WorkPackages";
import ActionItems from "@/pages/ActionItems";
import NonRoutines from "@/pages/NonRoutines";
import NonRoutineDetail from "@/pages/NonRoutineDetail";
import Contracts from "@/pages/Contracts";
import Login from "@/pages/Login";
import { CustomerProvider } from "@/contexts/CustomerContext";

function Router() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  if (!isAuthenticated) {
    return <Login onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <CustomerProvider>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/work-packages" component={WorkPackages} />
        <Route path="/work-packages/:id" component={WorkPackages} />
        <Route path="/non-routines" component={NonRoutines} />
        <Route path="/non-routines/:id" component={NonRoutineDetail} />
        <Route path="/action-items" component={ActionItems} />
        <Route path="/contracts" component={Contracts} />
  
        <Route component={NotFound} />
      </Switch>
    </CustomerProvider>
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
