import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MOCK_DATA } from "@/lib/mockData";
import { Link } from "wouter";
import { AppContext } from "@/App";
import { useContext } from "react";

export default function ActionItems() {
  const ctx = useContext(AppContext);

  const items = (MOCK_DATA.actionItems || []).filter(item => {
    if (ctx?.userRole === 'MRO Admin') {
      if (ctx?.activeCustomer === 'ana') return item.aircraftId.includes('804A') || item.aircraftId.includes('52AN');
      if (ctx?.activeCustomer === 'peach') return item.aircraftId.includes('804P') || item.aircraftId.includes('805P');
      if (ctx?.activeCustomer === 'skymark') return item.aircraftId.includes('01S') || item.aircraftId.includes('02S');
      if (ctx?.activeCustomer === 'jal_cargo') return item.aircraftId.includes('861J');
      return false;
    }
    return item.aircraftId.includes('804A') || item.aircraftId.includes('52AN'); // Default for Customer role (ANA)
  });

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
        <p className="text-muted-foreground text-sm mb-6">Centralized view of pending items requiring your approval.</p>

        <Card className="card-technical">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium" tabIndex={0} aria-sort="none">Action Type</th>
                  <th scope="col" className="px-4 py-3 font-medium" tabIndex={0} aria-sort="none">Customer</th>
                  <th scope="col" className="px-4 py-3 font-medium" tabIndex={0} aria-sort="none">Aircraft</th>
                  <th scope="col" className="px-4 py-3 font-medium" tabIndex={0} aria-sort="none">Priority</th>
                  <th scope="col" className="px-4 py-3 font-medium" tabIndex={0} aria-sort="none">Status</th>
                  <th scope="col" className="px-4 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                      No pending action items.
                    </td>
                  </tr>
                ) : items.map(item => {
                  return (
                    <tr key={item.id} className="border-b border-border/50 hover:bg-muted/10 transition-colors">
                      <td className="px-4 py-4 font-medium">{item.type} {item.relatedItemId ? `- ${item.relatedItemId}` : ''}</td>
                      <td className="px-4 py-4 font-medium">
                        {item.aircraftId.includes('804A') || item.aircraftId.includes('52AN') ? 'ANA' : 
                         item.aircraftId.includes('804P') || item.aircraftId.includes('805P') ? 'Peach' : 
                         item.aircraftId.includes('01S') || item.aircraftId.includes('02S') ? 'Skymark' : 'JAL Cargo'}
                      </td>
                      <td className="px-4 py-4 text-muted-foreground font-mono text-xs">{item.aircraftId}</td>
                      <td className="px-4 py-4">
                        <Badge className={`${getPriorityColor(item.priority)} border-transparent hover:${getPriorityColor(item.priority)}`}>
                          {item.priority}
                        </Badge>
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
