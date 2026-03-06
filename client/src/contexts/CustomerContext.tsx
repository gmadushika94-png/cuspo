import React, { createContext, useContext, useState, useEffect } from 'react';

type CustomerContextType = {
  activeCustomer: string;
  setActiveCustomer: (customer: string) => void;
};

const CustomerContext = createContext<CustomerContextType | undefined>(undefined);

export const CustomerProvider = ({ children }: { children: React.ReactNode }) => {
  const [activeCustomer, setActiveCustomer] = useState(localStorage.getItem('selectedCustomer') || 'ANA');

  useEffect(() => {
    localStorage.setItem('selectedCustomer', activeCustomer);
  }, [activeCustomer]);

  return (
    <CustomerContext.Provider value={{ activeCustomer, setActiveCustomer }}>
      {children}
    </CustomerContext.Provider>
  );
};

export const useCustomer = () => {
  const context = useContext(CustomerContext);
  if (!context) throw new Error('useCustomer must be used within CustomerProvider');
  return context;
};
