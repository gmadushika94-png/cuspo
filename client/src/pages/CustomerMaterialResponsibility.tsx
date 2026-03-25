import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MOCK_DATA } from "@/lib/mockData";
import { Badge } from "@/components/ui/badge";
import { Package, ArrowLeft } from "lucide-react";
import { Link, useRoute } from "wouter";
import { useContext } from "react";
import { AppContext } from "@/App";
import { Button } from "@/components/ui/button";

export default function CustomerMaterialResponsibility() {
  const [match, params] = useRoute("/customer-materials/:status");
  const ctx = useContext(AppContext);
  
  const statusParam = match ? params.status : null;
  const statusFilter = statusParam === 'pending' ? 'Pending' : statusParam === 'received' ? 'Received' : null;

  // Filter based on active customer for Admin, or show all (mock logic) for Customer
  let activeWPs = MOCK_DATA.activeWorkPackages;
  if (ctx?.userRole === 'MRO Admin' && ctx.activeCustomer !== 'jal_cargo') {
    const customerMap: Record<string, string> = {
      'ana': 'ANA Group',
      'peach': 'Peach Aviation',
      'skymark': 'Skymark Airlines'
    };
    const cName = customerMap[ctx.activeCustomer || 'ana'];
    activeWPs = MOCK_DATA.activeWorkPackages.filter(wp => wp.aircraft.operator === cName);
  } else if (ctx?.userRole === 'MRO Admin' && ctx.activeCustomer === 'jal_cargo') {
    activeWPs = MOCK_DATA.activeWorkPackages.filter(wp => wp.aircraft.operator === 'JAL Cargo');
  }

  let customerMaterials = MOCK_DATA.customerMaterials.filter(mat => 
    activeWPs.some(wp => wp.id === mat.workPackageId)
  );

  // Apply status filter if present
  if (statusFilter) {
    customerMaterials = customerMaterials.filter(mat => mat.status?.toLowerCase() === statusFilter.toLowerCase());
  }

  const isCustomer = ctx?.userRole === 'Customer';

  return (
    <AppShell title="Customer Material Responsibility">
      <div className="space-y-6">
        <Link href="/">
          <Button variant="ghost" size="sm" className="pl-0 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
          </Button>
        </Link>
        
        <h1 className="text-2xl font-heading font-bold flex items-center gap-2">
          <Package className="w-6 h-6 text-primary" />
          Customer Material Responsibility {statusFilter ? `(${statusFilter === 'Pending' ? 'Awaiting' : 'Received'})` : ''}
        </h1>

        <Card className="card-technical overflow-hidden border-t-4 border-t-primary">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border/50">
                <tr>
                  <th className="px-4 py-3 font-medium">Aircraft</th>
                  <th className="px-4 py-3 font-medium">Work Package</th>
                  <th className="px-4 py-3 font-medium">Part Name</th>
                  <th className="px-4 py-3 font-medium">Part Number</th>
                  <th className="px-4 py-3 font-medium text-center">Qty</th>
                  <th className="px-4 py-3 font-medium text-center">Fulfillment Method</th>
                  <th className="px-4 py-3 font-medium text-center">ETA</th>
                  <th className="px-4 py-3 font-medium text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {customerMaterials.map((mat, idx) => (
                  <tr key={idx} className={`border-b border-border/50 last:border-0 hover:bg-muted/10 ${mat.status === 'Pending' ? 'bg-warning/5' : ''}`}>
                    <td className="px-4 py-3 font-mono font-medium">{mat.aircraftId}</td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{mat.workPackageId}</td>
                    <td className="px-4 py-3">{mat.part}</td>
                    <td className="px-4 py-3 font-mono text-xs">{mat.partNumber}</td>
                    <td className="px-4 py-3 text-center">
                      <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">{mat.qty}</Badge>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {isCustomer ? (
                        <select className="w-full max-w-[150px] text-xs px-2 py-1 rounded bg-background border border-border" defaultValue={mat.fulfillmentMethod || "On Aircraft"}>
                          <option value="On Aircraft">On Aircraft</option>
                          <option value="Drop Ship">Drop Ship</option>
                          <option value="Send from Customer">Send from Customer</option>
                        </select>
                      ) : (
                        <span className="text-xs">{mat.fulfillmentMethod || "On Aircraft"}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {isCustomer ? (
                        <input type="date" className="w-full max-w-[130px] text-xs px-2 py-1 rounded bg-background border border-border" defaultValue={mat.eta || ""} />
                      ) : (
                        <span className="text-xs">{mat.eta || "-"}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Badge variant="outline" className={`text-[10px] ${mat.status === 'Pending' ? 'bg-warning/20 text-warning-foreground border-warning/40' : 'bg-success/10 text-success border-success/30'}`}>
                        {mat.status === 'Pending' ? 'Pending from Customer' : 'Received'}
                      </Badge>
                    </td>
                  </tr>
                ))}
                {customerMaterials.length === 0 && (
                  <tr><td colSpan={8} className="px-4 py-6 text-center text-muted-foreground">No materials found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
