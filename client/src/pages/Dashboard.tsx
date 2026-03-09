import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { MOCK_DATA, WPStatus, Invoice } from "@/lib/mockData";
import { Plane, AlertTriangle, CheckCircle2, Clock, ArrowRight, Activity, Wrench, FileText, ClipboardList, Zap, ShieldAlert, BarChart, ClipboardCheck, DollarSign, Download, ExternalLink, XCircle, Package, Settings } from "lucide-react";
import { Link } from "wouter";
import { CircularProgressbar } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { AppContext } from "@/App";
import { useContext } from "react";

export default function Dashboard() {
  const ctx = useContext(AppContext);
  
  const activeWPs = MOCK_DATA.activeWorkPackages.filter(wp => {
    if (ctx?.userRole === 'MRO Admin') {
      if (ctx?.activeCustomer === 'ana') return wp.aircraft.operator === 'ANA Group';
      if (ctx?.activeCustomer === 'peach') return wp.aircraft.operator === 'Peach Aviation';
      if (ctx?.activeCustomer === 'skymark') return wp.aircraft.operator === 'Skymark Airlines';
      if (ctx?.activeCustomer === 'jal_cargo') return wp.aircraft.operator === 'JAL Cargo';
      return false;
    }
    return wp.aircraft.operator === 'ANA Group'; // Default for Customer role
  });

  const activeWPIds = activeWPs.map(wp => wp.id);
  
  const pendingNRs = MOCK_DATA.nonRoutines.filter(nr => 
    nr.approvalStatus === 'Pending' && activeWPIds.includes(nr.workPackageId.replace('JAL-', ''))
  );
  const criticalAlerts = MOCK_DATA.alerts.filter(alert => activeWPIds.includes(alert.workPackageId.replace('JAL-', '')));
  const contracts = MOCK_DATA.contracts.filter(c => {
    if (ctx?.userRole === 'MRO Admin') {
      if (ctx?.activeCustomer === 'ana') return c.customer === 'ANA Group';
      if (ctx?.activeCustomer === 'peach') return c.customer === 'Peach Aviation';
      if (ctx?.activeCustomer === 'skymark') return c.customer === 'Skymark Airlines';
      if (ctx?.activeCustomer === 'jal_cargo') return c.customer === 'JAL Cargo';
      return false;
    }
    return c.customer === 'ANA Group';
  });
  const activityFeed = MOCK_DATA.activityFeed;
  
  // Calculate dynamic snapshot based on filtered data
  const snapshot = {
    wpsInMaintenance: activeWPs.length,
    wpsDelayed: activeWPs.filter(wp => wp.status === 'DELAYED').length,
    openNRs: MOCK_DATA.nonRoutines.filter(nr => activeWPIds.includes(nr.workPackageId.replace('JAL-', '')) && nr.executionStatus !== 'Closed').length,
    pendingApprovals: pendingNRs.length
  };

  const getStatusColor = (status: WPStatus) => {
    const formattedStatus = status.replace(/\s+/g, '_').toUpperCase();
    if (formattedStatus === 'IN_WORK') return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    if (formattedStatus === 'ON_TRACK') return 'bg-green-500/10 text-green-500 border-green-500/20';
    if (formattedStatus === 'DELAYED') return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
    if (formattedStatus === 'CRITICAL') return 'bg-red-500/10 text-red-500 border-red-500/20';
    return `status-${formattedStatus} border-transparent`;
  };

  const getStatusLabel = (status: WPStatus) => {
    if (status === 'IN WORK') return 'ON TRACK';
    return status;
  };

  const getCapColor = (pct: number) => {
    // Both labor and material coverage colors changed to Yellow as per rule
    return 'bg-yellow-400';
  };

  const customerMaterials = MOCK_DATA.customerMaterials?.filter(m => activeWPIds.includes(m.workPackageId)) || [];

  return (
    <AppShell title="Fleet Maintenance Dashboard">
      
      {/* Customer Context Banner */}
      <div className="bg-[#1a2a44] border border-[#1e3459] rounded-lg p-4 mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 h-full w-32 bg-gradient-to-l from-primary/20 to-transparent pointer-events-none"></div>
        <div className="z-10">
          <h3 className="font-heading font-bold text-lg text-white">{activeWPs.length} Aircraft in Maintenance | {criticalAlerts.length} Critical Alerts</h3>
          <p className="text-sm text-white/70">JAL MRO Facilities: Naha, Haneda, Narita, Osaka</p>
        </div>
      </div>

      {/* Measurable KPIs Snapshot */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="card-technical border-l-4 border-l-primary">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-1">WPs in Maintenance</p>
              <div className="text-xl font-heading font-bold">{snapshot.wpsInMaintenance}</div>
            </div>
            <Plane className="h-6 w-6 text-primary opacity-80" />
          </CardContent>
        </Card>
        <Card className="card-technical border-l-4 border-l-destructive">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-1">WPs Delayed</p>
              <div className="text-xl font-heading font-bold">{snapshot.wpsDelayed}</div>
            </div>
            <AlertTriangle className="h-6 w-6 text-destructive opacity-80" />
          </CardContent>
        </Card>
        <Card className="card-technical border-l-4 border-l-warning">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-1">Open Non-Routines</p>
              <div className="text-xl font-heading font-bold">{snapshot.openNRs}</div>
            </div>
            <ClipboardList className="h-6 w-6 text-warning opacity-80" />
          </CardContent>
        </Card>
        <Card className="card-technical border-l-4 border-l-success">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-1">Pending Approvals</p>
              <div className="text-xl font-heading font-bold">{snapshot.pendingApprovals}</div>
            </div>
            <ClipboardCheck className="h-6 w-6 text-success opacity-80" />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Feed: Aircraft in Maintenance */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-lg font-heading font-semibold flex items-center gap-2">
            <Plane className="w-5 h-5 text-primary" />
            Aircraft in Maintenance
          </h2>
          
          <div className="space-y-4">
            {activeWPs.map((wp) => (
              <Card key={wp.id} className="card-technical hover:border-primary/40 transition-all duration-300 group overflow-hidden">
                {/* Aircraft Header (Expandable Trigger Area) */}
                <CardContent className="p-0">
                  <details className="group/details">
                    <summary className="p-5 cursor-pointer list-none [&::-webkit-details-marker]:hidden flex flex-col md:flex-row justify-between gap-4 bg-muted/5 hover:bg-muted/10 transition-colors">
                      <div className="flex gap-5 items-center w-full">
                         {/* Expand/Collapse Icon */}
                         <div className="text-muted-foreground group-open/details:rotate-90 transition-transform duration-200">
                           <ArrowRight className="w-5 h-5" />
                         </div>
                         
                         {/* Circular Progress */}
                         <div className="w-16 h-16 shrink-0" role="img" aria-label={`Work package progress ${wp.progress}%`}>
                            <CircularProgressbar 
                              value={wp.progress} 
                              text={`${wp.progress}%`}
                              styles={{
                                path: { stroke: '#22c55e' }, // Green color
                                text: { fill: 'hsl(var(--foreground))', fontSize: '24px', fontWeight: 'bold' }
                              }}
                            />
                         </div>
                         
                         <div className="space-y-1.5 flex-1">
                           <div className="flex items-center gap-2">
                             <span className="font-heading font-bold text-xl">{wp.aircraft.id}</span>
                             <span className="text-sm font-medium text-muted-foreground">({wp.aircraft.operator} - {wp.aircraft.type})</span>
                             <Badge className={`ml-2 shadow-none font-medium border ${getStatusColor(getStatusLabel(wp.status))} ${wp.aog ? 'aog-pulse' : ''}`}>{getStatusLabel(wp.status)}</Badge>
                           </div>
                           <div className="text-sm font-medium">{wp.id} <span className="text-muted-foreground mx-1">•</span> {wp.title}</div>
                           <div className="text-sm text-muted-foreground">
                             <span className="font-medium text-foreground">Location:</span> {wp.location} <span className="mx-2">|</span> <span className="font-medium text-foreground">Est. End:</span> {wp.plannedEndDate}
                           </div>
                         </div>
                         
                         <div className="flex flex-col items-end justify-center pr-2">
                           <Link href={`/work-packages/${wp.id}`}>
                             <Button variant="outline" size="sm" className="group-hover:bg-primary group-hover:text-white transition-colors hover:shadow-[0_0_15px_rgba(200,16,46,0.3)]">
                               View Work Package
                             </Button>
                           </Link>
                         </div>
                      </div>
                    </summary>

                    {/* Expanded Content */}
                    <div className="p-5 border-t border-border/50 bg-background/50 space-y-6">
                      
                      {/* Aircraft Level Approvals */}
                      <div>
                        <h4 className="text-sm font-semibold mb-3 flex items-center gap-2 text-foreground">
                          <ClipboardCheck className="w-4 h-4 text-warning" /> Approvals
                        </h4>
                        <div className="rounded-md border border-border/50 bg-background overflow-hidden">
                          <table className="w-full text-sm text-left">
                            <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border/50">
                              <tr>
                                <th className="px-4 py-2 font-medium">Approval Type</th>
                                <th className="px-4 py-2 font-medium">Work Package</th>
                                <th className="px-4 py-2 font-medium">Description</th>
                                <th className="px-4 py-2 font-medium text-right">Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {MOCK_DATA.nonRoutines
                                .filter(nr => nr.aircraftId === wp.aircraft.id && nr.approvalStatus === 'Pending')
                                .map((nr, idx) => (
                                <tr key={idx} className="border-b border-border/50 last:border-0 hover:bg-muted/10">
                                  <td className="px-4 py-2 font-medium">{nr.approvalType || 'NR Estimate'}</td>
                                  <td className="px-4 py-2 font-mono text-xs">{nr.workPackageId}</td>
                                  <td className="px-4 py-2 max-w-[200px] truncate" title={nr.description}>{nr.description}</td>
                                  <td className="px-4 py-2 text-right">
                                    <Badge variant="outline" className="bg-warning/10 text-warning-foreground border-warning/30 text-[10px]">Pending</Badge>
                                  </td>
                                </tr>
                              ))}
                              {MOCK_DATA.nonRoutines.filter(nr => nr.aircraftId === wp.aircraft.id && nr.approvalStatus === 'Pending').length === 0 && (
                                <tr><td colSpan={4} className="px-4 py-3 text-center text-muted-foreground text-xs">No pending approvals</td></tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Contract Cap Usage (Grouped under Aircraft/WP) */}
                      <div>
                        <h4 className="text-sm font-semibold mb-3 flex items-center gap-2 text-foreground">
                          <BarChart className="w-4 h-4 text-primary" /> Contract Cap Usage
                        </h4>
                        <div className="rounded-md border border-border/50 bg-background overflow-hidden">
                          <table className="w-full text-sm text-left">
                            <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border/50">
                              <tr>
                                <th className="px-4 py-2 font-medium">Work Package</th>
                                <th className="px-4 py-2 font-medium">Cap Type</th>
                                <th className="px-4 py-2 font-medium text-right">Used</th>
                                <th className="px-4 py-2 font-medium text-right">Cap</th>
                                <th className="px-4 py-2 font-medium text-center">Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {/* Show aggregated rules for this specific WP from the active contract */}
                              {contracts.length > 0 && contracts[0].contractLines.map(line => 
                                line.rules.map(rule => {
                                  const pct = (rule.consumed / rule.total) * 100;
                                  const isPrice = rule.capType === 'Free Price Cap';
                                  const prefix = isPrice ? '¥' : '';
                                  // Mock status calculation based on pct
                                  let statusBadge = <Badge variant="outline" className="bg-success/10 text-success border-success/30 text-[10px]">OK</Badge>;
                                  if (pct > 90) statusBadge = <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/30 text-[10px]">Exceeded</Badge>;
                                  else if (pct > 75) statusBadge = <Badge variant="outline" className="bg-warning/10 text-warning-foreground border-warning/30 text-[10px]">Warning</Badge>;

                                  return (
                                    <tr key={`${line.id}-${rule.id}`} className="border-b border-border/50 last:border-0 hover:bg-muted/10">
                                      <td className="px-4 py-2 font-mono text-xs">{wp.id}</td>
                                      <td className="px-4 py-2 font-medium">{rule.name} <span className="text-[10px] text-muted-foreground ml-1 font-normal">({rule.groupingLevel})</span></td>
                                      <td className="px-4 py-2 text-right font-mono">{prefix}{(rule.consumed / (isPrice ? 1000000 : 1)).toFixed(isPrice ? 1 : 0)}{isPrice ? 'M' : ''}</td>
                                      <td className="px-4 py-2 text-right font-mono">{prefix}{(rule.total / (isPrice ? 1000000 : 1)).toFixed(isPrice ? 1 : 0)}{isPrice ? 'M' : ''}</td>
                                      <td className="px-4 py-2 text-center">{statusBadge}</td>
                                    </tr>
                                  );
                                })
                              )}
                              {contracts.length === 0 && (
                                <tr><td colSpan={5} className="px-4 py-3 text-center text-muted-foreground text-xs">No active contract data</td></tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>

                    </div>
                  </details>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {/* Customer Material Responsibility Display */}
          <div className="pt-2">
             <h2 className="text-lg font-heading font-semibold flex items-center gap-2 mb-4">
               <Package className="w-5 h-5 text-primary" />
               Customer Material Responsibility
             </h2>
             <Card className="card-technical">
               <div className="overflow-x-auto">
                 <table className="w-full text-sm text-left">
                   <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border">
                     <tr>
                       <th scope="col" className="px-4 py-3 font-medium">Aircraft</th>
                       <th scope="col" className="px-4 py-3 font-medium">Work Package</th>
                       <th scope="col" className="px-4 py-3 font-medium">Part</th>
                       <th scope="col" className="px-4 py-3 font-medium">Part Number</th>
                       <th scope="col" className="px-4 py-3 font-medium text-center">Qty Required</th>
                       <th scope="col" className="px-4 py-3 font-medium text-center">Customer Supply Status</th>
                     </tr>
                   </thead>
                   <tbody>
                     {customerMaterials.map((mat, idx) => (
                       <tr key={idx} className="border-b border-border/50 hover:bg-muted/10">
                         <td className="px-4 py-3 font-mono font-medium">{mat.aircraftId}</td>
                         <td className="px-4 py-3 font-mono text-xs">{mat.workPackageId}</td>
                         <td className="px-4 py-3">{mat.part}</td>
                         <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{mat.partNumber}</td>
                         <td className="px-4 py-3 text-center">{mat.qty}</td>
                         <td className="px-4 py-3 text-center">
                           <Badge variant="outline" className={`
                             ${mat.status === 'Pending' ? 'bg-warning/20 text-warning-foreground border-warning/40' : 
                               mat.status === 'Received' ? 'bg-success/10 text-success border-success/30' : ''}
                           `}>
                             {mat.status}
                           </Badge>
                         </td>
                       </tr>
                     ))}
                     {customerMaterials.length === 0 && (
                       <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">No customer materials required for current aircraft.</td></tr>
                     )}
                   </tbody>
                 </table>
               </div>
             </Card>
          </div>

          {/* Approvals Requiring Action */}
          <div className="pt-4">
             <h2 className="text-lg font-heading font-semibold flex items-center gap-2 mb-4">
               <ClipboardCheck className="w-5 h-5 text-warning" />
               Approvals Requiring Action
             </h2>
             <Card className="card-technical">
               <div className="overflow-x-auto">
                 <table className="w-full text-sm text-left">
                   <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border">
                     <tr>
                       <th scope="col" className="px-4 py-3 font-medium">Aircraft</th>
                       <th scope="col" className="px-4 py-3 font-medium">Approval Type</th>
                       <th scope="col" className="px-4 py-3 font-medium">Work Package</th>
                       <th scope="col" className="px-4 py-3 font-medium">Description</th>
                       <th scope="col" className="px-4 py-3 font-medium">Est. Cost</th>
                       <th scope="col" className="px-4 py-3 font-medium text-right">Actions</th>
                     </tr>
                   </thead>
                   <tbody>
                     {pendingNRs.map(nr => (
                       <tr key={nr.id} className="border-b border-border/50 hover:bg-muted/10">
                         <td className="px-4 py-3 font-mono font-medium">{nr.aircraftId}</td>
                         <td className="px-4 py-3 font-medium">{nr.approvalType || 'NR Estimate'}</td>
                         <td className="px-4 py-3 font-mono text-xs">{nr.workPackageId}</td>
                         <td className="px-4 py-3 max-w-[200px] truncate" title={nr.description}>{nr.description}</td>
                         <td className="px-4 py-3 font-mono">¥{nr.estimatedCost.toLocaleString()}</td>
                         <td className="px-4 py-3 text-right">
                           <Link href={`/non-routines?id=${nr.id}`}>
                             <Button size="sm" variant="ghost" className="h-8 hover:text-primary transition-colors">Review</Button>
                           </Link>
                         </td>
                       </tr>
                     ))}
                     {pendingNRs.length === 0 && (
                       <tr><td colSpan={6} className="px-4 py-6 text-center text-muted-foreground">No pending approvals.</td></tr>
                     )}
                   </tbody>
                 </table>
               </div>
             </Card>
          </div>
          
          {/* Removed Parts Tracking */}
          <div className="pt-4">
             <h2 className="text-lg font-heading font-semibold flex items-center gap-2 mb-4">
               <Settings className="w-5 h-5 text-muted-foreground" />
               Removed Parts Tracking
             </h2>
             <Card className="card-technical">
               <div className="overflow-x-auto">
                 <table className="w-full text-sm text-left">
                   <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border">
                     <tr>
                       <th scope="col" className="px-4 py-3 font-medium">Aircraft</th>
                       <th scope="col" className="px-4 py-3 font-medium">Work Package</th>
                       <th scope="col" className="px-4 py-3 font-medium">Part</th>
                       <th scope="col" className="px-4 py-3 font-medium">Serial Number</th>
                       <th scope="col" className="px-4 py-3 font-medium text-right">Removal Date</th>
                     </tr>
                   </thead>
                   <tbody>
                     {MOCK_DATA.removedParts?.filter(rp => activeWPIds.includes(rp.workPackageId)).map((rp, idx) => (
                       <tr key={idx} className="border-b border-border/50 hover:bg-muted/10">
                         <td className="px-4 py-3 font-mono font-medium">{rp.aircraftId}</td>
                         <td className="px-4 py-3 font-mono text-xs">{rp.workPackageId}</td>
                         <td className="px-4 py-3">{rp.part}</td>
                         <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{rp.serialNumber}</td>
                         <td className="px-4 py-3 text-right text-muted-foreground">{rp.removalDate}</td>
                       </tr>
                     ))}
                     {!MOCK_DATA.removedParts?.filter(rp => activeWPIds.includes(rp.workPackageId)).length && (
                       <tr><td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">No removed parts recorded.</td></tr>
                     )}
                   </tbody>
                 </table>
               </div>
             </Card>
          </div>

        </div>

        {/* Right Column: Alerts, Activity & Invoicing */}
        <div className="space-y-6">
          
          {/* Invoicing Section */}
          <Card className="card-technical border-l-4 border-l-destructive bg-destructive/5">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-heading flex items-center justify-between">
                <div className="flex items-center gap-2 text-white">
                  <DollarSign className="w-5 h-5" /> Invoicing Overview
                </div>
                <Badge variant="destructive" className="font-mono text-xs">Action Required</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col gap-1 border-b border-border/50 pb-3">
                <span className="text-2xl font-mono font-bold text-destructive">
                  ¥{(MOCK_DATA.invoices.filter(i => activeWPs.some(wp => wp.aircraft.id === i.aircraftId) && i.status === 'PENDING APPROVAL').reduce((sum, inv) => sum + inv.amount, 0) / 1000000).toFixed(0)}M
                </span>
                <span className="text-sm font-medium text-muted-foreground">Pending</span>
              </div>
              <div className="flex flex-col gap-1 border-b border-border/50 pb-3">
                <span className="text-xl font-mono font-bold">¥42M</span>
                <span className="text-sm text-muted-foreground">Due This Week</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {MOCK_DATA.invoices.filter(i => activeWPs.some(wp => wp.aircraft.id === i.aircraftId) && i.status === 'PENDING APPROVAL').length} Open
                </span>
                <span className="text-success font-medium flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> 8 Paid</span>
              </div>
              
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="w-full mt-2 group-hover:bg-primary group-hover:text-white transition-colors hover:shadow-[0_0_15px_rgba(200,16,46,0.3)] border border-primary text-primary bg-transparent hover:bg-primary hover:text-white rounded-md h-9">View All Invoices <ArrowRight className="w-4 h-4 ml-2" /></Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[600px] border-border/50 bg-background/95 backdrop-blur-xl">
                  <DialogHeader className="border-b border-border/50 pb-4">
                    <DialogTitle className="flex items-center gap-2 text-xl font-heading">
                      <DollarSign className="w-5 h-5 text-primary" /> Invoice Review
                    </DialogTitle>
                  </DialogHeader>
                  <div className="py-4 space-y-4">
                    {MOCK_DATA.invoices.map((inv: Invoice) => (
                      <Card key={inv.id} className="card-technical overflow-hidden border-l-4 border-l-destructive">
                        <CardContent className="p-0">
                          <div className="p-4 border-b border-border/50 bg-muted/10 flex justify-between items-start">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-mono font-bold text-primary">{inv.id}</span>
                                <Badge variant="outline" className={`text-[10px] uppercase border-transparent ${inv.status === 'OVERDUE' ? 'bg-destructive text-destructive-foreground' : 'bg-warning text-warning-foreground'}`}>
                                  {inv.status}
                                </Badge>
                              </div>
                              <div className="text-sm font-medium">{inv.aircraftId} • {inv.title}</div>
                            </div>
                            <div className="text-right">
                              <div className="text-xl font-mono font-bold">¥{(inv.amount / 1000000).toFixed(1)}M</div>
                              <div className="text-xs text-muted-foreground">Due: {inv.dueDate}</div>
                            </div>
                          </div>
                          <div className="p-4 bg-background">
                            <div className="flex gap-2 justify-end mt-4">
                              <Button variant="outline" size="sm" className="gap-1 border-border/50">
                                <Download className="w-3.5 h-3.5" /> PDF
                              </Button>
                              <Button variant="outline" size="sm" className="gap-1 text-destructive border-destructive/30 hover:bg-destructive/10">
                                <XCircle className="w-3.5 h-3.5" /> Reject
                              </Button>
                              <Button size="sm" className="gap-1 bg-success hover:bg-success/90 text-success-foreground">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Approve ¥{(inv.amount / 1000000).toFixed(1)}M
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>

          {/* Alerts */}
          <Card className="card-technical">
             <CardHeader className="pb-3">
              <CardTitle className="text-base font-heading flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> Operational Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
               {criticalAlerts.map(alert => (
                 <div key={alert.id} className={`p-3 rounded-md border ${
                   alert.severity === 'Critical' ? 'bg-destructive/10 border-destructive/20 text-destructive-foreground' : 
                   alert.severity === 'Warning' ? 'bg-warning/10 border-warning/20' : 'bg-muted/30 border-border'
                 }`}>
                   <div className="flex items-center gap-2 mb-1">
                     <Badge variant="outline" className={`text-[10px] uppercase h-5 px-1.5 ${
                       alert.severity === 'Critical' ? 'border-destructive/30 text-destructive' : 
                       alert.severity === 'Warning' ? 'border-warning/30 text-warning-foreground' : ''
                     }`}>{alert.type}</Badge>
                     <span className="text-[10px] font-mono opacity-70">{alert.aircraftId}</span>
                   </div>
                   <p className="text-sm leading-snug font-medium">{alert.message}</p>
                 </div>
               ))}
            </CardContent>
          </Card>

        </div>
      </div>
    </AppShell>
  );
}
