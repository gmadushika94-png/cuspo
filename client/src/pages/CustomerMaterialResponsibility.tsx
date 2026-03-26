import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MOCK_DATA } from "@/lib/mockData";
import { Badge } from "@/components/ui/badge";
import { Package, ArrowLeft, Search, ArrowUpDown } from "lucide-react";
import { Link, useRoute } from "wouter";
import { useContext, useState, useMemo } from "react";
import { AppContext } from "@/App";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function CustomerMaterialResponsibility() {
  const [match, params] = useRoute("/customer-materials/:status");
  const ctx = useContext(AppContext);
  
  const statusParam = match ? params.status : null;
  const statusFilter = statusParam === 'awaiting' ? 'Awaiting' : statusParam === 'received' ? 'Received' : null;

  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<string>("aircraftId");
  const [sortDirection, setSortDirection] = useState<'asc'|'desc'>("asc");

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

  let baseMaterials = MOCK_DATA.customerMaterials.filter(mat => 
    activeWPs.some(wp => wp.id === mat.workPackageId)
  );

  // Apply status filter if present
  if (statusFilter) {
    baseMaterials = baseMaterials.filter(mat => mat.status?.toLowerCase() === statusFilter.toLowerCase());
  }

  const toggleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const processedMaterials = useMemo(() => {
    let result = [...baseMaterials];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(mat => 
        mat.aircraftId.toLowerCase().includes(q) ||
        mat.workPackageId.toLowerCase().includes(q) ||
        mat.part.toLowerCase().includes(q) ||
        mat.partNumber.toLowerCase().includes(q) ||
        (mat.fulfillmentMethod && mat.fulfillmentMethod.toLowerCase().includes(q))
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
  }, [baseMaterials, searchQuery, sortField, sortDirection]);

  const isCustomer = ctx?.userRole === 'Customer';

  return (
    <AppShell title="Customer Material Responsibility">
      <div className="space-y-6">
        <Link href="/">
          <Button variant="ghost" size="sm" className="pl-0 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
          </Button>
        </Link>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <h1 className="text-2xl font-heading font-bold flex items-center gap-2">
            <Package className="w-6 h-6 text-primary" />
            Customer Material Responsibility {statusFilter ? `(${statusFilter === 'Pending' ? 'Awaiting' : 'Received'})` : ''}
          </h1>
          
          <div className="relative w-full md:w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              type="text" 
              placeholder="Search part, aircraft..." 
              className="pl-9 bg-background"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <Card className="card-technical overflow-hidden border-t-4 border-t-primary">
          <div className="overflow-x-auto max-h-[650px] overflow-y-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border/50 sticky top-0 z-10">
                <tr>
                  <th className="px-4 py-3 font-medium cursor-pointer hover:bg-muted/50" onClick={() => toggleSort('aircraftId')}>
                    <div className="flex items-center gap-1">Aircraft <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th className="px-4 py-3 font-medium cursor-pointer hover:bg-muted/50" onClick={() => toggleSort('workPackageId')}>
                    <div className="flex items-center gap-1">Work Package <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th className="px-4 py-3 font-medium cursor-pointer hover:bg-muted/50" onClick={() => toggleSort('part')}>
                    <div className="flex items-center gap-1">Part Name <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th className="px-4 py-3 font-medium cursor-pointer hover:bg-muted/50" onClick={() => toggleSort('partNumber')}>
                    <div className="flex items-center gap-1">Part Number <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th className="px-4 py-3 font-medium text-center cursor-pointer hover:bg-muted/50" onClick={() => toggleSort('qty')}>
                    <div className="flex items-center justify-center gap-1">Qty <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th className="px-4 py-3 font-medium text-center cursor-pointer hover:bg-muted/50" onClick={() => toggleSort('fulfillmentMethod')}>
                    <div className="flex items-center justify-center gap-1">Fulfillment Method <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th className="px-4 py-3 font-medium text-center cursor-pointer hover:bg-muted/50" onClick={() => toggleSort('eta')}>
                    <div className="flex items-center justify-center gap-1">ETA <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th className="px-4 py-3 font-medium text-center cursor-pointer hover:bg-muted/50" onClick={() => toggleSort('status')}>
                    <div className="flex items-center justify-center gap-1">Status <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {processedMaterials.map((mat, idx) => (
                  <tr key={idx} className={`border-b border-border/50 last:border-0 hover:bg-muted/10 ${mat.status === 'Awaiting' ? 'bg-warning/5' : ''}`}>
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
                      <Badge variant="outline" className={`text-[10px] ${mat.status === 'Awaiting' ? 'bg-warning/20 text-warning-foreground border-warning/40' : 'bg-success/10 text-success border-success/30'}`}>
                        {mat.status === 'Awaiting' ? 'Awaiting' : 'Received'}
                      </Badge>
                    </td>
                  </tr>
                ))}
                {processedMaterials.length === 0 && (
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
