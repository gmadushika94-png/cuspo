import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MOCK_DATA } from "@/lib/mockData";
import { Link } from "wouter";
import { AppContext } from "@/App";
import { useContext, useState, useMemo } from "react";
import { DynamicFilters, FilterField } from "@/components/DynamicFilters";
import { Search, ArrowUpDown } from "lucide-react";

export default function ActionItems() {
  const ctx = useContext(AppContext);
  const [doneItems, setDoneItems] = useState<string[]>([]);

  
  const baseItems = (MOCK_DATA.actionItems || []).reduce((acc, item) => {
    // Only keep unique items by relatedItemId or id, EXCEPT for invoices which we want multiple of if they exist
    const key = item.type.includes('Invoice') ? item.id : (item.relatedItemId || item.id);
    if (!acc.has(key)) {
      acc.set(key, item);
    }
    return acc;
  }, new Map()).values();

  const [invoicesState] = useState(MOCK_DATA.invoices);
  
  const filteredItems = Array.from(baseItems).filter((item: any) => {
    if (doneItems.includes(item.id)) return false;
    
    if (item.type.includes('NR Approval') && item.relatedItemId) {
      const nr = MOCK_DATA.nonRoutines.find(n => n.id === item.relatedItemId);
      if (nr) {
        if (ctx?.userRole === 'MRO Admin' && nr.mroApprovalStatus === 'Approved') return false;
        if (ctx?.userRole === 'Customer' && nr.customerApprovalStatus === 'Approved') return false;
      }
    }
    
    // Ignore invoice action items if the corresponding invoice isn't pending/overdue anymore
    if (item.type.includes('Invoice') && item.relatedItemId) {
      const inv = MOCK_DATA.invoices.find(i => i.id === item.relatedItemId);
      if (item.type === 'Invoice Pending Approval' && inv?.status !== 'Pending Approval') return false;
      if (item.type === 'Overdue Invoice Payment' && !inv?.isOverdue) return false;
    }
    
    // For Dashboard/WorkPackage linking: URL params support
    const searchParams = new URLSearchParams(window.location.search);
    const wpFilter = searchParams.get('wp');
    if (wpFilter) {
      if (item.workPackageId !== wpFilter && item.workPackageId !== `AeroBase-${wpFilter}`) return false;
    }

    
    if (ctx?.userRole === 'MRO Admin') {
      const activeWPs = MOCK_DATA.activeWorkPackages.filter(wp => {
        if (ctx?.activeCustomer === 'ana') return wp.aircraft.operator === 'Global Airways';
        if (ctx?.activeCustomer === 'peach') return wp.aircraft.operator === 'Nova Airlines';
        if (ctx?.activeCustomer === 'skymark') return wp.aircraft.operator === 'Horizon Air';
        if (ctx?.activeCustomer === 'global_cargo') return wp.aircraft.operator === 'AeroBase Cargo';
        return false;
      });
      const validAircraftIds = activeWPs.map(wp => wp.aircraft.id);
      return validAircraftIds.includes(item.aircraftId);
    }
    
    // Customer role: Global Airways default
    const activeWPs = MOCK_DATA.activeWorkPackages.filter(wp => wp.aircraft.operator === 'Global Airways');
    const validAircraftIds = activeWPs.map(wp => wp.aircraft.id);
    return validAircraftIds.includes(item.aircraftId);
  });

  // Synchronize with global MOCK_DATA to reflect cross-page status changes
  const pendingInvoices = MOCK_DATA.invoices.filter(inv => inv.status === 'Pending Approval');
  const overdueInvoices = MOCK_DATA.invoices.filter(inv => inv.isOverdue);
  
  const dynamicInvoiceItems = useMemo(() => {
      const items: any[] = [];
      pendingInvoices.forEach(inv => {
          items.push({
              id: `act-inv-pend-${inv.id}`,
              type: 'Invoice Pending Approval',
              workPackageId: 'Multiple',
              aircraftId: inv.aircraftId,
              priority: 'High',
              dueDate: inv.dueDate,
              status: 'Pending',
              relatedItemId: inv.id
          });
      });
      overdueInvoices.forEach(inv => {
          items.push({
              id: `act-inv-over-${inv.id}`,
              type: 'Overdue Invoice Payment',
              workPackageId: 'Multiple',
              aircraftId: inv.aircraftId,
              priority: 'Critical',
              dueDate: inv.dueDate,
              status: 'Pending',
              relatedItemId: inv.id
          });
      });
      return items;
  }, [pendingInvoices, overdueInvoices]);

  const allFilteredItems = useMemo(() => {
     const nonInvoiceItems = filteredItems.filter((item: any) => !item.type.includes('Invoice'));
     
     // Filter dynamic invoices by role customer
     const roleFilteredDynamicInvoices = dynamicInvoiceItems.filter(item => {
         if (ctx?.userRole === 'MRO Admin') {
            const activeWPs = MOCK_DATA.activeWorkPackages.filter(wp => {
                if (ctx?.activeCustomer === 'ana') return wp.aircraft.operator === 'Global Airways';
                if (ctx?.activeCustomer === 'peach') return wp.aircraft.operator === 'Nova Airlines';
                if (ctx?.activeCustomer === 'skymark') return wp.aircraft.operator === 'Horizon Air';
                if (ctx?.activeCustomer === 'global_cargo') return wp.aircraft.operator === 'AeroBase Cargo';
                return false;
            });
            const validAircraftIds = activeWPs.map(wp => wp.aircraft.id);
            return validAircraftIds.includes(item.aircraftId) || item.relatedItemId === 'INV-1099';
        }
        return item.aircraftId.includes('ANA') || item.relatedItemId === 'INV-1099'; // Default for Customer role
     }).filter(item => !doneItems.includes(item.id));
     
     return [...nonInvoiceItems, ...roleFilteredDynamicInvoices];
  }, [filteredItems, dynamicInvoiceItems, doneItems, ctx]);


  const [filters, setFilters] = useState({
    type: "",
    priority: "",
    aircraftId: "",
    dueDate: ""
  });
  
  
  const filterFields: FilterField[] = [
    { key: 'type', label: 'Action Type', defaultVisible: true },
    { key: 'priority', label: 'Priority', defaultVisible: true },
    { key: 'aircraftId', label: 'Aircraft', defaultVisible: false },
    { key: 'dueDate', label: 'Sch. Departure', defaultVisible: false }
  ];

  const [sortField, setSortField] = useState<string>("dueDate"); // default sort mapped down
  const [sortDirection, setSortDirection] = useState<'asc'|'desc'>("asc");

  const toggleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const processedItems = useMemo(() => {
    let result = [...allFilteredItems];

    const hasFilters = Object.values(filters).some(val => val !== "");
    if (hasFilters) {
      result = result.filter((item: any) => 
        (filters.type === "" || item.type.toLowerCase().includes(filters.type.toLowerCase())) &&
        (filters.priority === "" || item.priority.toLowerCase().includes(filters.priority.toLowerCase())) &&
        (filters.aircraftId === "" || item.aircraftId.toLowerCase().includes(filters.aircraftId.toLowerCase())) &&
        (filters.dueDate === "" || item.dueDate.toLowerCase().includes(filters.dueDate.toLowerCase()))
      );
    }

    // Sort by Type mapping first to group them
    const typeOrder: Record<string, number> = {
        'Invoice Pending Approval': 1,
        'Overdue Invoice Payment': 1,
        'Restock part': 2,
        'Provide part ETA passed': 2,
        'NR Approval': 3
    };

    result.sort((a: any, b: any) => {
      // Primary Sort: Group by Type Category
      const typeGroupA = typeOrder[a.type] || 4;
      const typeGroupB = typeOrder[b.type] || 4;
      
      if (typeGroupA !== typeGroupB) {
          return typeGroupA - typeGroupB;
      }
        
      // Secondary Sort: the selected sortField
      let valA: any = a[sortField as keyof typeof a];
      let valB: any = b[sortField as keyof typeof b];

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [allFilteredItems, filters, sortField, sortDirection]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Critical': return 'bg-destructive text-destructive-foreground';
      case 'High': return 'bg-destructive/90 text-destructive-foreground';
      case 'Medium': return 'bg-warning text-warning-foreground';
      case 'Low': return 'bg-blue-500 text-white';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  return (
    <AppShell title="Action Center">
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
          <div>
            <h2 className="text-xl font-heading font-semibold">Action Center</h2>
            <p className="text-muted-foreground text-sm">Centralized view of pending items requiring your approval.</p>
          </div>
          <div className="flex items-center gap-4">
             <Badge variant="secondary" className="font-mono">
              {processedItems.length} Records
            </Badge>
            <Button variant="outline" size="sm" className="gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
              Export
            </Button>
          </div>
        </div>

        <DynamicFilters fields={filterFields} filters={filters} setFilters={setFilters} />

        <Card className="card-technical">
          <div className="overflow-x-auto max-h-[650px] overflow-y-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border sticky top-0 z-10">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">
                    <div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('type')}>Action Type <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    <div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('priority')}>Priority <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    <div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('aircraftId')}>Aircraft <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    <div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('dueDate')}>Sch. Departure <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-right bg-muted/30">Action</th>
                </tr>
              </thead>
              <tbody>
                {processedItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      No pending action items found.
                    </td>
                  </tr>
                ) : processedItems.map((item: any, i) => {
                  return (
                    <tr key={item.id} className="border-b border-border/50 hover:bg-muted/10 transition-colors">
                      <td className="px-4 py-4 font-medium">
                        {item.type === 'Provide part ETA passed' ? `ETA passed: ${item.relatedItemId}` :
                         item.type === 'Restock part' ? (item.relatedItemId || '') :
                         <>{item.type} 
                         {item.relatedItemId && !item.type.includes('part') ? ` - ${item.relatedItemId}` : ''}
                         {item.type.includes('part') && item.relatedItemId ? `: ${item.relatedItemId}` : ''}</>}
                      </td>
                      <td className="px-4 py-4">
                        <Badge className={`${getPriorityColor(item.priority)} border-transparent hover:${getPriorityColor(item.priority)}`}>
                          {item.priority}
                        </Badge>
                      </td>
                      <td className="px-4 py-4 text-muted-foreground font-mono text-xs">{item.aircraftId}</td>
                      <td className="px-4 py-4 font-mono text-xs">
                        {item.dueDate} 14:00
                      </td>
                      <td className="px-4 py-4 text-right">
                        {item.type === 'Provide part ETA passed' ? (
                          <div className="flex justify-end gap-2">
                            <Link href={`/customer-materials?search=${encodeURIComponent(item.relatedItemId || '')}`}>
                                <Button size="sm" variant="outline">Review</Button>
                            </Link>
                            <Button size="sm" className="bg-success text-success-foreground hover:bg-success/90" onClick={() => setDoneItems(prev => [...prev, item.id])}>Mark as Done</Button>
                          </div>
                        ) : item.type === 'Restock part' ? (
                          <div className="flex justify-end gap-2">
                            <Link href={`/inventory?search=${encodeURIComponent(item.relatedItemId.replace(' low stock', '').replace(' expired', '').replace(' missing', '') || '')}`}>
                                <Button size="sm" variant="outline">Review</Button>
                            </Link>
                            <Button size="sm" className="bg-success text-success-foreground hover:bg-success/90" onClick={() => setDoneItems(prev => [...prev, item.id])}>Mark as Done</Button>
                          </div>
                        ) : item.type.includes('NR') ? (
                          <Link href={`/non-routines/${item.relatedItemId}`}>
                            <Button size="sm" variant="outline">Review</Button>
                          </Link>
                        ) : item.type.includes('Invoice') ? (
                          <div className="flex justify-end gap-2">
                            <Link href={`/invoices?id=${item.relatedItemId}`}>
                                <Button size="sm" variant="outline">Review</Button>
                            </Link>
                            {item.type === 'Overdue Invoice Payment' && (
                                <Button size="sm" className="bg-success text-success-foreground hover:bg-success/90" onClick={() => setDoneItems(prev => [...prev, item.id])}>Mark as Done</Button>
                            )}
                          </div>
                        ) : (
                          <div className="flex justify-end"><Button size="sm" className="bg-success text-success-foreground hover:bg-success/90" onClick={() => setDoneItems(prev => [...prev, item.id])}>Mark as Done</Button></div>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
