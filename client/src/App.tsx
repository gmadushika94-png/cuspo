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
import { DEFAULT_SHARED_ALERT_IDS, INITIAL_OPERATIONAL_NOTES, OperationalNote } from "@/lib/mockData";

const normalizeOperationalNotes = (notes: OperationalNote[]) => notes.map(note => note.scope === 'Aircraft' ? { ...note, scope: 'General' as const } : note);

export const AppContext = createContext<{
  userRole: string;
  username: string;
  activeCustomer: string;
  sharedAlertIds: string[];
  operationalNotes: OperationalNote[];
  setActiveCustomer: (c: string) => void;
  shareAlertWithCustomer: (alertId: string) => void;
  addOperationalNote: (note: Omit<OperationalNote, 'id' | 'timestamp'>) => void;
  logout: () => void;
} | null>(null);

function Router() {
  const [userRole, setUserRole] = useState(localStorage.getItem('userRole'));
  const [username, setUsername] = useState(localStorage.getItem('username') || 'admin@aerobasemro.com');
  const [activeCustomer, setActiveCustomer] = useState(localStorage.getItem('activeCustomer') || 'ana');
  const [sharedAlertIds, setSharedAlertIds] = useState<string[]>(() => {
    const stored = localStorage.getItem('sharedAlertIds');
    return stored ? JSON.parse(stored) : DEFAULT_SHARED_ALERT_IDS;
  });
  const [operationalNotes, setOperationalNotes] = useState<OperationalNote[]>(() => {
    const stored = localStorage.getItem('operationalNotes');
    return stored ? normalizeOperationalNotes(JSON.parse(stored)) : INITIAL_OPERATIONAL_NOTES;
  });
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

  const shareAlertWithCustomer = (alertId: string) => {
    setSharedAlertIds(prev => prev.includes(alertId) ? prev : [...prev, alertId]);
  };

  const addOperationalNote = (note: Omit<OperationalNote, 'id' | 'timestamp'>) => {
    setOperationalNotes(prev => [
      ...prev,
      {
        ...note,
        id: `NOTE-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        timestamp: new Date().toISOString(),
      },
    ]);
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

  useEffect(() => {
    localStorage.setItem('sharedAlertIds', JSON.stringify(sharedAlertIds));
  }, [sharedAlertIds]);

  useEffect(() => {
    localStorage.setItem('operationalNotes', JSON.stringify(operationalNotes));
  }, [operationalNotes]);

  if (!userRole) {
    return <Login onLogin={login} />;
  }

  return (
    <AppContext.Provider value={{ userRole, username, activeCustomer, sharedAlertIds, operationalNotes, setActiveCustomer, shareAlertWithCustomer, addOperationalNote, logout }}>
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
