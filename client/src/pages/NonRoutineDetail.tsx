import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MOCK_DATA } from "@/lib/mockData";
import { CheckCircle2, XCircle, Clock, ArrowLeft, Activity, DollarSign, Target, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRoute, Link } from "wouter";

export default function NonRoutineDetail() {
  const [match, params] = useRoute("/non-routines/:id");
  const id = match ? params.id : null;
  const { toast } = useToast();

  const nr = MOCK_DATA.nonRoutines.find(n => n.id === id);
  
  if (!nr) {
    return (
      <AppShell title="Non-Routine Details">
        <div className="p-8 text-muted-foreground">Non-Routine not found</div>
      </AppShell>
    );
  }

  const wp = MOCK_DATA.activeWorkPackages.find(w => w.id === nr.workPackageId);

  const handleApprove = () => {
    toast({ title: "NR Approved", description: `${nr.id} has been approved.`, variant: "default" });
  };

  const handleReject = () => {
    toast({ title: "NR Rejected", description: `${nr.id} has been rejected.`, variant: "destructive" });
  };

  const getStatusBadge = (status: string) => {
    if (status === 'Pending Approval') return <Badge variant="outline" className="text-base py-1 px-4 bg-warning/10 text-warning-foreground border-warning/30"><Clock className="w-4 h-4 mr-2"/> Pending</Badge>;
    if (status === 'Approved') return <Badge variant="outline" className="text-base py-1 px-4 bg-success/10 text-success border-success/30"><CheckCircle2 className="w-4 h-4 mr-2"/> Approved</Badge>;
    return <Badge variant="secondary" className="text-base py-1 px-4">{status}</Badge>;
  };

  return (
    <AppShell title={`Non-Routine: ${nr.id}`}>
      <div className="space-y-6">
        <Link href="/non-routines">
          <Button variant="ghost" size="sm" className="pl-0 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Non-Routines
          </Button>
        </Link>

        <div className="flex flex-col md:flex-row justify-between items-start gap-4 border-b pb-6">
          <div>
            <h1 className="text-2xl font-heading font-bold text-foreground mb-2">{nr.description}</h1>
            <div className="flex items-center gap-3 text-muted-foreground">
              <span className="font-mono text-sm bg-muted px-2 py-1 rounded">Ref: {nr.taskRef}</span>
              <span className="text-sm">Raised: {nr.raisedDate}</span>
              <span className="text-sm">• {wp?.aircraft.type} ({wp?.aircraft.registration})</span>
            </div>
          </div>
          <div>
            {getStatusBadge(nr.status)}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="card-technical">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" /> NR Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
               <div>
                 <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wider mb-1">Related Task / Work Package</p>
                 <p className="font-medium">{nr.taskRef} — <Link href={`/work-packages/${nr.workPackageId}`} className="text-primary hover:underline">{nr.workPackageId}</Link></p>
               </div>
               <div>
                 <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wider mb-1">Detailed Description</p>
                 <p className="text-sm leading-relaxed">{nr.description}. This finding was recorded during the routine inspection phase. It requires out-of-scope materials and specialized labor not covered in the base standard package.</p>
               </div>
               <div>
                 <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wider mb-1">Contract Line Applied</p>
                 <Badge variant="secondary" className="font-mono">{nr.contractLineId}</Badge>
               </div>
            </CardContent>
          </Card>

          <Card className="card-technical">
             <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="w-5 h-5 text-warning" /> Impact Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
               <div className="flex items-center gap-4 p-4 rounded-md border border-border bg-muted/10">
                 <div className="p-3 rounded-full bg-primary/10 text-primary">
                   <DollarSign className="w-6 h-6" />
                 </div>
                 <div>
                   <p className="text-sm text-muted-foreground font-medium">Estimated Cost</p>
                   <p className="text-2xl font-mono font-bold">${nr.estimatedCost.toLocaleString()}</p>
                 </div>
               </div>

               <div>
                 <div className="flex justify-between items-end mb-2">
                   <p className="text-sm font-medium">Cap Consumption Impact</p>
                   <span className="font-mono font-bold">{nr.capImpact}%</span>
                 </div>
                 <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden">
                   <div className={`h-full ${nr.capImpact > 20 ? 'bg-destructive' : 'bg-primary'}`} style={{width: `${nr.capImpact}%`}}></div>
                 </div>
                 <p className="text-xs text-muted-foreground mt-2">This NR will consume {nr.capImpact}% of the remaining {nr.contractLineId} cap.</p>
               </div>

               <div className="pt-4 border-t border-border">
                 <p className="text-sm font-medium flex items-center gap-2 mb-1">
                   <Calendar className="w-4 h-4 text-muted-foreground" /> Estimated Schedule Impact
                 </p>
                 <p className="text-sm text-muted-foreground">Requires +1 day on Repair Phase. No impact on final redelivery if approved within 24h.</p>
               </div>
            </CardContent>
          </Card>
        </div>

        {nr.status === 'Pending Approval' && (
          <div className="flex justify-end gap-4 pt-4 border-t border-border/50">
            <Button variant="outline" size="lg" className="border-destructive/30 text-destructive hover:bg-destructive/10" onClick={handleReject}>
              <XCircle className="w-5 h-5 mr-2" /> Reject Non-Routine
            </Button>
            <Button size="lg" className="bg-success hover:bg-success/90 text-white" onClick={handleApprove}>
              <CheckCircle2 className="w-5 h-5 mr-2" /> Approve Non-Routine
            </Button>
          </div>
        )}
      </div>
    </AppShell>
  );
}
