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

function Router({ activeCustomer, setActiveCustomer }: { activeCustomer: string, setActiveCustomer: (c: string) => void }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  if (!isAuthenticated) {
    return <Login onLogin={(customer) => {
      setActiveCustomer(customer);
      setIsAuthenticated(true);
    }} />;
  }

  return (
    <Switch>
      <Route path="/">
        <Dashboard activeCustomer={activeCustomer} />
      </Route>
      <Route path="/work-packages">
        <WorkPackages activeCustomer={activeCustomer} />
      </Route>
      <Route path="/work-packages/:id">
        <WorkPackages activeCustomer={activeCustomer} />
      </Route>
      <Route path="/non-routines">
        <NonRoutines activeCustomer={activeCustomer} />
      </Route>
      <Route path="/non-routines/:id">
        <NonRoutineDetail activeCustomer={activeCustomer} />
      </Route>
      <Route path="/action-items">
        <ActionItems activeCustomer={activeCustomer} />
      </Route>
      <Route path="/contracts">
        <Contracts activeCustomer={activeCustomer} />
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [activeCustomer, setActiveCustomer] = useState("ANA");

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router activeCustomer={activeCustomer} setActiveCustomer={setActiveCustomer} />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
