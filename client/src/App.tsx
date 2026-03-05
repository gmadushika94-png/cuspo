import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import WorkPackages from "@/pages/WorkPackages";
import ActionItems from "@/pages/ActionItems";
import NonRoutines from "@/pages/NonRoutines";
import NonRoutineDetail from "@/pages/NonRoutineDetail";
import Contracts from "@/pages/Contracts";

function Router() {
  return (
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
