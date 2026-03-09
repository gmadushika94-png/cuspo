import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MOCK_DATA } from "@/lib/mockData";
import { AppContext } from "@/App";
import { useContext } from "react";
import { Package, MapPin, Plane, Settings } from "lucide-react";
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
                  {ctx?.userRole === 'MRO Admin' && (
                    <th scope="col" className="px-6 py-4 font-medium" tabIndex={0}>Customer</th>
                  )}
                  <th scope="col" className="px-6 py-4 font-medium" tabIndex={0}>Warehouse</th>
                  <th scope="col" className="px-6 py-4 font-medium" tabIndex={0}>Part Name</th>
                  <th scope="col" className="px-6 py-4 font-medium" tabIndex={0}>Part Number</th>
                  <th scope="col" className="px-6 py-4 font-medium text-center" tabIndex={0}>Quantity</th>
                  <th scope="col" className="px-6 py-4 font-medium text-right" tabIndex={0}>Reserved Aircraft</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map((item, i) => (
                  <tr key={i} className="border-b border-border/50 hover:bg-muted/10 transition-colors">
                    {ctx?.userRole === 'MRO Admin' && (
                      <td className="px-6 py-4 font-medium">
                        <Badge variant="outline" className="bg-background">{item.customer}</Badge>
                      </td>
                    )}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        {item.warehouse}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium flex items-center gap-2">
                      <Settings className="w-4 h-4 text-muted-foreground" />
                      {item.part}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs">{item.partNumber}</td>
                    <td className="px-6 py-4 text-center">
                      <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">
                        {item.qty}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 text-muted-foreground font-mono">
                        {item.reservedAircraft}
                        <Plane className="w-3.5 h-3.5" />
                      </div>
                    </td>
                  </tr>
                ))}
                {inventory.length === 0 && (
                  <tr>
                    <td colSpan={ctx?.userRole === 'MRO Admin' ? 6 : 5} className="px-6 py-8 text-center text-muted-foreground">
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