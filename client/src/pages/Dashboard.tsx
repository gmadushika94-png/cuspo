import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { MOCK_DATA, WPStatus } from "@/lib/mockData";
import { Plane, AlertTriangle, CheckCircle2, Clock, ArrowRight, Activity, Wrench, FileText, ClipboardList, Zap, ShieldAlert, BarChart, ClipboardCheck } from "lucide-react";
import { Link } from "wouter";
import { CircularProgressbar } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { useCustomer } from "@/contexts/CustomerContext";

export default function Dashboard() {
  const { activeCustomer } = useCustomer();
  
  const activeWPs = MOCK_DATA.activeWorkPackages.filter(wp => wp.aircraft.operator === activeCustomer);
  const criticalAlerts = MOCK_DATA.alerts.filter(alert => alert.customer === activeCustomer);
  const pendingNRs = MOCK_DATA.nonRoutines.filter(nr => nr.approvalStatus === 'Pending' && nr.customer === activeCustomer);
  const contracts = MOCK_DATA.contracts.filter(c => c.customer === activeCustomer);
  const activityFeed = MOCK_DATA.activityFeed.filter(act => act.customer === activeCustomer);
  
  const profile = MOCK_DATA.customerProfiles[activeCustomer] || MOCK_DATA.customerProfiles['ANA'];

  const snapshot = {
    wpsInMaintenance: activeWPs.length,
    wpsDelayed: criticalAlerts.filter(a => a.type === 'Parts Delay' || a.type === 'Schedule Delay').length,
    openNRs: MOCK_DATA.nonRoutines.filter(nr => nr.executionStatus === 'Open' && nr.customer === activeCustomer).length,
    pendingApprovals: pendingNRs.length
  };

  const getStatusColor = (status: WPStatus) => {
    switch (status) {
      case 'Committed': return 'bg-muted text-muted-foreground border-border';
      case 'In Work': return 'bg-primary/10 text-primary hover:bg-primary/20 border-primary/20';
      case 'Completed': return 'bg-success/10 text-success hover:bg-success/20 border-success/20';
      case 'Closed': return 'bg-secondary text-secondary-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getCapColor = (pct: number) => {
    if (pct >= 90) return 'bg-destructive';
    if (pct >= 70) return 'bg-warning';
    return 'bg-primary';
  };

  return (
    <AppShell title="Fleet Maintenance Dashboard">
      
      {/* Customer Context Banner */}
      <div className="bg-[#1a2a44] border border-[#1e3459] rounded-lg p-4 mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 h-full w-32 bg-gradient-to-l from-primary/20 to-transparent pointer-events-none"></div>
        <div className="z-10 w-full flex flex-col md:flex-row md:items-center justify-between">
          <div>
             <h3 className="font-heading font-bold text-lg text-white">{activeCustomer} Fleet: {profile.fleetCount} Aircraft</h3>
             <p className="text-sm text-white/70">
                Active Work Packages: {profile.activeWorkPackages} | Contract Value: ¥{(profile.contractValue / 1000000).toLocaleString()}M
             </p>
          </div>
          <div className="mt-2 md:mt-0">
             <span className="text-sm text-white/90 bg-black/30 px-3 py-1.5 rounded-full backdrop-blur-sm border border-white/10">
                {profile.bannerText}
             </span>
          </div>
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
              <Card key={wp.id} className="card-technical hover:border-primary/40 transition-all duration-300 group">
                <CardContent className="p-5">
                  <div className="flex flex-col md:flex-row justify-between gap-4">
                    <div className="flex gap-5">
                       {/* Circular Progress */}
                       <div className="w-16 h-16 shrink-0" role="img" aria-label={`Work package progress ${wp.progress}%`}>
                          <CircularProgressbar 
                            value={wp.progress} 
                            text={`${wp.progress}%`}
                            styles={{
                              path: { stroke: 'hsl(var(--primary))' },
                              text: { fill: 'hsl(var(--foreground))', fontSize: '24px', fontWeight: 'bold' }
                            }}
                          />
                       </div>
                       
                       <div className="space-y-1.5">
                         <div className="flex items-center gap-2">
                           <span className="font-heading font-bold text-xl">{wp.aircraft.id}</span>
                           <Badge className={`ml-2 shadow-none font-medium border ${getStatusColor(wp.status)}`}>{wp.status}</Badge>
                         </div>
                         <div className="text-sm font-medium">{wp.id} <span className="text-muted-foreground mx-1">•</span> {wp.location}</div>
                         <div className="text-sm text-muted-foreground">
                           <span className="font-medium text-foreground">Start:</span> {wp.startDate} <span className="mx-2">|</span> <span className="font-medium text-foreground">Est. End:</span> {wp.plannedEndDate}
                         </div>
                       </div>
                    </div>

                    <div className="flex flex-col items-end justify-end">
                       <Link href={`/work-packages/${wp.id}`}>
                         <Button variant="outline" size="sm" className="mt-3 group-hover:bg-primary group-hover:text-white transition-colors hover:shadow-[0_0_15px_rgba(200,16,46,0.3)]">
                           View Work Package <ArrowRight className="ml-2 w-4 h-4" />
                         </Button>
                       </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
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
                       <th scope="col" className="px-4 py-3 font-medium" tabIndex={0} aria-sort="none">NR ID</th>
                       <th scope="col" className="px-4 py-3 font-medium" tabIndex={0} aria-sort="none">Aircraft</th>
                       <th scope="col" className="px-4 py-3 font-medium" tabIndex={0} aria-sort="none">Description</th>
                       <th scope="col" className="px-4 py-3 font-medium" tabIndex={0} aria-sort="none">Contract Line</th>
                       <th scope="col" className="px-4 py-3 font-medium" tabIndex={0} aria-sort="none">Est. Cost</th>
                       <th scope="col" className="px-4 py-3 font-medium">Action</th>
                     </tr>
                   </thead>
                   <tbody>
                     {pendingNRs.map(nr => (
                       <tr key={nr.id} className="border-b border-border/50 hover:bg-muted/10">
                         <td className="px-4 py-3 font-mono font-medium text-primary">{nr.id}</td>
                         <td className="px-4 py-3 font-mono text-xs">{nr.aircraftId}</td>
                         <td className="px-4 py-3 max-w-[200px] truncate" title={nr.description}>{nr.description}</td>
                         <td className="px-4 py-3 text-muted-foreground text-xs">{nr.contractLineId}</td>
                         <td className="px-4 py-3 font-mono">${nr.estimatedCost.toLocaleString()}</td>
                         <td className="px-4 py-3">
                           <Link href={`/non-routines/${nr.id}`}>
                             <Button size="sm" variant="ghost" className="h-8 hover:text-primary transition-colors">Review</Button>
                           </Link>
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
             </Card>
          </div>
          
          {/* Contract Cap Monitoring - IFS Structure */}
          <div className="pt-4">
             <h2 className="text-lg font-heading font-semibold flex items-center gap-2 mb-4">
               <BarChart className="w-5 h-5 text-primary" />
               Contract Cap Monitoring
             </h2>
             
             {contracts.length === 0 ? (
                <Card className="card-technical p-8 text-center text-muted-foreground">
                  No active contracts for this customer.
                </Card>
             ) : (
               <div className="space-y-4">
                 {contracts.map(contract => (
                   <div key={contract.id} className="space-y-4">
                     <div className="flex justify-between items-center bg-muted/20 p-2 rounded">
                        <span className="font-semibold text-sm">{contract.name}</span>
                        <div className="text-xs text-right">
                          <span className="text-muted-foreground mr-2">Value: ¥{(contract.value / 1000000).toLocaleString()}M</span>
                          <span className="font-medium">Utilized: {contract.utilization}%</span>
                        </div>
                     </div>
                     {contract.contractLines.map(line => (
                       <Card key={line.id} className="card-technical p-4 border-l-2 border-l-primary/50">
                          <div className="flex flex-col mb-4 pb-3 border-b border-border/50">
                            <span className="text-xs text-muted-foreground">Contract Line</span>
                            <span className="font-semibold">{line.name} <span className="font-mono text-xs ml-2 opacity-60">{line.id}</span></span>
                          </div>

                          <div className="space-y-6">
                            {line.rules.map(rule => {
                              const pct = Math.round((rule.consumed / rule.total) * 100);
                              const isPrice = rule.capType === 'Free Price Cap';
                              const prefix = isPrice ? '¥' : '';
                              
                              return (
                                <div key={rule.id}>
                                  <div className="flex justify-between items-end mb-2">
                                    <div>
                                      <div className="flex items-center gap-2 mb-1">
                                        <Badge variant="outline" className="text-[10px] uppercase">{rule.capType === 'Free Quantity Cap' ? 'Free Quantity Cap (Resources – Person / Tools)' : 'Free Price Cap (Materials)'}</Badge>
                                        <span className="text-xs text-muted-foreground">Grouped by: {rule.groupingLevel}</span>
                                      </div>
                                      <p className="text-sm font-medium">{rule.name}</p>
                                    </div>
                                    <div className="text-right">
                                      <span className="font-mono">{prefix}{rule.consumed.toLocaleString()} / {prefix}{rule.total.toLocaleString()} {!isPrice && rule.unit}</span>
                                    </div>
                                  </div>
                                  <Progress value={pct} className="h-2 bg-muted" indicatorClassName={getCapColor(pct)} />
                                </div>
                              )
                            })}
                          </div>
                       </Card>
                     ))}
                   </div>
                 ))}
               </div>
             )}
          </div>

        </div>

        {/* Right Column: Alerts & What Changed */}
        <div className="space-y-6">
          
          {/* What Changed Today */}
          <Card className="card-technical bg-primary/5 border-primary/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-heading flex items-center gap-2 text-primary">
                <Zap className="w-4 h-4" /> What Changed Today
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {activityFeed.map(act => (
                <div key={act.id} className="flex flex-col gap-1 border-b border-primary/10 pb-3 last:border-0 last:pb-0">
                  <div className="flex justify-between items-start">
                    <span className="text-sm font-medium">{act.message}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{act.timestamp}</span>
                </div>
              ))}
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
