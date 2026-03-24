import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MOCK_DATA } from "@/lib/mockData";
import { AppContext } from "@/App";
import { useContext } from "react";
import { Package, MapPin, Plane, Settings, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Inventory() {
  const ctx = useContext(AppContext);

  // Filter inventory based on role and selected customer
  const inventory = MOCK_DATA.customerInventory.filter(item => {
    if (ctx?.userRole === 'Customer') return true; // Show all for current mocked customer logic (since activeCustomer determines it)
    
    // Admin filtering
    if (ctx?.activeCustomer === 'ana') return item.customer === 'ANA Group';
    if (ctx?.activeCustomer === 'peach') return item.customer === 'Peach Aviation';
    if (ctx?.activeCustomer === 'skymark') return item.customer === 'Skymark Airlines';
    return false;
  });

  const getStockStatus = (stockLevel: number, threshold: number) => {
    if (stockLevel <= threshold) return { label: 'Low Stock', color: 'bg-destructive/10 text-destructive border-destructive/20', icon: AlertTriangle };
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
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-heading font-bold flex items-center gap-2">
              <Package className="w-6 h-6 text-primary" /> 
              Customer Materials Inventory
            </h1>
            <p className="text-muted-foreground mt-1">Parts and materials stored across MRO facilities</p>
          </div>
        </div>

        <Card className="card-technical overflow-hidden border-t-4 border-t-primary">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border">
                <tr>
                  <th scope="col" className="px-6 py-4 font-medium" tabIndex={0}>Warehouse</th>
                  <th scope="col" className="px-6 py-4 font-medium" tabIndex={0}>Part Number</th>
                  <th scope="col" className="px-6 py-4 font-medium" tabIndex={0}>Part Name</th>
                  <th scope="col" className="px-6 py-4 font-medium text-center" tabIndex={0}>Stock Level</th>
                  <th scope="col" className="px-6 py-4 font-medium text-center" tabIndex={0}>Threshold</th>
                  <th scope="col" className="px-6 py-4 font-medium text-center" tabIndex={0}>Stock Status</th>
                  <th scope="col" className="px-6 py-4 font-medium text-center" tabIndex={0}>Expiry / Due Date</th>
                  <th scope="col" className="px-6 py-4 font-medium text-center" tabIndex={0}>Expiry Status</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map((item, i) => {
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
                {inventory.length === 0 && (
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