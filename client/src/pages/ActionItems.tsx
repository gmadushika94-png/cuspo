import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MOCK_DATA } from "@/lib/mockData";
import { Link } from "wouter";

export default function ActionItems() {
  const items = MOCK_DATA.actionItems;

  return (
    <AppShell title="Action Center">
      <div className="space-y-6">
        <p className="text-muted-foreground text-sm mb-6">Centralized view of all actions required from the airline team.</p>

        <Card className="card-technical">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border">
                <tr>
                  <th className="px-4 py-3 font-medium">Action Type</th>
                  <th className="px-4 py-3 font-medium">Aircraft</th>
                  <th className="px-4 py-3 font-medium">Work Package</th>
                  <th className="px-4 py-3 font-medium">Due Date</th>
                  <th className="px-4 py-3 font-medium">Priority</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => {
                  const wp = MOCK_DATA.activeWorkPackages.find(w => w.id === item.workPackageId);
                  return (
                    <tr key={item.id} className="border-b border-border/50 hover:bg-muted/10 transition-colors">
                      <td className="px-4 py-4 font-medium">{item.type}</td>
                      <td className="px-4 py-4">{wp?.aircraft.type} ({wp?.aircraft.registration})</td>
                      <td className="px-4 py-4 text-muted-foreground font-mono text-xs">{item.workPackageId}</td>
                      <td className="px-4 py-4 font-mono">{item.dueDate}</td>
                      <td className="px-4 py-4">
                        <Badge variant="outline" className={
                          item.priority === 'High' ? 'text-destructive border-destructive/30' : 
                          item.priority === 'Medium' ? 'text-warning-foreground border-warning/30' : ''
                        }>{item.priority}</Badge>
                      </td>
                      <td className="px-4 py-4">
                        <Badge variant="secondary">{item.status}</Badge>
                      </td>
                      <td className="px-4 py-4 text-right">
                        {item.type === 'NR Approval' ? (
                          <Link href="/non-routines">
                            <Button size="sm" variant="outline">Review NR</Button>
                          </Link>
                        ) : (
                          <Button size="sm" variant="outline">Respond</Button>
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
