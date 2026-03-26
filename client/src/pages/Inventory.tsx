import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MOCK_DATA } from "@/lib/mockData";
import { AppContext } from "@/App";
import { useContext, useState, useMemo } from "react";
import { Package, MapPin, Plane, Settings, AlertTriangle, CheckCircle2, Clock, Search, ArrowUpDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Inventory() {
  const ctx = useContext(AppContext);

  // Filter inventory based on role and selected customer
  const baseInventory = MOCK_DATA.customerInventory.filter(item => {
    if (ctx?.userRole === 'Customer') return true; 
    if (ctx?.activeCustomer === 'ana') return item.customer === 'ANA Group';
    if (ctx?.activeCustomer === 'peach') return item.customer === 'Peach Aviation';
    if (ctx?.activeCustomer === 'skymark') return item.customer === 'Skymark Airlines';
    return false;
  });

  const [filters, setFilters] = useState({
    warehouse: "",
    partNumber: "",
    part: "",
    stockLevel: "",
    threshold: "",
    expiryDate: ""
  });
  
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
    const today = new Date('2026-03-24');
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
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-heading font-bold flex items-center gap-2">
              <Package className="w-6 h-6 text-primary" /> 
              Customer Materials Inventory
            </h1>
            <p className="text-muted-foreground mt-1">Parts and materials stored across MRO facilities</p>
          </div>
        </div>

        <Card className="mb-6 border-border/50 bg-muted/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-4 text-sm font-semibold">
              <Search className="w-4 h-4" /> Filters
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Warehouse</label><Input placeholder="Filter..." value={filters.warehouse} onChange={e => setFilters({...filters, warehouse: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Part Number</label><Input placeholder="Filter..." value={filters.partNumber} onChange={e => setFilters({...filters, partNumber: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Part Name</label><Input placeholder="Filter..." value={filters.part} onChange={e => setFilters({...filters, part: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Stock Level</label><Input placeholder="Filter..." value={filters.stockLevel} onChange={e => setFilters({...filters, stockLevel: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Threshold</label><Input placeholder="Filter..." value={filters.threshold} onChange={e => setFilters({...filters, threshold: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Expiry / Due Date</label><Input placeholder="Filter..." value={filters.expiryDate} onChange={e => setFilters({...filters, expiryDate: e.target.value})} className="h-8 text-xs" /></div>
            </div>
          </CardContent>
        </Card>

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