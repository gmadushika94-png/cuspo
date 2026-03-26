import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MOCK_DATA } from "@/lib/mockData";
import { CheckCircle2, XCircle, Clock, ArrowLeft, Activity, DollarSign, Target, Calendar, Search, Package, Paperclip, Wrench } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRoute, Link } from "wouter";
import { useState } from "react";

export default function NonRoutineDetail() {
  const [match, params] = useRoute("/non-routines/:id");
  const id = match ? params.id : null;
  const { toast } = useToast();

  const originalNr = MOCK_DATA.nonRoutines.find(n => n.id === id);
  const [nr, setNr] = useState(originalNr);
  const [note, setNote] = useState("");
  
  if (!nr) {
    return (
      <AppShell title="Non-Routine Details">
        <div className="p-8 text-muted-foreground">Non-Routine not found</div>
      </AppShell>
    );
  }

  const wp = MOCK_DATA.activeWorkPackages.find(w => w.id === nr.workPackageId);

  // Find the contract rule applied
  let appliedContract = null;
  let appliedRule = null;
  let appliedLine = null;
  for (const contract of MOCK_DATA.contracts) {
    for (const line of contract.contractLines) {
      const rule = line.rules.find(r => r.id === nr.contractRuleId);
      if (rule) {
        appliedContract = contract;
        appliedLine = line;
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
          <div className="space-y-6">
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
                  <DollarSign className="w-5 h-5 text-success" /> Cost Breakdown Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {nr.partsDetails && nr.partsDetails.length > 0 && (
                    <div className="pb-2 border-b border-border/50 space-y-2">
                      <p className="text-xs text-muted-foreground uppercase font-semibold">Parts</p>
                      {nr.partsDetails.map((part, idx) => (
                        <div key={idx} className="flex justify-between items-center">
                          <div>
                            <p className="text-sm font-medium">{part.name} ({part.number})</p>
                            <p className="text-xs text-muted-foreground">Qty: {part.qty} @ ¥{part.cost.toLocaleString()} ea</p>
                          </div>
                          <span className="font-mono font-medium text-foreground">¥{(part.cost * part.qty).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {nr.laborDetails && nr.laborDetails.length > 0 && (
                    <div className="pb-2 border-b border-border/50 space-y-2">
                      <p className="text-xs text-muted-foreground uppercase font-semibold">Labor</p>
                      {nr.laborDetails.map((labor, idx) => (
                        <div key={idx} className="flex justify-between items-center">
                          <div>
                            <p className="text-sm font-medium">Labour ({labor.skill})</p>
                            <p className="text-xs text-muted-foreground">{labor.hours} Hours @ ¥{labor.rate.toLocaleString()}/hr</p>
                          </div>
                          <span className="font-mono font-medium text-foreground">¥{(labor.hours * labor.rate).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-base font-bold">Total Estimated Cost</span>
                    <span className="text-lg font-mono font-bold text-success">¥{nr.estimatedCost.toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="card-technical">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Paperclip className="w-5 h-5 text-muted-foreground" /> Attachments
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-md border border-border/50 overflow-hidden group cursor-pointer hover:border-primary/50 transition-colors">
                    <img 
                      src={nr.description === 'Skin Corrosion' ? "/images/crack-inspection.png" : "/images/wiring-damage.png"} 
                      alt={nr.description} 
                      className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="p-2 bg-muted/30 text-xs text-muted-foreground truncate border-t border-border/50">
                      {nr.description === 'Skin Corrosion' ? "IMG_INSP_0924.jpg" : "IMG_ELEC_1142.jpg"}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="card-technical">
               <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary" /> Contract Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                 {appliedContract && appliedRule && appliedLine && (
                   <div className="p-4 border border-border rounded-md bg-background">
                     <div className="space-y-3 text-sm text-muted-foreground">
                       <div className="flex justify-between">
                         <span>Contract ID:</span> 
                         <span className="text-foreground font-medium">{appliedContract.id} ({appliedContract.name})</span>
                       </div>
                       <div className="flex justify-between">
                         <span>Contract Line ID:</span> 
                         <span className="text-foreground font-medium">{appliedLine.id} ({appliedLine.name})</span>
                       </div>
                       
                       <div className="pt-2 border-t border-border/50 mt-2 space-y-2">
                         {appliedLine.rules.find(r => r.capType === 'Free Quantity Cap' && r.groupingLevel === 'Work Package') && (
                           <div className="flex justify-between">
                             <span>Free Quantity Cap <span className="text-xs opacity-75">(Work Package Level)</span>:</span> 
                             <span className="text-foreground font-mono">{appliedLine.rules.find(r => r.capType === 'Free Quantity Cap' && r.groupingLevel === 'Work Package')?.total.toLocaleString()} hours</span>
                           </div>
                         )}
                         {appliedLine.rules.find(r => r.capType === 'Free Price Cap' && r.groupingLevel === 'Work Package') && (
                           <div className="flex justify-between">
                             <span>Free Price Cap <span className="text-xs opacity-75">(Work Package Level)</span>:</span> 
                             <span className="text-foreground font-mono">¥{appliedLine.rules.find(r => r.capType === 'Free Price Cap' && r.groupingLevel === 'Work Package')?.total.toLocaleString()}</span>
                           </div>
                         )}
                         {appliedLine.rules.find(r => r.capType === 'Free Quantity Cap' && r.groupingLevel === 'Non-Routine') && (
                           <div className="flex justify-between">
                             <span>Free Quantity Cap <span className="text-xs opacity-75">(Non-Routine Level)</span>:</span> 
                             <span className="text-foreground font-mono">{appliedLine.rules.find(r => r.capType === 'Free Quantity Cap' && r.groupingLevel === 'Non-Routine')?.total.toLocaleString()} hours</span>
                           </div>
                         )}
                         {appliedLine.rules.find(r => r.capType === 'Free Price Cap' && r.groupingLevel === 'Non-Routine') && (
                           <div className="flex justify-between">
                             <span>Free Price Cap <span className="text-xs opacity-75">(Non-Routine Level)</span>:</span> 
                             <span className="text-foreground font-mono">¥{appliedLine.rules.find(r => r.capType === 'Free Price Cap' && r.groupingLevel === 'Non-Routine')?.total.toLocaleString()}</span>
                           </div>
                         )}
                       </div>

                       <div className="pt-2 border-t border-border/50 mt-2 space-y-2">
                         <div className="flex justify-between font-medium">
                           <span className="text-foreground">Quantity Cap Exceedance:</span> 
                           <span className={`font-mono text-base ${nr.approvalType === 'Quantity Cap Exceeded' ? 'text-destructive' : 'text-foreground'}`}>
                             {nr.approvalType === 'Quantity Cap Exceeded' 
                                ? (appliedRule.groupingLevel === 'Non-Routine' 
                                    ? `${Math.max(0, nr.estimatedLaborImpact - (appliedLine.rules.find(r => r.capType === 'Free Quantity Cap' && r.groupingLevel === 'Non-Routine')?.total || 0))} hours`
                                    : `${Math.max(1, Math.round(nr.estimatedLaborImpact * 0.4))} hours`) 
                                : 'None'}
                           </span>
                         </div>
                         <div className="flex justify-between font-medium">
                           <span className="text-foreground">Price Cap Exceedance:</span> 
                           <span className={`font-mono text-base ${nr.approvalType === 'Material Cap Exceedance' ? 'text-destructive' : 'text-foreground'}`}>
                             {nr.approvalType === 'Material Cap Exceedance' 
                                ? (appliedRule.groupingLevel === 'Non-Routine'
                                    ? `¥${Math.max(0, nr.estimatedCost - (appliedLine.rules.find(r => r.capType === 'Free Price Cap' && r.groupingLevel === 'Non-Routine')?.total || 0)).toLocaleString()}`
                                    : `¥${(nr.capExceededAmount || Math.max(5000, Math.round(nr.estimatedCost * 0.15))).toLocaleString()}`) 
                                : 'None'}
                           </span>
                         </div>
                       </div>
                     </div>

                     <div className="mt-4 pt-4 border-t border-border">
                        <p className="text-sm font-medium mb-3 flex items-center gap-2"><Wrench className="w-4 h-4 text-muted-foreground"/> Parts Provisioning</p>
                        <div className="space-y-2">
                          {nr.partsDetails && nr.partsDetails.map((part, idx) => (
                            <div key={idx} className="flex justify-between items-center text-sm p-2 bg-muted/20 rounded border border-border/50">
                              <div className="flex flex-col">
                                <span className="font-medium text-foreground">{part.name}</span>
                                <span className="font-mono text-xs text-muted-foreground">{part.number}</span>
                              </div>
                              <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">Provided By: MRO</Badge>
                            </div>
                          ))}
                          
                          {nr.customerPartsDetails && nr.customerPartsDetails.map((custMat, idx) => (
                            <div key={`cust-${idx}`} className="flex justify-between items-center text-sm p-2 bg-muted/20 rounded border border-border/50">
                              <div className="flex flex-col">
                                <span className="font-medium text-foreground">{custMat.name}</span>
                                <span className="font-mono text-xs text-muted-foreground">{custMat.number}</span>
                              </div>
                              <Badge variant="outline" className="bg-warning/10 text-warning-foreground border-warning/30">Provided By: Customer</Badge>
                            </div>
                          ))}
                        </div>
                     </div>
                   </div>
                 )}
              </CardContent>
            </Card>

            <Card className="card-technical border-l-4 border-l-warning">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-warning" /> Schedule Impact
                </CardTitle>
              </CardHeader>
              <CardContent>
                 <p className="text-sm text-muted-foreground mt-1">
                   NR must be approved and executed before the scheduled end date: <span className="font-mono font-medium text-foreground">{nr.scheduledEndDate}</span> in order to complete the work package on time.
                 </p>
              </CardContent>
            </Card>
          </div>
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
