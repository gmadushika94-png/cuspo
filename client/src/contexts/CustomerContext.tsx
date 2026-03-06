import { createContext, useContext, useState, ReactNode } from "react";

export type Customer = 'ANA' | 'JAL Cargo' | 'ZIPAIR' | 'Skymark' | 'Air Do' | 'Peach' | 'STARLUX' | 'HK Express';

interface CustomerContextType {
  activeCustomer: Customer;
  setActiveCustomer: (customer: Customer) => void;
}

const CustomerContext = createContext<CustomerContextType | undefined>(undefined);

export function CustomerProvider({ children }: { children: ReactNode }) {
  const [activeCustomer, setActiveCustomer] = useState<Customer>('ANA');

  return (
    <CustomerContext.Provider value={{ activeCustomer, setActiveCustomer }}>
      {children}
    </CustomerContext.Provider>
  );
}

export function useCustomer() {
  const context = useContext(CustomerContext);
  if (context === undefined) {
    throw new Error('useCustomer must be used within a CustomerProvider');
  }
  return context;
}
