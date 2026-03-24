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
import React, { useContext } from "react";

export default function Dashboard() {
  const ctx = useContext(AppContext);
  
  const [visibleWidgets, setVisibleWidgets] = React.useState({
    kpis: true,
    mainFeed: true,
    alerts: true
  });
  const [isConfigOpen, setIsConfigOpen] = React.useState(false);
  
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

  const uniqueAircraftWPs = activeWPs.reduce((acc, wp) => {
    if (!acc[wp.aircraft.id]) {
      acc[wp.aircraft.id] = [];
    }
    acc[wp.aircraft.id].push(wp);
    return acc;
  }, {} as Record<string, typeof activeWPs>);

  const getAircraftStatus = (aircraftWPs: typeof activeWPs) => {
    const hasDelayed = aircraftWPs.some(wp => wp.status === 'DELAYED');
    if (hasDelayed) {
      const delayedWP = aircraftWPs.find(wp => wp.status === 'DELAYED');
      return {
        status: 'DELAYED',
        days: delayedWP?.delayDays || 0,
        cause: delayedWP?.delayCause || 'Unknown',
        sourceWpId: delayedWP?.id || ''
      };
    }
    // Find WP with least remaining days for On Track aircraft
    const earliestWP = aircraftWPs.reduce((prev, current) => {
        const prevDays = prev.daysRemaining ?? Infinity;
        const currDays = current.daysRemaining ?? Infinity;
        return prevDays < currDays ? prev : current;
    }, aircraftWPs[0]);
    
    return {
      status: 'ON TRACK',
      days: earliestWP?.daysRemaining || 0,
      cause: null,
      sourceWpId: null
    };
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
        <div className="z-10 flex-1">
          <h3 className="font-heading font-bold text-lg text-white">{activeWPs.length} Aircraft in Maintenance | {criticalAlerts.length} Critical Alerts</h3>
          <p className="text-sm text-white/70">JAL MRO Facilities: Naha, Haneda, Narita, Osaka</p>
        </div>
        <div className="z-10 ml-auto">
          <Dialog open={isConfigOpen} onOpenChange={setIsConfigOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white">
                <Settings className="w-4 h-4 mr-2" /> Configure Dashboard
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Dashboard Configuration</DialogTitle>
                <DialogDescription>Show or hide specific widgets on your dashboard.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="flex items-center justify-between">
                  <label htmlFor="show-kpis" className="text-sm font-medium">KPIs Summary</label>
                  <input type="checkbox" id="show-kpis" checked={visibleWidgets.kpis} onChange={(e) => setVisibleWidgets(prev => ({...prev, kpis: e.target.checked}))} className="rounded text-primary h-4 w-4" />
                </div>
                <div className="flex items-center justify-between">
                  <label htmlFor="show-mainFeed" className="text-sm font-medium">Aircraft in Maintenance</label>
                  <input type="checkbox" id="show-mainFeed" checked={visibleWidgets.mainFeed} onChange={(e) => setVisibleWidgets(prev => ({...prev, mainFeed: e.target.checked}))} className="rounded text-primary h-4 w-4" />
                </div>
                <div className="flex items-center justify-between">
                  <label htmlFor="show-alerts" className="text-sm font-medium">Operational Alerts</label>
                  <input type="checkbox" id="show-alerts" checked={visibleWidgets.alerts} onChange={(e) => setVisibleWidgets(prev => ({...prev, alerts: e.target.checked}))} className="rounded text-primary h-4 w-4" />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => setIsConfigOpen(false)}>Save Changes</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Measurable KPIs Snapshot */}
      {visibleWidgets.kpis && (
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
        <Link href="/non-routines?status=Pending" className="block transition-transform hover:scale-[1.02]">
          <Card className="card-technical border-l-4 border-l-success h-full cursor-pointer hover:border-success/50 transition-colors">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-1">Pending Approvals</p>
                <div className="text-xl font-heading font-bold">{snapshot.pendingApprovals}</div>
              </div>
              <ClipboardCheck className="h-6 w-6 text-success opacity-80" />
            </CardContent>
          </Card>
        </Link>
      </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Feed: Aircraft in Maintenance & Customer Materials */}
        {visibleWidgets.mainFeed ? (
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-lg font-heading font-semibold flex items-center gap-2">
            <Plane className="w-5 h-5 text-primary" />
            Aircraft in Maintenance
          </h2>
          
          <div className="space-y-4">
            {Object.entries(uniqueAircraftWPs).map(([aircraftId, wps]) => {
              const aircraft = wps[0].aircraft;
              const statusInfo = getAircraftStatus(wps);
              
              return (
              <Card key={aircraftId} className="card-technical hover:border-primary/40 transition-all duration-300 group overflow-hidden">
                {/* Aircraft Header (Expandable Trigger Area) */}
                <CardContent className="p-0">
                  <details className="group/details">
                    <summary className="p-5 cursor-pointer list-none [&::-webkit-details-marker]:hidden flex flex-col md:flex-row justify-between gap-4 bg-muted/5 hover:bg-muted/10 transition-colors">
                      <div className="flex gap-5 items-center w-full">
                         {/* Expand/Collapse Icon */}
                         <div className="text-muted-foreground group-open/details:rotate-90 transition-transform duration-200 mt-1">
                           <ArrowRight className="w-5 h-5" />
                         </div>
                         
                         <div className="space-y-1.5 flex-1">
                           <div className="flex items-center gap-2">
                             <span className="font-heading font-bold text-xl">{aircraftId}</span>
                             <span className="text-sm font-medium text-muted-foreground">({aircraft.operator} - {aircraft.type})</span>
                             <Badge className={`ml-2 shadow-none font-medium border ${statusInfo.status === 'DELAYED' ? 'bg-destructive/10 text-destructive border-destructive/20' : 'bg-success/10 text-success border-success/20'}`}>
                               {statusInfo.status}
                             </Badge>
                           </div>
                           <div className="text-sm text-muted-foreground">
                             <span className="font-medium text-foreground">{wps.length} Work Package{wps.length > 1 ? 's' : ''}</span>
                           </div>
                           
                           {statusInfo.status === 'DELAYED' ? (
                             <div className="mt-3 flex flex-col gap-1">
                               <div className="text-lg font-bold text-destructive uppercase tracking-wide">
                                 {statusInfo.days} DAYS DELAYED
                               </div>
                               <div className="text-sm font-medium text-destructive/80">
                                 Cause: {statusInfo.cause} ({wps.find(w => w.id === statusInfo.sourceWpId)?.title} WP)
                               </div>
                             </div>
                           ) : (
                             <div className="mt-3">
                               <div className="text-2xl font-bold text-success uppercase tracking-wide">
                                 {statusInfo.days} DAYS REMAINING
                               </div>
                             </div>
                           )}
                         </div>
                      </div>
                    </summary>

                    {/* Expanded Content */}
                    <div className="p-5 border-t border-border/50 bg-background/50 space-y-6">
                      
                      {/* Work Packages Table */}
                      <div>
                        <h4 className="text-sm font-semibold mb-3 flex items-center gap-2 text-foreground">
                          <Wrench className="w-4 h-4 text-primary" /> Work Packages
                        </h4>
                        <div className="rounded-md border border-border/50 bg-background overflow-hidden">
                          <table className="w-full text-sm text-left">
                            <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border/50">
                              <tr>
                                <th className="px-4 py-2 font-medium">Work Package</th>
                                <th className="px-4 py-2 font-medium">Type</th>
                                <th className="px-4 py-2 font-medium">Status</th>
                                <th className="px-4 py-2 font-medium">Delay</th>
                              </tr>
                            </thead>
                            <tbody>
                              {wps.map(wp => (
                                <tr key={wp.id} className="border-b border-border/50 last:border-0 hover:bg-muted/10">
                                  <td className="px-4 py-2 font-medium">
                                    <Link href={`/work-packages/${wp.id}`} className="hover:underline text-primary">{wp.id}</Link>
                                  </td>
                                  <td className="px-4 py-2">{wp.type}</td>
                                  <td className="px-4 py-2">
                                    <Badge variant="outline" className={getStatusColor(getStatusLabel(wp.status))}>{getStatusLabel(wp.status)}</Badge>
                                  </td>
                                  <td className="px-4 py-2 font-medium">
                                    {wp.delayDays ? <span className="text-destructive">{wp.delayDays} days</span> : <span className="text-muted-foreground">—</span>}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Aircraft Level Approvals (NR Only) */}
                      <div>
                        <h4 className="text-sm font-semibold mb-3 flex items-center gap-2 text-foreground">
                          <ClipboardCheck className="w-4 h-4 text-warning" /> NR Approvals
                        </h4>
                        <div className="rounded-md border border-border/50 bg-background overflow-hidden">
                          <table className="w-full text-sm text-left">
                            <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border/50">
                              <tr>
                                <th className="px-4 py-2 font-medium">Action Type</th>
                                <th className="px-4 py-2 font-medium">Work Package</th>
                                <th className="px-4 py-2 font-medium">Priority</th>
                                <th className="px-4 py-2 font-medium text-center">Status</th>
                                <th className="px-4 py-2 font-medium text-right">Action</th>
                              </tr>
                            </thead>
                            <tbody>
                              {MOCK_DATA.actionItems
                                .filter(act => wps.some(wp => wp.id === act.workPackageId) && act.status === 'Pending' && act.type === 'NR Approval')
                                .map((act, idx) => (
                                <tr key={idx} className="border-b border-border/50 last:border-0 hover:bg-muted/10">
                                  <td className="px-4 py-2 font-medium">{act.type}</td>
                                  <td className="px-4 py-2 font-mono text-xs text-muted-foreground">{act.workPackageId}</td>
                                  <td className="px-4 py-2">
                                    <Badge variant="outline" className={`text-[10px] ${
                                      act.priority === 'High' ? 'bg-destructive/10 text-destructive border-destructive/30' : 
                                      act.priority === 'Medium' ? 'bg-warning/10 text-warning-foreground border-warning/30' : 
                                      'bg-muted text-muted-foreground'
                                    }`}>
                                      {act.priority}
                                    </Badge>
                                  </td>
                                  <td className="px-4 py-2 text-center">
                                    <Badge variant="outline" className="bg-warning/10 text-warning-foreground border-warning/30 text-[10px]">Pending</Badge>
                                  </td>
                                  <td className="px-4 py-2 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                      {act.relatedItemId ? (
                                        <Link href={`/non-routines?nr=${act.relatedItemId}`}>
                                          <Button size="sm" variant="ghost" className="h-7 px-2 text-xs hover:text-primary">Review</Button>
                                        </Link>
                                      ) : (
                                        <Button size="sm" variant="ghost" className="h-7 px-2 text-xs hover:text-primary">Review</Button>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              ))}
                              {MOCK_DATA.actionItems.filter(act => wps.some(wp => wp.id === act.workPackageId) && act.status === 'Pending' && act.type === 'NR Approval').length === 0 && (
                                <tr><td colSpan={5} className="px-4 py-3 text-center text-muted-foreground text-xs">No pending NR approvals</td></tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Contract Cap Usage (Grouped under Aircraft per WP) */}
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
                                {wps.map(wp => {
                                  // For mockup purposes: Generate one Free Quantity Cap and one Free Price Cap per WP
                                  const laborConsumed = wp.tasks.completed * 3;
                                  const laborTotal = wp.tasks.total * 3;
                                  const laborExceeded = laborConsumed > laborTotal;
                                  
                                  // Ensure we have at least one exceeded and one OK status across the list by manipulating the consumed value slightly based on index
                                  const isFirstWP = wps.indexOf(wp) === 0;
                                  
                                  const materialTotal = 50000000;
                                  const materialConsumed = isFirstWP ? 55000000 : 20000000; // Force first one to be exceeded for the sake of the requirement
                                  const materialExceeded = materialConsumed > materialTotal;
                                  
                                  return (
                                    <React.Fragment key={wp.id}>
                                      <tr className="border-b border-border/50 hover:bg-muted/10">
                                        <td className="px-4 py-2 font-medium text-xs font-mono">{wp.id}</td>
                                        <td className="px-4 py-2 font-medium">Free Quantity Cap</td>
                                        <td className="px-4 py-2 text-right font-mono">{laborConsumed}H</td>
                                        <td className="px-4 py-2 text-right font-mono">{laborTotal}H</td>
                                        <td className="px-4 py-2 text-center">
                                          {laborExceeded ? (
                                            <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/30 text-[10px]">Exceeded</Badge>
                                          ) : (
                                            <Badge variant="outline" className="bg-success/10 text-success border-success/30 text-[10px]">OK</Badge>
                                          )}
                                        </td>
                                      </tr>
                                      <tr className="border-b border-border/50 hover:bg-muted/10">
                                        <td className="px-4 py-2 font-medium text-xs font-mono">{wp.id}</td>
                                        <td className="px-4 py-2 font-medium">Free Price Cap</td>
                                        <td className="px-4 py-2 text-right font-mono">¥{(materialConsumed/1000000).toFixed(1)}M</td>
                                        <td className="px-4 py-2 text-right font-mono">¥{(materialTotal/1000000).toFixed(1)}M</td>
                                        <td className="px-4 py-2 text-center">
                                          {materialExceeded ? (
                                            <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/30 text-[10px]">Exceeded</Badge>
                                          ) : (
                                            <Badge variant="outline" className="bg-success/10 text-success border-success/30 text-[10px]">OK</Badge>
                                          )}
                                        </td>
                                      </tr>
                                    </React.Fragment>
                                  );
                                })}
                              {contracts.length === 0 && (
                                <tr><td colSpan={5} className="px-4 py-3 text-center text-muted-foreground text-xs">No active contract data</td></tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Removed Parts Tracking */}
                      <div>
                        <h4 className="text-sm font-semibold mb-3 flex items-center gap-2 text-foreground">
                          <Settings className="w-4 h-4 text-muted-foreground" /> Removed Parts
                        </h4>
                        <div className="rounded-md border border-border/50 bg-background overflow-hidden">
                          <table className="w-full text-sm text-left">
                            <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border/50">
                              <tr>
                                <th className="px-4 py-2 font-medium">Work Package</th>
                                <th className="px-4 py-2 font-medium">Part</th>
                                <th className="px-4 py-2 font-medium">Serial Number</th>
                                <th className="px-4 py-2 font-medium">Removal Date</th>
                                <th className="px-4 py-2 font-medium">Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {MOCK_DATA.removedParts?.filter(rp => wps.some(wp => wp.id === rp.workPackageId)).map((rp, idx) => (
                                <tr key={idx} className="border-b border-border/50 last:border-0 hover:bg-muted/10">
                                  <td className="px-4 py-2 font-mono text-xs text-muted-foreground">{rp.workPackageId}</td>
                                  <td className="px-4 py-2">{rp.part}</td>
                                  <td className="px-4 py-2 font-mono text-xs text-muted-foreground">{rp.serialNumber}</td>
                                  <td className="px-4 py-2 text-muted-foreground">{rp.removalDate}</td>
                                  <td className="px-4 py-2">
                                    <Badge variant="outline" className="bg-muted/50 text-muted-foreground text-[10px]">
                                      {idx % 2 === 0 ? 'Shipped to Customer' : 'Awaiting Shipment'}
                                    </Badge>
                                  </td>
                                </tr>
                              ))}
                              {(!MOCK_DATA.removedParts || MOCK_DATA.removedParts.filter(rp => wps.some(wp => wp.id === rp.workPackageId)).length === 0) && (
                                <tr><td colSpan={5} className="px-4 py-3 text-center text-muted-foreground text-xs">No removed parts recorded</td></tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>

                    </div>
                  </details>
                </CardContent>
              </Card>
              );
            })}
          </div>

          {/* Customer Material Responsibility Section (New Dashboard Section) */}
          <div className="mt-8">
            <h2 className="text-lg font-heading font-semibold flex items-center gap-2 mb-4">
              <Package className="w-5 h-5 text-primary" />
              Customer Material Responsibility
            </h2>
            <Card className="card-technical overflow-hidden border-t-4 border-t-warning">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border/50">
                    <tr>
                      <th className="px-4 py-3 font-medium">Aircraft</th>
                      <th className="px-4 py-3 font-medium">Work Package</th>
                      <th className="px-4 py-3 font-medium">Part</th>
                      <th className="px-4 py-3 font-medium">Part Number</th>
                      <th className="px-4 py-3 font-medium text-center">Qty</th>
                      <th className="px-4 py-3 font-medium text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customerMaterials.map((mat, idx) => (
                      <tr key={idx} className={`border-b border-border/50 last:border-0 hover:bg-muted/10 ${mat.status === 'Pending' ? 'bg-warning/5' : ''}`}>
                        <td className="px-4 py-3 font-mono font-medium">{mat.aircraftId}</td>
                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{mat.workPackageId}</td>
                        <td className="px-4 py-3">{mat.part}</td>
                        <td className="px-4 py-3 font-mono text-xs">{mat.partNumber}</td>
                        <td className="px-4 py-3 text-center">{mat.qty}</td>
                        <td className="px-4 py-3 text-center">
                          <Badge variant="outline" className={`text-[10px] ${mat.status === 'Pending' ? 'bg-warning/20 text-warning-foreground border-warning/40' : mat.status === 'Received' ? 'bg-success/10 text-success border-success/30' : ''}`}>
                            {mat.status === 'Pending' ? 'Pending from Customer' : 'Received'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                    {customerMaterials.length === 0 && (
                      <tr><td colSpan={6} className="px-4 py-6 text-center text-muted-foreground">No customer materials required</td></tr>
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
          {visibleWidgets.alerts && (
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
          )}

        </div>
      </div>
    </AppShell>
  );
}
