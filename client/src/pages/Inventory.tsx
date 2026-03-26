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

  const [searchQuery, setSearchQuery] = useState("");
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

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(item => 
        item.warehouse.toLowerCase().includes(q) ||
        item.partNumber.toLowerCase().includes(q) ||
        item.part.toLowerCase().includes(q) ||
        (item.reservedAircraft && item.reservedAircraft.toLowerCase().includes(q))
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
  }, [baseInventory, searchQuery, sortField, sortDirection]);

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
          
          <div className="relative w-full md:w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              type="text" 
              placeholder="Search warehouse, part..." 
              className="pl-9 bg-background"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <Card className="card-technical overflow-hidden border-t-4 border-t-primary">
          <div className="overflow-x-auto max-h-[650px] overflow-y-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border sticky top-0 z-10">
                <tr>
                  <th scope="col" className="px-6 py-4 font-medium cursor-pointer hover:bg-muted/50" onClick={() => toggleSort('warehouse')}>
                    <div className="flex items-center gap-1">Warehouse <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th scope="col" className="px-6 py-4 font-medium cursor-pointer hover:bg-muted/50" onClick={() => toggleSort('partNumber')}>
                    <div className="flex items-center gap-1">Part Number <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th scope="col" className="px-6 py-4 font-medium cursor-pointer hover:bg-muted/50" onClick={() => toggleSort('part')}>
                    <div className="flex items-center gap-1">Part Name <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th scope="col" className="px-6 py-4 font-medium text-center cursor-pointer hover:bg-muted/50" onClick={() => toggleSort('stockLevel')}>
                    <div className="flex items-center justify-center gap-1">Stock Level <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th scope="col" className="px-6 py-4 font-medium text-center cursor-pointer hover:bg-muted/50" onClick={() => toggleSort('threshold')}>
                    <div className="flex items-center justify-center gap-1">Threshold <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th scope="col" className="px-6 py-4 font-medium text-center">Stock Status</th>
                  <th scope="col" className="px-6 py-4 font-medium text-center cursor-pointer hover:bg-muted/50" onClick={() => toggleSort('expiryDate')}>
                    <div className="flex items-center justify-center gap-1">Expiry / Due Date <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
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