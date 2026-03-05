import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MOCK_DATA } from "@/lib/mockData";
import { CheckCircle2, XCircle, Clock, CheckSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

export default function NonRoutines() {
  const { toast } = useToast();
  const nrs = MOCK_DATA.nonRoutines;

  const handleApprove = (id: string) => {
    toast({ title: "NR Approved", description: `${id} has been approved.`, variant: "default" });
  };

  const handleReject = (id: string) => {
    toast({ title: "NR Rejected", description: `${id} has been rejected.`, variant: "destructive" });
  };

  const getStatusBadge = (status: string) => {
    if (status === 'Pending Approval') return <Badge variant="outline" className="bg-warning/10 text-warning-foreground border-warning/30"><Clock className="w-3 h-3 mr-1"/> Pending</Badge>;
    if (status === 'Approved') return <Badge variant="outline" className="bg-success/10 text-success border-success/30"><CheckCircle2 className="w-3 h-3 mr-1"/> Approved</Badge>;
    return <Badge variant="secondary">{status}</Badge>;
  };

  return (
    <AppShell title="Non-Routine Approval Center">
      <div className="space-y-6">
        
        <div className="flex justify-between items-end">
          <div>
            <p className="text-muted-foreground text-sm">Review, approve, and manage out-of-scope findings and their cap impact.</p>
          </div>
          <Button variant="default" className="bg-primary text-white">
            <CheckSquare className="w-4 h-4 mr-2" /> Bulk Approve Selected
          </Button>
        </div>

        <Card className="card-technical">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border">
                <tr>
                  <th className="px-4 py-3 font-medium w-8"><input type="checkbox" className="rounded border-input" /></th>
                  <th className="px-4 py-3 font-medium">NR ID / Task Ref</th>
                  <th className="px-4 py-3 font-medium">Description</th>
                  <th className="px-4 py-3 font-medium">Contract Line</th>
                  <th className="px-4 py-3 font-medium">Est. Cost</th>
                  <th className="px-4 py-3 font-medium">Cap Impact</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {nrs.map(nr => (
                  <tr key={nr.id} className="border-b border-border/50 hover:bg-muted/10 transition-colors">
                    <td className="px-4 py-4"><input type="checkbox" className="rounded border-input" /></td>
                    <td className="px-4 py-4">
                      <div className="font-mono font-bold text-primary">{nr.id}</div>
                      <div className="text-xs text-muted-foreground">{nr.taskRef}</div>
                    </td>
                    <td className="px-4 py-4 max-w-xs font-medium">{nr.description}</td>
                    <td className="px-4 py-4 text-muted-foreground"><Badge variant="secondary" className="font-mono text-[10px]">{nr.contractLineId}</Badge></td>
                    <td className="px-4 py-4 font-mono font-medium">${nr.estimatedCost.toLocaleString()}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono">{nr.capImpact}%</span>
                        <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div className={`h-full ${nr.capImpact > 20 ? 'bg-destructive' : 'bg-primary'}`} style={{width: `${nr.capImpact}%`}}></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">{getStatusBadge(nr.status)}</td>
                    <td className="px-4 py-4 text-right">
                      {nr.status === 'Pending Approval' ? (
                        <div className="flex justify-end gap-2">
                          <Button size="icon" variant="outline" className="h-8 w-8 text-destructive border-destructive/30 hover:bg-destructive/10" onClick={() => handleReject(nr.id)}>
                            <XCircle className="w-4 h-4" />
                          </Button>
                          <Button size="icon" variant="outline" className="h-8 w-8 text-success border-success/30 hover:bg-success/10" onClick={() => handleApprove(nr.id)}>
                            <CheckCircle2 className="w-4 h-4" />
                          </Button>
                          <Link href={`/non-routines/${nr.id}`}>
                            <Button size="sm" variant="ghost" className="h-8 ml-2">Details</Button>
                          </Link>
                        </div>
                      ) : (
                        <Link href={`/non-routines/${nr.id}`}>
                          <Button size="sm" variant="ghost" className="h-8">View</Button>
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
