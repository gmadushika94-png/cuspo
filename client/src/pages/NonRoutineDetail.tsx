import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MOCK_DATA } from "@/lib/mockData";
import { CheckCircle2, XCircle, Clock, ArrowLeft, Activity, DollarSign, Target, Calendar, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRoute, Link } from "wouter";
import { useState } from "react";

export default function NonRoutineDetail() {
  const [match, params] = useRoute("/non-routines/:id");
  const id = match ? params.id : null;
  const { toast } = useToast();

  const originalNr = MOCK_DATA.nonRoutines.find(n => n.id === id);
  const [nr, setNr] = useState(originalNr);
  
  if (!nr) {
    return (
      <AppShell title="Non-Routine Details">
        <div className="p-8 text-muted-foreground">Non-Routine not found</div>
      </AppShell>
    );
  }

  const wp = MOCK_DATA.activeWorkPackages.find(w => w.id === nr.workPackageId);

  // Find the contract rule applied
  let appliedRule = null;
  for (const contract of MOCK_DATA.contracts) {
    for (const line of contract.contractLines) {
      const rule = line.rules.find(r => r.id === nr.contractRuleId);
      if (rule) {
        appliedRule = { lineName: line.name, ...rule };
        break;
      }
    }
    if (appliedRule) break;
  }

  const handleApprove = () => {
    setNr({...nr, approvalStatus: 'Approved'});
    toast({ title: "NR Approved", description: `${nr.id} has been approved.`, variant: "default" });
  };

  const handleReject = () => {
    setNr({...nr, approvalStatus: 'Rejected'});
    toast({ title: "NR Rejected", description: `${nr.id} has been rejected.`, variant: "destructive" });
  };

  const getApprovalBadge = (status: string) => {
    if (status === 'Pending') return <Badge variant="outline" className="text-base py-1 px-4 bg-warning/10 text-warning-foreground border-warning/30"><Clock className="w-4 h-4 mr-2"/> Pending Approval</Badge>;
    if (status === 'Approved') return <Badge variant="outline" className="text-base py-1 px-4 bg-success/10 text-success border-success/30"><CheckCircle2 className="w-4 h-4 mr-2"/> Approved</Badge>;
    if (status === 'Rejected') return <Badge variant="outline" className="text-base py-1 px-4 bg-destructive/10 text-destructive border-destructive/30"><XCircle className="w-4 h-4 mr-2"/> Rejected</Badge>;
    return <Badge variant="secondary" className="text-base py-1 px-4">{status}</Badge>;
  };
  
  const getExecutionBadge = (status: string) => {
    if (status === 'Open') return <Badge variant="outline" className="text-base py-1 px-4 text-muted-foreground border-border">Status: Open</Badge>;
    if (status === 'In Work') return <Badge variant="outline" className="text-base py-1 px-4 bg-primary/10 text-primary border-primary/30">Status: In Work</Badge>;
    if (status === 'Closed') return <Badge variant="secondary" className="text-base py-1 px-4 opacity-70">Status: Closed</Badge>;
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
              <span className="font-mono text-sm bg-muted px-2 py-1 rounded">WP: {nr.workPackageId}</span>
              <span className="text-sm">Raised: {nr.raisedDate}</span>
              <span className="text-sm">• AC: {nr.aircraftId}</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            {getApprovalBadge(nr.approvalStatus)}
            {getExecutionBadge(nr.executionStatus)}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="card-technical">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Search className="w-5 h-5 text-primary" /> Discovery Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
               <div>
                 <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wider mb-1">Found During</p>
                 <p className="font-mono bg-muted/20 p-2 rounded border border-border/50">{nr.foundDuring}</p>
               </div>
               
               <div>
                 <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wider mb-1">Detailed Description</p>
                 <p className="text-sm leading-relaxed">{nr.description}. Required out-of-scope rectification based on inspection findings.</p>
               </div>
            </CardContent>
          </Card>

          <Card className="card-technical">
             <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="w-5 h-5 text-warning" /> Commercial & Schedule Impact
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

               {nr.capExceededAmount !== undefined && nr.capExceededAmount > 0 && (
                 <div className="flex items-center gap-4 p-4 mt-4 rounded-md border border-destructive/20 bg-destructive/5">
                   <div className="p-3 rounded-full bg-destructive/10 text-destructive">
                     <Activity className="w-6 h-6" />
                   </div>
                   <div>
                     <p className="text-sm text-muted-foreground font-medium">Cap Exceeded Amount</p>
                     <p className="text-xl font-mono font-bold text-destructive">¥{nr.capExceededAmount.toLocaleString()}</p>
                   </div>
                 </div>
               )}

               {appliedRule && (
                 <div className="p-4 border border-border rounded-md bg-background">
                   <p className="text-sm font-medium mb-3">Contract Cap Application</p>
                   <div className="space-y-2 text-sm text-muted-foreground">
                     <div className="flex justify-between"><span>Contract Line:</span> <span className="text-foreground">{appliedRule.lineName}</span></div>
                     <div className="flex justify-between"><span>Contract Rule:</span> <span className="text-foreground">{appliedRule.name}</span></div>
                     <div className="flex justify-between">
                       <span>Cap Type:</span> 
                       <span className="text-foreground text-right">{appliedRule.capType === 'Free Quantity Cap' ? 'Free Quantity Cap (Resources – Person / Tools)' : 'Free Price Cap (Materials)'}</span>
                     </div>
                     <div className="flex justify-between">
                       <span>Cap Value:</span> 
                       <span className="text-foreground font-mono">{appliedRule.capType === 'Free Price Cap' ? `¥${appliedRule.total.toLocaleString()}` : `${appliedRule.total.toLocaleString()} ${appliedRule.unit}`}</span>
                     </div>
                     <div className="flex justify-between">
                       <span>Cap Exceedance:</span> 
                       <span className="text-foreground font-mono">{appliedRule.capType === 'Free Price Cap' ? `¥${(appliedRule.total * 0.15).toLocaleString()}` : `${Math.round(appliedRule.total * 0.15).toLocaleString()} ${appliedRule.unit}`}</span>
                     </div>
                     <div className="flex justify-between"><span>Grouping Level:</span> <span className="text-foreground font-medium">{appliedRule.groupingLevel}</span></div>
                     
                     <div className="mt-3 pt-3 border-t border-border">
                       <div className="flex justify-between font-medium">
                         <span className="text-foreground">Estimated Labor:</span> 
                         <span className="text-primary">{nr.estimatedLaborImpact} Hours</span>
                       </div>
                     </div>
                   </div>
                 </div>
               )}

               <div className="pt-4 border-t border-border">
                 <p className="text-sm font-medium flex items-center gap-2 mb-1">
                   <Calendar className="w-4 h-4 text-muted-foreground" /> Schedule Constraint
                 </p>
                 <p className="text-sm text-muted-foreground mt-1">
                   NR must be approved and executed before the scheduled end date: <span className="font-mono font-medium text-foreground">{nr.scheduledEndDate}</span> in order to complete the work package on time.
                 </p>
               </div>
            </CardContent>
          </Card>
        </div>

        {nr.approvalStatus === 'Pending' && (
          <div className="flex justify-end gap-4 pt-4 border-t border-border/50">
            <Button variant="outline" size="lg" className="border-destructive/30 text-destructive hover:bg-destructive/10" onClick={handleReject}>
              <XCircle className="w-5 h-5 mr-2" /> Reject
            </Button>
            <Button size="lg" className="bg-success hover:bg-success/90 text-white" onClick={handleApprove}>
              <CheckCircle2 className="w-5 h-5 mr-2" /> Approve
            </Button>
          </div>
        )}
      </div>
    </AppShell>
  );
}
