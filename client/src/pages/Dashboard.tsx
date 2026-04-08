import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MOCK_DATA, WPStatus, Invoice, getAircraftDisplay, formatOperationalTimestamp, getDisplayUserName } from "@/lib/mockData";
import { Plane, AlertTriangle, CheckCircle2, Clock, ArrowRight, Activity, Wrench, FileText, ClipboardList, Zap, ShieldAlert, BarChart, ClipboardCheck, DollarSign, Download, ExternalLink, XCircle, Package, Settings, MessageSquareText, SquarePen } from "lucide-react";
import { Link } from "wouter";
import { CircularProgressbar } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { AppContext } from "@/App";
import React, { useContext, useState } from "react";

export default function Dashboard() {
  const ctx = useContext(AppContext);
  
  const activeWPs = MOCK_DATA.activeWorkPackages.filter(wp => {
    if (ctx?.userRole === 'MRO Admin') {
      if (ctx?.activeCustomer === 'ana') return wp.aircraft.operator === 'Global Airways';
      if (ctx?.activeCustomer === 'peach') return wp.aircraft.operator === 'Nova Airlines';
      if (ctx?.activeCustomer === 'skymark') return wp.aircraft.operator === 'Horizon Air';
      if (ctx?.activeCustomer === 'global_cargo') return wp.aircraft.operator === 'AeroBase Cargo';
      return false;
    }
    return wp.aircraft.operator === 'Global Airways'; // Default for Customer role
  });

  const activeWPIds = activeWPs.map(wp => wp.id);
  
  const [generalNoteDraft, setGeneralNoteDraft] = useState('');
  const [isNoteEditorOpen, setIsNoteEditorOpen] = useState(false);

  const pendingNRs = MOCK_DATA.nonRoutines.filter(nr => 
    nr.approvalStatus === 'Pending Approval' && activeWPIds.includes(nr.workPackageId.replace('GC-', ''))
  );
  const criticalAlerts = MOCK_DATA.alerts.filter(alert => {
    if (!alert.workPackageId) return false;
    if (!activeWPIds.includes(alert.workPackageId.replace('GC-', ''))) return false;
    if (ctx?.userRole === 'Customer') {
      return ctx.sharedAlertIds.includes(alert.id);
    }
    return true;
  });
  const contracts = MOCK_DATA.contracts.filter(c => {
    if (ctx?.userRole === 'MRO Admin') {
      if (ctx?.activeCustomer === 'ana') return c.customer === 'Global Airways';
      if (ctx?.activeCustomer === 'peach') return c.customer === 'Nova Airlines';
      if (ctx?.activeCustomer === 'skymark') return c.customer === 'Horizon Air';
      if (ctx?.activeCustomer === 'global_cargo') return c.customer === 'Global Cargo';
      return false;
    }
    return c.customer === 'Global Airways';
  });
  const activityFeed = MOCK_DATA.activityFeed;
  const pendingReviewInvoices = MOCK_DATA.invoices.filter(i => activeWPs.some(wp => wp.aircraft.id === i.aircraftId) && i.status === 'Pending Approval');
  const overdueInvoices = MOCK_DATA.invoices.filter(i => activeWPs.some(wp => wp.aircraft.id === i.aircraftId) && i.isOverdue);
  const generalOperationalNotes = (ctx?.operationalNotes || [])
    .filter(note => note.scope === 'General')
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 2);

  const baseActionItems = Array.from((MOCK_DATA.actionItems || []).reduce((acc, item) => {
    const key = item.type.includes('Invoice') ? item.id : (item.relatedItemId || item.id);
    if (!acc.has(key)) {
      acc.set(key, item);
    }
    return acc;
  }, new Map()).values());

  const roleFilteredActionItems = baseActionItems.filter((item: any) => {
    if (item.type.includes('NR Approval') && item.relatedItemId) {
      const nr = MOCK_DATA.nonRoutines.find(n => n.id === item.relatedItemId);
      if (nr) {
        if (ctx?.userRole === 'MRO Admin' && nr.mroApprovalStatus === 'Approved') return false;
        if (ctx?.userRole === 'Customer' && nr.customerApprovalStatus === 'Approved') return false;
      }
    }

    if (item.type.includes('Invoice') && item.relatedItemId) {
      const inv = MOCK_DATA.invoices.find(i => i.id === item.relatedItemId);
      if (item.type === 'Invoice Pending Approval' && inv?.status !== 'Pending Approval') return false;
      if (item.type === 'Overdue Invoice Payment' && !inv?.isOverdue) return false;
    }

    if (ctx?.userRole === 'MRO Admin') {
      const validAircraftIds = activeWPs.map(wp => wp.aircraft.id);
      return validAircraftIds.includes(item.aircraftId);
    }

    const customerAircraftIds = MOCK_DATA.activeWorkPackages
      .filter(wp => wp.aircraft.operator === 'Global Airways')
      .map(wp => wp.aircraft.id);
    return customerAircraftIds.includes(item.aircraftId);
  });

  const dynamicInvoiceItems = [
    ...MOCK_DATA.invoices
      .filter(inv => inv.status === 'Pending Approval')
      .map(inv => ({
        id: `act-inv-pend-${inv.id}`,
        type: 'Invoice Pending Approval',
        workPackageId: 'Multiple',
        aircraftId: inv.aircraftId,
        priority: 'High',
        dueDate: inv.dueDate,
        status: 'Pending',
        relatedItemId: inv.id
      })),
    ...MOCK_DATA.invoices
      .filter(inv => inv.isOverdue)
      .map(inv => ({
        id: `act-inv-over-${inv.id}`,
        type: 'Overdue Invoice Payment',
        workPackageId: 'Multiple',
        aircraftId: inv.aircraftId,
        priority: 'Critical',
        dueDate: inv.dueDate,
        status: 'Pending',
        relatedItemId: inv.id
      }))
  ].filter(item => {
    if (ctx?.userRole === 'MRO Admin') {
      const validAircraftIds = activeWPs.map(wp => wp.aircraft.id);
      return validAircraftIds.includes(item.aircraftId) || item.relatedItemId === 'INV-1099';
    }

    const customerAircraftIds = MOCK_DATA.activeWorkPackages
      .filter(wp => wp.aircraft.operator === 'Global Airways')
      .map(wp => wp.aircraft.id);
    return customerAircraftIds.includes(item.aircraftId) || item.relatedItemId === 'INV-1099';
  });

  const pendingActionItems = [
    ...roleFilteredActionItems.filter((item: any) => !item.type.includes('Invoice') && item.status === 'Pending'),
    ...dynamicInvoiceItems
  ];
  
  // Calculate dynamic snapshot based on filtered data
  const snapshot = {
    wpsInMaintenance: activeWPs.length,
    wpsDelayed: activeWPs.filter(wp => wp.status === 'DELAYED').length,
    openNRs: MOCK_DATA.nonRoutines.filter(nr => activeWPIds.includes(nr.workPackageId.replace('GC-', '')) && nr.executionStatus !== 'Closed').length,
    pendingApprovals: pendingActionItems.length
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

  const sortedAircraftEntries = Object.entries(uniqueAircraftWPs).sort(([idA, wpsA], [idB, wpsB]) => {
    const statusA = getAircraftStatus(wpsA).status;
    const statusB = getAircraftStatus(wpsB).status;
    if (statusA === 'DELAYED' && statusB !== 'DELAYED') return -1;
    if (statusB === 'DELAYED' && statusA !== 'DELAYED') return 1;
    return idA.localeCompare(idB);
  });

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
      
      {/* Measurable KPIs Snapshot */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        <Link href="/work-packages">
          <Card className="card-technical border-l-4 border-l-primary cursor-pointer hover:bg-muted/5 transition-colors h-full">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-1">WPs in Maintenance</p>
                <div className="text-xl font-heading font-bold">{snapshot.wpsInMaintenance}</div>
              </div>
              <Plane className="h-6 w-6 text-primary opacity-80" />
            </CardContent>
          </Card>
        </Link>
        <Link href="/work-packages?status=DELAYED">
          <Card className="card-technical border-l-4 border-l-destructive cursor-pointer hover:bg-muted/5 transition-colors h-full">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-1">WPs Delayed</p>
                <div className="text-xl font-heading font-bold">{snapshot.wpsDelayed}</div>
              </div>
              <AlertTriangle className="h-6 w-6 text-destructive opacity-80" />
            </CardContent>
          </Card>
        </Link>
        <Link href={`/non-routines?status=Open&lobby=true`}>
          <Card className="card-technical border-l-4 border-l-warning cursor-pointer hover:bg-muted/5 transition-colors h-full">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-1">Open Non-Routines</p>
                <div className="text-xl font-heading font-bold">{snapshot.openNRs}</div>
              </div>
              <ClipboardList className="h-6 w-6 text-warning opacity-80" />
            </CardContent>
          </Card>
        </Link>
        <Link href="/action-items">
          <Card className="card-technical border-l-4 border-l-success cursor-pointer hover:bg-muted/5 transition-colors h-full">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-1">Pending Actions</p>
                <div className="text-xl font-heading font-bold">{pendingActionItems.length}</div>
              </div>
              <ClipboardCheck className="h-6 w-6 text-success opacity-80" />
            </CardContent>
          </Card>
        </Link>
        <Link href="/customer-materials/received">
          <Card className="card-technical border-l-4 border-l-blue-500 cursor-pointer hover:bg-muted/5 transition-colors h-full">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-1">Material Received</p>
                <div className="text-xl font-heading font-bold">{customerMaterials.filter(m => m.status === 'Received').length}</div>
              </div>
              <Package className="h-6 w-6 text-blue-500 opacity-80" />
            </CardContent>
          </Card>
        </Link>
        <Link href="/customer-materials/awaiting">
          <Card className="card-technical border-l-4 border-l-purple-500 cursor-pointer hover:bg-muted/5 transition-colors h-full">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-1">Material Awaiting</p>
                <div className="text-xl font-heading font-bold">{customerMaterials.filter(m => m.status === 'Awaiting').length}</div>
              </div>
              <Clock className="h-6 w-6 text-purple-500 opacity-80" />
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Feed: Aircraft in Maintenance & Customer Materials */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <h2 className="text-lg font-heading font-semibold flex items-center gap-2">
              <Plane className="w-5 h-5 text-primary" />
              Aircrafts in Maintenance
            </h2>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="font-mono">
                {Object.keys(uniqueAircraftWPs).length} Aircrafts
              </Badge>
            </div>
          </div>
          
          <div className="space-y-4">
            {sortedAircraftEntries.map(([aircraftId, wps]) => {
              const aircraft = wps[0].aircraft;
              const statusInfo = getAircraftStatus(wps);
              const aircraftDisplay = getAircraftDisplay(aircraftId);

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
                           <div className="flex items-center gap-2 flex-wrap">
                             <span className="font-heading font-bold text-xl">{aircraftDisplay.tailNumber}</span>
                             <span className="text-sm font-medium text-muted-foreground">MSN {aircraftDisplay.msn}</span>
                             <span className="text-sm font-medium text-muted-foreground">({aircraft.operator} - {aircraft.type})</span>
                             <Badge className={`ml-2 shadow-none font-bold border ${statusInfo.status === 'DELAYED' ? 'bg-destructive text-white border-destructive animate-pulse' : 'bg-success/10 text-success border-success/20'}`}>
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
                               <div className="text-lg font-bold text-success uppercase tracking-wide">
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
                                    <Badge variant="outline" className={`${getStatusColor(getStatusLabel(wp.status))} ${wp.status === 'DELAYED' ? 'animate-pulse' : ''}`}>{getStatusLabel(wp.status)}</Badge>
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
                                        <Link href={`/non-routines/${act.relatedItemId}`}>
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
                {((pendingReviewInvoices.length + overdueInvoices.length) > 0) && (
                  <Badge variant="destructive" className="font-mono text-xs">Action Required</Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col gap-1 border-b border-border/50 pb-3">
                <span className="text-2xl font-mono font-bold text-destructive">¥{(overdueInvoices.reduce((sum, inv) => sum + inv.amount, 0) / 1000000).toFixed(0)}M</span>
                <span className="text-sm text-muted-foreground">Overdue</span>
              </div>
              <div className="flex flex-col gap-1 border-b border-border/50 pb-3">
                <span className="text-xl font-mono font-bold text-white">
                  ¥{(pendingReviewInvoices.reduce((sum, inv) => sum + inv.amount, 0) / 1000000).toFixed(0)}M
                </span>
                <span className="text-sm font-medium text-muted-foreground">Pending Review</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {pendingReviewInvoices.length} Open
                </span>
                <span className="text-success font-medium flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> 8 Paid</span>
              </div>
              
              <Dialog>
                <DialogTrigger asChild>
                  <Link href="/invoices">
                    <Button className="w-full mt-2 group-hover:bg-primary group-hover:text-white transition-colors hover:shadow-[0_0_15px_rgba(200,16,46,0.3)] border border-primary text-primary bg-transparent hover:bg-primary hover:text-white rounded-md h-9">
                      View All Invoices <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[600px] border-border/50 bg-background/95 backdrop-blur-xl hidden">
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
                                <Badge variant="outline" className={`text-[10px] uppercase border-transparent ${inv.isOverdue ? 'bg-destructive text-destructive-foreground' : 'bg-warning text-warning-foreground'}`}>
                                  {inv.status}
                                </Badge>
                                {inv.isOverdue && (
                                  <Badge variant="outline" className="text-[10px] uppercase bg-destructive text-destructive-foreground">Overdue</Badge>
                                )}
                              </div>
                              <div className="text-sm font-medium">{getAircraftDisplay(inv.aircraftId).fullLabel} • {inv.title}</div>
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
                   <div className="flex items-start justify-between gap-3 mb-1">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="outline" className={`text-[10px] uppercase h-5 px-1.5 ${
                          alert.severity === 'Critical' ? 'border-destructive/30 text-destructive' : 
                          alert.severity === 'Warning' ? 'border-warning/30 text-warning-foreground' : ''
                        }`}>{alert.type}</Badge>
                        <span className="text-[10px] font-mono opacity-70">{getAircraftDisplay(alert.aircraftId).fullLabel}</span>
                      </div>
                      <div className="mt-1 text-[10px] font-mono opacity-70">Created: {alert.createdDate}</div>
                    </div>
                    {ctx?.userRole === 'MRO Admin' && !ctx.sharedAlertIds.includes(alert.id) && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 min-w-[142px] shrink-0 px-3 text-[11px] whitespace-nowrap"
                        onClick={() => ctx.shareAlertWithCustomer(alert.id)}
                        data-testid={`button-share-alert-${alert.id}`}
                      >
                        Share with Customer
                      </Button>
                    )}
                  </div>
                  <p className="text-sm leading-snug font-medium">{alert.message}</p>
                 </div>
               ))}
            </CardContent>
          </Card>


        </div>
      </div>

      <Card className="card-technical mt-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-heading flex items-center gap-2">
            <MessageSquareText className="w-4 h-4" /> Operational Notes
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {ctx?.userRole === 'MRO Admin' && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Input
                  value={generalNoteDraft}
                  onChange={(e) => setGeneralNoteDraft(e.target.value)}
                  placeholder="Add a general operational note"
                  className="h-10"
                  data-testid="input-operational-note-general"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="shrink-0"
                  onClick={() => setIsNoteEditorOpen((open) => !open)}
                  data-testid="button-toggle-operational-note-editor"
                >
                  <SquarePen className="w-4 h-4" />
                </Button>
              </div>
              {isNoteEditorOpen && (
                <div className="space-y-3">
                  <Textarea
                    value={generalNoteDraft}
                    onChange={(e) => setGeneralNoteDraft(e.target.value)}
                    placeholder="Add a general operational note"
                    className="min-h-[120px]"
                    data-testid="textarea-operational-note-general"
                  />
                  <div className="flex justify-end">
                    <Button
                      size="sm"
                      disabled={!generalNoteDraft.trim()}
                      onClick={() => {
                        if (!ctx || !generalNoteDraft.trim()) return;
                        ctx.addOperationalNote({
                          scope: 'General',
                          note: generalNoteDraft.trim(),
                          author: getDisplayUserName(
                            ctx.username,
                            ctx.userRole === 'Customer' ? 'Customer' : 'MRO Admin'
                          ),
                        });
                        setGeneralNoteDraft('');
                        setIsNoteEditorOpen(false);
                      }}
                      data-testid="button-add-operational-note-general"
                    >
                      Add Note
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="rounded-md border border-border/50 bg-background overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border/50">
                <tr>
                  <th className="px-4 py-3 font-medium">Author</th>
                  <th className="px-4 py-3 font-medium">Note</th>
                  <th className="px-4 py-3 font-medium">Updated</th>
                </tr>
              </thead>
              <tbody>
                {generalOperationalNotes.length > 0 ? generalOperationalNotes.map(note => (
                  <tr key={note.id} className="border-b border-border/50 last:border-0 align-top" data-testid={`row-operational-note-${note.id}`}>
                    <td className="px-4 py-3 font-medium text-foreground whitespace-nowrap">{getDisplayUserName(note.author)}</td>
                    <td className="px-4 py-3 leading-relaxed">{note.note}</td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground whitespace-nowrap">{formatOperationalTimestamp(note.timestamp)}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={3} className="px-4 py-4 text-center text-muted-foreground">No operational notes available.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </AppShell>
  );
}
