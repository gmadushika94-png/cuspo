import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MOCK_DATA } from "@/lib/mockData";
import { Link } from "wouter";
import { AppContext } from "@/App";
import { useContext, useState, useMemo } from "react";
import { Search, ArrowUpDown } from "lucide-react";

export default function ActionItems() {
  const ctx = useContext(AppContext);
  const [doneItems, setDoneItems] = useState<string[]>([]);

  const baseItems = (MOCK_DATA.actionItems || []).filter(item => {
    if (doneItems.includes(item.id)) return false;
    
    if (item.type.includes('NR Approval') && item.relatedItemId) {
      const nr = MOCK_DATA.nonRoutines.find(n => n.id === item.relatedItemId);
      if (nr) {
        if (ctx?.userRole === 'MRO Admin' && nr.mroApprovalStatus === 'Approved') return false;
        if (ctx?.userRole === 'Customer' && nr.customerApprovalStatus === 'Approved') return false;
      }
    }
    if (ctx?.userRole === 'MRO Admin') {
      if (ctx?.activeCustomer === 'ana') return item.aircraftId.includes('804A') || item.aircraftId.includes('52AN');
      if (ctx?.activeCustomer === 'peach') return item.aircraftId.includes('804P') || item.aircraftId.includes('805P');
      if (ctx?.activeCustomer === 'skymark') return item.aircraftId.includes('01S') || item.aircraftId.includes('02S');
      if (ctx?.activeCustomer === 'jal_cargo') return item.aircraftId.includes('861J');
      return false;
    }
    return item.aircraftId.includes('804A') || item.aircraftId.includes('52AN'); // Default for Customer role (ANA)
  });

  const [filters, setFilters] = useState({
    type: "",
    priority: "",
    aircraftId: "",
    dueDate: ""
  });
  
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
    let result = [...baseItems];

    const hasFilters = Object.values(filters).some(val => val !== "");
    if (hasFilters) {
      result = result.filter(item => 
        (filters.type === "" || item.type.toLowerCase().includes(filters.type.toLowerCase())) &&
        (filters.priority === "" || item.priority.toLowerCase().includes(filters.priority.toLowerCase())) &&
        (filters.aircraftId === "" || item.aircraftId.toLowerCase().includes(filters.aircraftId.toLowerCase())) &&
        (filters.dueDate === "" || item.dueDate.toLowerCase().includes(filters.dueDate.toLowerCase()))
      );
    }

    result.sort((a, b) => {
      let valA: any = a[sortField as keyof typeof a];
      let valB: any = b[sortField as keyof typeof b];

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [baseItems, filters, sortField, sortDirection]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-destructive text-destructive-foreground';
      case 'Medium': return 'bg-warning text-warning-foreground';
      case 'Low': return 'bg-blue-500 text-white';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  return (
    <AppShell title="Action Center">
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <p className="text-muted-foreground text-sm">Centralized view of pending items requiring your approval.</p>
        </div>

        <Card className="mb-6 border-border/50 bg-muted/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-4 text-sm font-semibold">
              <Search className="w-4 h-4" /> Filters
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Action Type</label><Input placeholder="Filter Type..." value={filters.type} onChange={e => setFilters({...filters, type: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Priority</label><Input placeholder="Filter Priority..." value={filters.priority} onChange={e => setFilters({...filters, priority: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Aircraft</label><Input placeholder="Filter Aircraft..." value={filters.aircraftId} onChange={e => setFilters({...filters, aircraftId: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Sch. Departure</label><Input placeholder="Filter Date..." value={filters.dueDate} onChange={e => setFilters({...filters, dueDate: e.target.value})} className="h-8 text-xs" /></div>
            </div>
          </CardContent>
        </Card>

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
                ) : processedItems.map((item, i) => {
                  return (
                    <tr key={item.id} className="border-b border-border/50 hover:bg-muted/10 transition-colors">
                      <td className="px-4 py-4 font-medium">{item.type} {item.relatedItemId && !item.type.includes('part') ? `- ${item.relatedItemId}` : ''}</td>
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
                        {item.type.includes('NR') ? (
                          <Link href={`/non-routines/${item.relatedItemId}`}>
                            <Button size="sm" variant="outline">Review NR</Button>
                          </Link>
                        ) : item.type.includes('Invoice') ? (
                          <Link href={`/invoices`}>
                            <Button size="sm" variant="outline">Validate</Button>
                          </Link>
                        ) : (
                          <div className="flex justify-end gap-2"><Button size="sm" variant="outline">Review</Button><Button size="sm" onClick={() => setDoneItems(prev => [...prev, item.id])}>Mark as Done</Button></div>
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
