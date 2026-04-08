import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { MOCK_DATA, getAircraftDisplay, getDisplayUserName } from "@/lib/mockData";
import { CheckCircle2, XCircle, Clock, ArrowLeft, Activity, DollarSign, Target, Calendar, Search, Package, Paperclip, Wrench, CheckSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRoute, Link } from "wouter";
import { useState, useContext } from "react";
import { AppContext } from "@/App";

export default function NonRoutineDetail() {
  const [match, params] = useRoute("/non-routines/:id");
  const id = match ? params.id : null;
  const { toast } = useToast();
  const ctx = useContext(AppContext);

  const [refresh, setRefresh] = useState(0);
  const nr = MOCK_DATA.nonRoutines.find(n => n.id === id);
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalAction, setModalAction] = useState<'Approve' | 'Reject'>('Approve');
  const [noteText, setNoteText] = useState("");
  const [laborEdits, setLaborEdits] = useState<{skill: string, hours: number}[]>([]);

  const getOverallApprovalStatus = (mroStatus?: string, customerStatus?: string) => {
    if (mroStatus === 'Rejected' || customerStatus === 'Rejected') return 'Rejected';
    if (mroStatus === 'Approved' && customerStatus === 'Approved') return 'Approved';
    return 'Pending Approval';
  };

  const getDecisionTimestamp = () => {
    return new Date().toLocaleString('en-GB', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  };
  
  if (!nr) {
    return (
      <AppShell title="Non-Routine Details">
        <div className="p-8 text-muted-foreground">Non-Routine not found</div>
      </AppShell>
    );
  }

  const wp = MOCK_DATA.activeWorkPackages.find(w => w.id === nr.workPackageId);
  const aircraftDisplay = getAircraftDisplay(nr.aircraftId);
  const isAutoApproved = (nr.quantityCapExceedance || 0) === 0 && (nr.priceCapExceedance || 0) === 0;

  const getDecisionDisplay = (role: 'MRO Admin' | 'Customer') => {
    if (isAutoApproved) {
      return { by: '', date: '' };
    }

    const status = role === 'MRO Admin' ? nr.mroApprovalStatus : nr.customerApprovalStatus;
    const rawUser = role === 'MRO Admin' ? nr.mroApprovedRejectedBy : nr.customerApprovedRejectedBy;
    const rawDate = role === 'MRO Admin' ? nr.mroApprovedRejectedDate : nr.customerApprovedRejectedDate;

    if (status !== 'Approved' && status !== 'Rejected') {
      return {
        by: rawUser ? getDisplayUserName(rawUser, role) : '',
        date: rawDate || '',
      };
    }

    return {
      by: getDisplayUserName(rawUser, role),
      date: rawDate || `${nr.raisedDate} ${role === 'MRO Admin' ? '09:30' : '14:15'} UTC`,
    };
  };

  const mroDecision = getDecisionDisplay('MRO Admin');
  const customerDecision = getDecisionDisplay('Customer');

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

  const openModal = (action: 'Approve' | 'Reject') => {
    setModalAction(action);
    setNoteText("");
    if (ctx?.userRole === 'MRO Admin' && nr.laborDetails) {
       setLaborEdits(nr.laborDetails.map(l => ({ skill: l.skill, hours: l.hours })));
    } else {
       setLaborEdits([]);
    }
    setIsModalOpen(true);
  };

  const handleLaborHoursChange = (skill: string, newHours: string) => {
    const hours = parseInt(newHours) || 0;
    setLaborEdits(prev => prev.map(l => l.skill === skill ? { ...l, hours } : l));
  };

  const handleModalSave = () => {
    const newStatus = modalAction === 'Approve' ? 'Approved' : 'Rejected';
    const isMRO = ctx?.userRole === 'MRO Admin';
    const decisionTimestamp = getDecisionTimestamp();
    const decisionUser = getDisplayUserName(
      ctx?.username,
      isMRO ? 'MRO Admin' : 'Customer'
    );
    
    if(!nr) return;
    let updatedNr = { ...nr };
    
    if (isMRO) {
      updatedNr.mroApprovalStatus = newStatus as any;
      updatedNr.mroApprovalNote = noteText;
      updatedNr.mroApprovedRejectedBy = decisionUser;
      updatedNr.mroApprovedRejectedDate = decisionTimestamp;
      updatedNr.approvalStatus = getOverallApprovalStatus(newStatus, updatedNr.customerApprovalStatus);
      
      if (laborEdits.length > 0 && updatedNr.laborDetails) {
        updatedNr.laborDetails = updatedNr.laborDetails.map(l => {
          const edit = laborEdits.find(e => e.skill === l.skill);
          return edit ? { ...l, hours: edit.hours } : l;
        });
        updatedNr.estimatedLaborImpact = updatedNr.laborDetails.reduce((sum, l) => sum + l.hours, 0);
        const partCost = updatedNr.partsDetails ? updatedNr.partsDetails.reduce((sum, p) => sum + (p.cost * p.qty), 0) : 0;
        const laborCost = updatedNr.laborDetails.reduce((sum, l) => sum + (l.hours * l.rate), 0);
        updatedNr.estimatedCost = partCost + laborCost;
      }
    } else {
      updatedNr.customerApprovalStatus = newStatus as any;
      updatedNr.customerApprovalNote = noteText;
      updatedNr.customerApprovedRejectedBy = decisionUser;
      updatedNr.customerApprovedRejectedDate = decisionTimestamp;
      updatedNr.approvalStatus = getOverallApprovalStatus(updatedNr.mroApprovalStatus, newStatus);
    }
    
    setRefresh(r => r + 1);

    const index = MOCK_DATA.nonRoutines.findIndex(n => n.id === nr.id);
    if(index > -1) {
      MOCK_DATA.nonRoutines[index] = updatedNr;
    }
    
    toast({ 
      title: `NR ${nr.id} ${modalAction === 'Approve' ? 'Approved' : 'Rejected'}`,
      variant: modalAction === 'Approve' ? "default" : "destructive" 
    });
    
    setIsModalOpen(false);
  };

  const getApprovalBadge = (status: string) => {
    if (status === 'Pending' || status === 'Pending Approval') return <Badge variant="outline" className="text-base py-1 px-4 bg-warning/10 text-warning-foreground border-warning/30"><Clock className="w-4 h-4 mr-2"/> Pending Approval</Badge>;
    if (status === 'Approved' || status === 'Not Required') return <Badge variant="outline" className="text-base py-1 px-4 bg-success/10 text-success border-success/30"><CheckCircle2 className="w-4 h-4 mr-2"/> Approved</Badge>;
    if (status === 'Rejected') return <Badge variant="outline" className="text-base py-1 px-4 bg-destructive/10 text-destructive border-destructive/30"><XCircle className="w-4 h-4 mr-2"/> Rejected</Badge>;
    return <Badge variant="secondary" className="text-base py-1 px-4">{status || 'Pending Approval'}</Badge>;
  };
  
  const getExecutionBadge = (status: string) => {
    if (status === 'Open') return <Badge variant="outline" className="text-base py-1 px-4 text-muted-foreground border-border">Status: Open</Badge>;
    if (status === 'In Work') return <Badge variant="outline" className="text-base py-1 px-4 bg-primary/10 text-primary border-primary/30">Status: In Work</Badge>;
    if (status === 'Closed') return <Badge variant="secondary" className="text-base py-1 px-4 opacity-70">Status: Closed</Badge>;
    return <Badge variant="secondary" className="text-base py-1 px-4">{status}</Badge>;
  };

  const isMRO = ctx?.userRole === 'MRO Admin';

  return (
    <AppShell title={`Non-Routine: ${nr.id}`}>
      <div className="space-y-6">

        <div className="flex flex-col md:flex-row justify-between items-start gap-4 border-b pb-6">
          <div>
            <h1 className="text-2xl font-heading font-bold text-foreground mb-2">{nr.description}</h1>
            <div className="flex items-center gap-3 text-muted-foreground">
              <span className="font-mono text-sm bg-muted px-2 py-1 rounded">WP: {nr.workPackageId}</span>
              <span className="text-sm">Raised: {nr.raisedDate}</span>
              <span className="text-sm">• Tail: {aircraftDisplay.tailNumber} • MSN: {aircraftDisplay.msn}</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="flex gap-4">
              <div className="flex flex-col items-end gap-1">
                 {getExecutionBadge(nr.executionStatus)}
              </div>
            </div>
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

            {/* Approval Notes Display moved here */}
            <Card className="card-technical bg-muted/10">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-primary" /> Approval Status & Notes
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {isMRO && (
                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-muted-foreground uppercase font-semibold">MRO Approval Status:</span>
                        {getApprovalBadge(nr.mroApprovalStatus || 'Pending Approval')}
                      </div>
                      {nr.mroApprovalNote && <p className="text-sm mt-1 p-2 bg-background border border-border/50 rounded">{nr.mroApprovalNote}</p>}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wider mb-1">MRO Approved/Rejected By</p>
                        <p className="font-mono bg-background border border-border/50 rounded px-3 py-2 min-h-10">{mroDecision.by}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wider mb-1">MRO Approved/Rejected Date</p>
                        <p className="font-mono bg-background border border-border/50 rounded px-3 py-2 min-h-10">{mroDecision.date}</p>
                      </div>
                    </div>
                  </div>
                )}
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs text-muted-foreground uppercase font-semibold">Customer Approval Status:</span>
                      {getApprovalBadge(nr.customerApprovalStatus || 'Pending Approval')}
                    </div>
                    {nr.customerApprovalNote && <p className="text-sm mt-1 p-2 bg-background border border-border/50 rounded">{nr.customerApprovalNote}</p>}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wider mb-1">Customer Approved/Rejected By</p>
                      <p className="font-mono bg-background border border-border/50 rounded px-3 py-2 min-h-10">{customerDecision.by}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wider mb-1">Customer Approved/Rejected Date</p>
                      <p className="font-mono bg-background border border-border/50 rounded px-3 py-2 min-h-10">{customerDecision.date}</p>
                    </div>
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
                      src={
                        nr.description.includes('Skin Corrosion') ? "/images/crack-inspection.png" : 
                        nr.description.includes('Wiring Damage') ? "/images/wiring-damage.png" : 
                        nr.description.includes('Hydraulic Leak') ? "/images/hydraulic-leak.png" :
                        nr.description.includes('Engine Fan Blade Wear') ? "/images/engine-fan-blade-wear.png" :
                        nr.description.includes('Landing Gear Wear') ? "/images/landing-gear-wear.png" :
                        nr.description.includes('Avionics Fault') ? "/images/avionics-fault.png" :
                        nr.description.includes('Fuel System Check') ? "/images/fuel-system-check.png" :
                        "/images/cargo-door-alignment.png"
                      } 
                      alt={nr.description} 
                      className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="p-2 bg-muted/30 text-xs text-muted-foreground truncate border-t border-border/50">
                      {nr.description.includes('Skin Corrosion') ? "IMG_INSP_0924.jpg" : 
                       nr.description.includes('Wiring Damage') ? "IMG_ELEC_1142.jpg" : 
                       nr.description.includes('Hydraulic Leak') ? "IMG_HYD_4421.jpg" : 
                       nr.description.includes('Engine Fan Blade Wear') ? "IMG_ENG_8890.jpg" :
                       nr.description.includes('Landing Gear Wear') ? "IMG_LDG_3321.jpg" :
                       nr.description.includes('Avionics Fault') ? "IMG_AVN_5541.jpg" :
                       nr.description.includes('Fuel System Check') ? "IMG_FUL_9981.jpg" :
                       "IMG_GEN_0001.jpg"}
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
                         {appliedRule.groupingLevel === 'Work Package' ? (
                           <>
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
                           </>
                         ) : (
                           <>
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
                           </>
                         )}
                       </div>

                       <div className="pt-2 border-t border-border/50 mt-2 space-y-2">
                         {(() => {
    const quantityCapExceedance = nr.quantityCapExceedance || 0;
    const priceCapExceedance = nr.priceCapExceedance || 0;
    const hasQtyExceed = quantityCapExceedance > 0;
    const hasPriceExceed = priceCapExceedance > 0;

    return (
      <>
        <div className="flex justify-between font-medium">
          <span className="text-foreground">Quantity Cap Exceedance:</span> 
          <span className={`font-mono text-base ${hasQtyExceed ? 'text-destructive' : 'text-foreground'}`}>
            {quantityCapExceedance.toLocaleString()} hours
          </span>
        </div>
        <div className="flex justify-between font-medium">
          <span className="text-foreground">Price Cap Exceedance:</span> 
          <span className={`font-mono text-base ${hasPriceExceed ? 'text-destructive' : 'text-foreground'}`}>
            ¥{priceCapExceedance.toLocaleString()}
          </span>
        </div>
      </>
    );
  })()}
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

        {/* Action Buttons */}
        {((isMRO && (nr.mroApprovalStatus === 'Pending Approval' || nr.mroApprovalStatus === undefined) && (nr.executionStatus === 'Open' || nr.executionStatus === 'In Work')) || (!isMRO && (nr.customerApprovalStatus === 'Pending Approval' || nr.customerApprovalStatus === undefined) && (nr.executionStatus === 'Open' || nr.executionStatus === 'In Work'))) && (
          <div className="flex flex-col gap-4 pt-4 border-t border-border/50">
            <div className="flex justify-end gap-4">
              <Button variant="outline" size="lg" className="border-destructive/30 text-destructive hover:bg-destructive/10" onClick={() => openModal('Reject')}>
                <XCircle className="w-5 h-5 mr-2" /> Reject
              </Button>
              <Button size="lg" className="bg-success hover:bg-success/90 text-white" onClick={() => openModal('Approve')}>
                <CheckCircle2 className="w-5 h-5 mr-2" /> Approve
              </Button>
            </div>
          </div>
        )}

        {/* Approval/Rejection Dialog */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {modalAction === 'Approve' ? (
                  <><CheckCircle2 className="w-5 h-5 text-success" /> Approve NR</>
                ) : (
                  <><XCircle className="w-5 h-5 text-destructive" /> Reject NR</>
                )}
              </DialogTitle>
              <DialogDescription>
                {isMRO ? "Review estimates and add your MRO decision note." : "Add your customer decision note."}
              </DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-4">
              
              {isMRO && laborEdits.length > 0 && (
                <div className="p-3 bg-muted/20 border border-border rounded-md space-y-2">
                  <Label className="text-xs text-muted-foreground uppercase font-semibold">Adjust Scheduled Labor Hours</Label>
                  {laborEdits.map((labor, i) => (
                    <div key={i} className="flex items-center justify-between gap-4">
                      <span className="text-sm font-medium">{labor.skill}</span>
                      <div className="flex items-center gap-2">
                        <Input 
                          type="number" 
                          className="w-20 h-8 text-right font-mono" 
                          value={labor.hours} 
                          onChange={(e) => handleLaborHoursChange(labor.skill, e.target.value)}
                        />
                        <span className="text-xs text-muted-foreground">hrs</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div>
                <label htmlFor="modal-note" className="block text-sm font-medium mb-2">{isMRO ? 'MRO Approval/Rejection Note:' : 'Customer Approval/Rejection Note:'}</label>
                <Textarea
                  id="modal-note"
                  placeholder="Enter notes..."
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  className="resize-none"
                  rows={4}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button 
                className={modalAction === 'Approve' ? 'bg-success hover:bg-success/90 text-white' : 'bg-destructive hover:bg-destructive/90 text-white'}
                onClick={handleModalSave}
              >
                Save
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </div>
    </AppShell>
  );
}
