import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MOCK_DATA } from "@/lib/mockData";
import { AppContext } from "@/App";
import { useContext, useState, useMemo } from "react";
import { DynamicFilters, FilterField } from "@/components/DynamicFilters";
import { Package, MapPin, Plane, Settings, AlertTriangle, CheckCircle2, Clock, Search, ArrowUpDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";

import { Link, useLocation } from "wouter";
export default function Inventory() {
  const ctx = useContext(AppContext);

  // Filter inventory based on role and selected customer
  const baseInventory = MOCK_DATA.customerInventory.filter(item => {
    if (ctx?.userRole === 'Customer') return true; 
    if (ctx?.activeCustomer === 'ana') return item.customer === 'Global Airways';
    if (ctx?.activeCustomer === 'peach') return item.customer === 'Nova Airlines';
    if (ctx?.activeCustomer === 'skymark') return item.customer === 'Horizon Air';
    return false;
  });

  const [searchParams] = useLocation();
  const searchFilter = new URLSearchParams(window.location.search).get('search') || "";

  const [filters, setFilters] = useState({
    warehouse: "",
    partNumber: "",
    part: searchFilter,
    stockLevel: "",
    threshold: "",
    expiryDate: ""
  });
  
  
  const filterFields: FilterField[] = [
    { key: 'warehouse', label: 'Warehouse', defaultVisible: true },
    { key: 'partNumber', label: 'Part Number', defaultVisible: true },
    { key: 'part', label: 'Part Name', defaultVisible: false },
    { key: 'stockLevel', label: 'Stock Level', defaultVisible: false },
    { key: 'threshold', label: 'Threshold', defaultVisible: false },
    { key: 'expiryDate', label: 'Expiry / Due Date', defaultVisible: false }
  ];

  const [sortField, setSortField] = useState<string>("warehouse");
  const [sortDirection, setSortDirection] = useState<'asc'|'desc'>("asc");

  const toggleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const processedInventory = useMemo(() => {
    let result = [...baseInventory];

    const hasFilters = Object.values(filters).some(val => val !== "");
    if (hasFilters) {
      result = result.filter(item => 
        (filters.warehouse === "" || item.warehouse.toLowerCase().includes(filters.warehouse.toLowerCase())) &&
        (filters.partNumber === "" || item.partNumber.toLowerCase().includes(filters.partNumber.toLowerCase())) &&
        (filters.part === "" || item.part.toLowerCase().includes(filters.part.toLowerCase())) &&
        (filters.stockLevel === "" || item.stockLevel.toString().includes(filters.stockLevel)) &&
        (filters.threshold === "" || item.threshold.toString().includes(filters.threshold)) &&
        (filters.expiryDate === "" || (item.expiryDate && item.expiryDate.toLowerCase().includes(filters.expiryDate.toLowerCase())))
      );
    }

    result.sort((a, b) => {
      const valA: any = a[sortField as keyof typeof a];
      const valB: any = b[sortField as keyof typeof b];

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [baseInventory, filters, sortField, sortDirection]);

  const getStockStatus = (stockLevel: number, threshold: number) => {
    if (stockLevel < threshold) return { label: 'Low Stock', color: 'bg-destructive/10 text-destructive border-destructive/20', icon: AlertTriangle };
    return { label: 'OK', color: 'bg-success/10 text-success border-success/20', icon: CheckCircle2 };
  };

  const getExpiryStatus = (expiryDate: string) => {
    const today = new Date('2026-03-30');
    const expiry = new Date(expiryDate);
    const diffTime = Math.abs(expiry.getTime() - today.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    
    if (expiry < today) return { label: 'Expired', color: 'bg-destructive/10 text-destructive border-destructive/20' };
    if (diffDays <= 60) return { label: 'Expiring Soon', color: 'bg-warning/10 text-warning-foreground border-warning/20' };
    return { label: 'OK', color: 'bg-success/10 text-success border-success/20' };
  };

  return (
    <AppShell title="Customer Inventory">
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
          <div>
            <h1 className="text-2xl font-heading font-bold flex items-center gap-2">
              <Package className="w-6 h-6 text-primary" /> 
              Customer Materials Inventory
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">Parts and materials stored across MRO facilities</p>
          </div>
          <div className="flex items-center gap-4">
             <Badge variant="secondary" className="font-mono">
              {processedInventory.length} Records
            </Badge>
            <Button variant="outline" size="sm" className="gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
              Export
            </Button>
          </div>
        </div>

        <DynamicFilters fields={filterFields} filters={filters} setFilters={setFilters} />

        <Card className="card-technical overflow-hidden border-t-4 border-t-primary">
          <div className="overflow-x-auto max-h-[650px] overflow-y-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border sticky top-0 z-10">
                <tr>
                  <th scope="col" className="px-6 py-4 font-medium">
                    <div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('warehouse')}>Warehouse <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th scope="col" className="px-6 py-4 font-medium">
                    <div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('partNumber')}>Part Number <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th scope="col" className="px-6 py-4 font-medium">
                    <div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('part')}>Part Name <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th scope="col" className="px-6 py-4 font-medium text-center">
                    <div className="flex items-center justify-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('stockLevel')}>Stock Level <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th scope="col" className="px-6 py-4 font-medium text-center">
                    <div className="flex items-center justify-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('threshold')}>Threshold <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th scope="col" className="px-6 py-4 font-medium text-center">Stock Status</th>
                  <th scope="col" className="px-6 py-4 font-medium text-center">
                    <div className="flex items-center justify-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('expiryDate')}>Expiry / Due Date <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th scope="col" className="px-6 py-4 font-medium text-center">Expiry Status</th>
                </tr>
              </thead>
              <tbody>
                {processedInventory.map((item, i) => {
                  const stockStatus = getStockStatus(item.stockLevel || 0, item.threshold || 0);
                  const expiryStatus = getExpiryStatus(item.expiryDate || '2099-12-31');
                  const StatusIcon = stockStatus.icon;
                  
                  return (
                    <tr key={i} className="border-b border-border/50 hover:bg-muted/10 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-muted-foreground" />
                          {item.warehouse}
                        </div>
                      </td>
                      <td className="px-6 py-4 font-mono text-xs">{item.partNumber}</td>
                      <td className="px-6 py-4 font-medium flex items-center gap-2">
                        <Settings className="w-4 h-4 text-muted-foreground" />
                        {item.part}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="font-mono font-medium text-base">{item.stockLevel}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="font-mono text-muted-foreground">{item.threshold}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Badge variant="outline" className={`gap-1 ${stockStatus.color}`}>
                          <StatusIcon className="w-3 h-3" />
                          {stockStatus.label}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-center font-mono text-xs">
                        <div className="flex items-center justify-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                          {item.expiryDate}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Badge variant="outline" className={expiryStatus.color}>
                          {expiryStatus.label}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
                {processedInventory.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-6 py-8 text-center text-muted-foreground">
                      No inventory records found for the selected criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}