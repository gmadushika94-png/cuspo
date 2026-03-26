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

  const baseItems = (MOCK_DATA.actionItems || []).filter(item => {
    if (ctx?.userRole === 'MRO Admin') {
      if (ctx?.activeCustomer === 'ana') return item.aircraftId.includes('804A') || item.aircraftId.includes('52AN');
      if (ctx?.activeCustomer === 'peach') return item.aircraftId.includes('804P') || item.aircraftId.includes('805P');
      if (ctx?.activeCustomer === 'skymark') return item.aircraftId.includes('01S') || item.aircraftId.includes('02S');
      if (ctx?.activeCustomer === 'jal_cargo') return item.aircraftId.includes('861J');
      return false;
    }
    return item.aircraftId.includes('804A') || item.aircraftId.includes('52AN'); // Default for Customer role (ANA)
  });

  const [searchQuery, setSearchQuery] = useState("");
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

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(item => 
        item.type.toLowerCase().includes(q) ||
        item.aircraftId.toLowerCase().includes(q) ||
        item.priority.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q) ||
        (item.relatedItemId && item.relatedItemId.toLowerCase().includes(q))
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
  }, [baseItems, searchQuery, sortField, sortDirection]);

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
          <div className="relative w-full md:w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              type="text" 
              placeholder="Search actions..." 
              className="pl-9 bg-background"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <Card className="card-technical">
          <div className="overflow-x-auto max-h-[650px] overflow-y-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border sticky top-0 z-10">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium cursor-pointer hover:bg-muted/50" onClick={() => toggleSort('type')}>
                    <div className="flex items-center gap-1">Action Type <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium cursor-pointer hover:bg-muted/50" onClick={() => toggleSort('aircraftId')}>
                    <div className="flex items-center gap-1">Aircraft <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium cursor-pointer hover:bg-muted/50" onClick={() => toggleSort('priority')}>
                    <div className="flex items-center gap-1">Priority <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium cursor-pointer hover:bg-muted/50" onClick={() => toggleSort('dueDate')}>
                    <div className="flex items-center gap-1">Sch. Departure <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium cursor-pointer hover:bg-muted/50" onClick={() => toggleSort('status')}>
                    <div className="flex items-center gap-1">Status <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {processedItems.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                      No pending action items found.
                    </td>
                  </tr>
                ) : processedItems.map((item, i) => {
                  return (
                    <tr key={item.id} className="border-b border-border/50 hover:bg-muted/10 transition-colors">
                      <td className="px-4 py-4 font-medium">{item.type} {item.relatedItemId ? `- ${item.relatedItemId}` : ''}</td>
                      <td className="px-4 py-4 text-muted-foreground font-mono text-xs">{item.aircraftId}</td>
                      <td className="px-4 py-4">
                        <Badge className={`${getPriorityColor(item.priority)} border-transparent hover:${getPriorityColor(item.priority)}`}>
                          {item.priority}
                        </Badge>
                      </td>
                      <td className="px-4 py-4 font-mono text-xs">
                        2026-04-{String(10 + i).padStart(2, '0')} 14:00
                      </td>
                      <td className="px-4 py-4">
                        <Badge variant="outline">{item.status}</Badge>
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
                          <Button size="sm" variant="outline">Review</Button>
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
