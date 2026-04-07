import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState, createContext, useEffect } from "react";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import WorkPackages from "@/pages/WorkPackages";
import ActionItems from "@/pages/ActionItems";
import NonRoutines from "@/pages/NonRoutines";
import NonRoutineDetail from "@/pages/NonRoutineDetail";
import Contracts from "@/pages/Contracts";
import CustomersOverview from "@/pages/CustomersOverview";
import Invoices from "@/pages/Invoices";
import Inventory from "@/pages/Inventory";
import CustomerMaterialResponsibility from "@/pages/CustomerMaterialResponsibility";
import Help from "@/pages/Help";
import Login from "@/pages/Login";

export const AppContext = createContext<{
  userRole: string;
  username: string;
  activeCustomer: string;
  setActiveCustomer: (c: string) => void;
  logout: () => void;
} | null>(null);

function Router() {
  const [userRole, setUserRole] = useState(localStorage.getItem('userRole'));
  const [username, setUsername] = useState(localStorage.getItem('username') || 'admin@aerobasemro.com');
  const [activeCustomer, setActiveCustomer] = useState(localStorage.getItem('activeCustomer') || 'ana');
  const [, setLocation] = useLocation();

  const login = (role: string, email: string, customer?: string) => {
    localStorage.setItem('userRole', role);
    localStorage.setItem('username', email);
    setUsername(email);
    if (customer) {
      localStorage.setItem('activeCustomer', customer);
      setActiveCustomer(customer);
    } else {
      localStorage.setItem('activeCustomer', 'ana');
      setActiveCustomer('ana');
    }
    setUserRole(role);
    
    if (role === 'MRO Admin') {
      setLocation('/customers');
    } else {
      setLocation('/');
    }
  };

  const logout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('username');
    setUserRole(null);
    setLocation('/');
  };

  useEffect(() => {
    localStorage.setItem('activeCustomer', activeCustomer);
  }, [activeCustomer]);

  if (!userRole) {
    return <Login onLogin={login} />;
  }

  return (
    <AppContext.Provider value={{ userRole, username, activeCustomer, setActiveCustomer, logout }}>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/customers" component={CustomersOverview} />
        <Route path="/invoices" component={Invoices} />
        <Route path="/inventory" component={Inventory} />
        <Route path="/customer-materials" component={CustomerMaterialResponsibility} />
        <Route path="/customer-materials/:status" component={CustomerMaterialResponsibility} />
        <Route path="/help" component={Help} />
        <Route path="/work-packages" component={WorkPackages} />
        <Route path="/work-packages/:id" component={WorkPackages} />
        <Route path="/non-routines" component={NonRoutines} />
        <Route path="/non-routines/:id" component={NonRoutineDetail} />
        <Route path="/action-items" component={ActionItems} />
        <Route path="/contracts" component={Contracts} />

        <Route component={NotFound} />
      </Switch>
    </AppContext.Provider>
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
