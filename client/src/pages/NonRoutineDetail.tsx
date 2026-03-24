import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MOCK_DATA } from "@/lib/mockData";
import { CheckCircle2, XCircle, Clock, ArrowLeft, Activity, DollarSign, Target, Calendar, Search, Package } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRoute, Link } from "wouter";
import React, { useState, useContext } from "react";
import { AppContext } from "@/App";
import { Camera } from "lucide-react";

export default function NonRoutineDetail() {
  const [match, params] = useRoute("/non-routines/:id");
  const id = match ? params.id : null;
  const { toast } = useToast();

  const originalNr = MOCK_DATA.nonRoutines.find(n => n.id === id);
  const [nr, setNr] = useState(originalNr);
  const [note, setNote] = useState("");
  const ctx = React.useContext(AppContext);
  const isMroAdmin = ctx?.userRole === 'MRO Admin';
  const [syncStatus, setSyncStatus] = useState('Synced with IFS Cloud');
  const [visibility, setVisibility] = useState('Visible to Customer');
  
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
    setNr({...nr, approvalStatus: 'Approved', approvalNote: note});
    // In a real app we would update the global store here too
    const index = MOCK_DATA.nonRoutines.findIndex(n => n.id === nr.id);
    if(index > -1) {
      MOCK_DATA.nonRoutines[index].approvalStatus = 'Approved';
      MOCK_DATA.nonRoutines[index].approvalNote = note;
    }
    toast({ title: "NR Approved", description: `${nr.id} has been approved.`, variant: "default" });
  };

  const handleReject = () => {
    setNr({...nr, approvalStatus: 'Rejected' as any, approvalNote: note});
    const index = MOCK_DATA.nonRoutines.findIndex(n => n.id === nr.id);
    if(index > -1) {
      MOCK_DATA.nonRoutines[index].approvalStatus = 'Rejected' as any;
      MOCK_DATA.nonRoutines[index].approvalNote = note;
    }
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
            <div className="flex items-center gap-3 text-muted-foreground mt-2 flex-wrap">
              <span className="font-mono text-sm bg-muted px-2 py-1 rounded">WP: {nr.workPackageId}</span>
              <span className="text-sm border-l pl-3 border-border">Contract: {appliedRule ? appliedRule.lineName : 'Standard Terms'}</span>
              <span className="text-sm border-l pl-3 border-border">Raised: {nr.raisedDate}</span>
              <span className="text-sm border-l pl-3 border-border">AC: {nr.aircraftId}</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            {isMroAdmin && (
              <div className="flex gap-2 mb-1">
                <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/20">{syncStatus}</Badge>
                <Badge variant="outline" className="bg-purple-500/10 text-purple-500 border-purple-500/20">{visibility}</Badge>
              </div>
            )}
            <div className="flex gap-2">
              {getApprovalBadge(nr.approvalStatus)}
              {getExecutionBadge(nr.executionStatus)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="card-technical md:col-span-2">
            <CardHeader className="pb-3 border-b border-border/50 mb-4 bg-muted/10">
              <CardTitle className="text-lg flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-primary" /> Cost Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
               <div className="overflow-x-auto border rounded-md">
                 <table className="w-full text-sm text-left">
                    <thead className="bg-muted/30 border-b border-border/50">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Category</th>
                        <th className="px-4 py-3 font-semibold text-right">Amount (JPY)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-border/50">
                        <td className="px-4 py-3 font-medium">Parts & Materials</td>
                        <td className="px-4 py-3 text-right font-mono">¥{(nr.estimatedCost * 0.6).toLocaleString()}</td>
                      </tr>
                      <tr className="border-b border-border/50">
                        <td className="px-4 py-3 font-medium">Labour ({nr.estimatedLaborImpact} Hours)</td>
                        <td className="px-4 py-3 text-right font-mono">¥{(nr.estimatedCost * 0.4).toLocaleString()}</td>
                      </tr>
                      <tr className="border-b border-border/50 text-success bg-success/5">
                        <td className="px-4 py-3 font-medium">Warranty Coverage</td>
                        <td className="px-4 py-3 text-right font-mono">- ¥0</td>
                      </tr>
                      <tr className="bg-muted/20 font-bold text-base">
                        <td className="px-4 py-4">Total Estimated Cost</td>
                        <td className="px-4 py-4 text-right font-mono text-primary">¥{nr.estimatedCost.toLocaleString()}</td>
                      </tr>
                    </tbody>
                 </table>
               </div>
            </CardContent>
          </Card>
          
          <Card className="card-technical">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Package className="w-5 h-5 text-primary" /> Parts Provisioning
              </CardTitle>
            </CardHeader>
            <CardContent>
               {nr.partDetails ? (
                 <div className="space-y-3">
                   <div className="flex justify-between items-center border-b pb-2"><span className="text-muted-foreground text-sm">Required Part:</span> <span className="font-medium">{nr.partDetails.name} <span className="text-muted-foreground font-mono text-xs ml-1">({nr.partDetails.number})</span></span></div>
                   <div className="flex justify-between items-center border-b pb-2"><span className="text-muted-foreground text-sm">Quantity:</span> <span className="font-mono">{nr.partDetails.qty}</span></div>
                   <div className="flex justify-between items-center"><span className="text-muted-foreground text-sm">Fulfillment:</span> <Badge className="bg-warning/10 text-warning border-warning/20">Pending Delivery</Badge></div>
                 </div>
               ) : (
                 <p className="text-sm text-muted-foreground italic">No specific parts provisioned for this NR.</p>
               )}
            </CardContent>
          </Card>
          
          <Card className="card-technical">
             <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Camera className="w-5 h-5 text-primary" /> Inspection Images
              </CardTitle>
            </CardHeader>
            <CardContent>
               <div className="grid grid-cols-2 gap-3">
                 <div className="bg-muted/30 aspect-video rounded-md flex items-center justify-center border border-dashed border-border/50 text-xs text-muted-foreground hover:bg-muted/50 transition-colors cursor-pointer">Damage Photo 1</div>
                 <div className="bg-muted/30 aspect-video rounded-md flex items-center justify-center border border-dashed border-border/50 text-xs text-muted-foreground hover:bg-muted/50 transition-colors cursor-pointer">Measurement Photo</div>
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
               {appliedRule && (
                 <div className="p-4 border border-border rounded-md bg-background">
                   <p className="text-sm font-medium mb-3">Contract Cap Application</p>
                   <div className="space-y-2 text-sm text-muted-foreground">
                     <div className="flex justify-between"><span>Contract Line:</span> <span className="text-foreground">{appliedRule.lineName}</span></div>
                     <div className="flex justify-between"><span>Contract Rule:</span> <span className="text-foreground">{appliedRule.name}</span></div>
                     <div className="flex justify-between"><span>Grouping Level:</span> <span className="text-foreground font-medium">{appliedRule.groupingLevel}</span></div>
                     <div className="flex justify-between">
                       <span>Cap Type:</span> 
                       <span className="text-foreground text-right">{appliedRule.capType === 'Free Quantity Cap' ? 'Free Quantity Cap (Resources – Person / Tools)' : 'Free Price Cap (Materials)'}</span>
                     </div>
                     <div className="flex justify-between">
                       <span>Cap Value:</span> 
                       <span className="text-foreground font-mono">{appliedRule.capType === 'Free Price Cap' ? `¥${appliedRule.total.toLocaleString()}` : `${appliedRule.total.toLocaleString()} ${appliedRule.unit}`}</span>
                     </div>
                     <div className="flex justify-between font-medium">
                       <span className="text-foreground">{appliedRule.capType === 'Free Price Cap' ? 'Estimated Price:' : 'Estimated Hours:'}</span> 
                       <span className="text-primary font-mono text-base">{appliedRule.capType === 'Free Price Cap' ? `¥${nr.estimatedCost.toLocaleString()}` : `${nr.estimatedLaborImpact} Hours`}</span>
                     </div>
                     <div className="flex justify-between font-medium">
                       <span className="text-foreground">Cap Exceedance:</span> 
                       <span className="text-destructive font-mono text-base">{appliedRule.capType === 'Free Price Cap' ? `¥${(nr.capExceededAmount || Math.max(5000, Math.round(nr.estimatedCost * 0.15))).toLocaleString()}` : `${Math.max(1, Math.round(nr.estimatedLaborImpact * 0.4))} ${appliedRule.unit}`}</span>
                     </div>
                   </div>
                 </div>
               )}

               <div className="pt-2 border-t border-border">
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
          <div className="flex flex-col gap-4 pt-4 border-t border-border/50">
            <div className="space-y-2">
              <label htmlFor="approval-note" className="text-sm font-medium">Approval/Rejection Note</label>
              <Textarea 
                id="approval-note"
                placeholder="Enter any notes or conditions for approval/rejection..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="resize-none"
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-4">
              <Button variant="outline" size="lg" className="border-destructive/30 text-destructive hover:bg-destructive/10" onClick={handleReject}>
                <XCircle className="w-5 h-5 mr-2" /> Reject
              </Button>
              <Button size="lg" className="bg-success hover:bg-success/90 text-white" onClick={handleApprove}>
                <CheckCircle2 className="w-5 h-5 mr-2" /> Approve
              </Button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
