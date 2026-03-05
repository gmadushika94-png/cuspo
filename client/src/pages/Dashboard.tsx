import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { MOCK_DATA, Status } from "@/lib/mockData";
import { Plane, AlertTriangle, CheckCircle2, Clock, ArrowRight, Activity, Wrench, FileText, ClipboardList, Zap, ShieldAlert, BarChart, ClipboardCheck } from "lucide-react";
import { Link } from "wouter";
import { CircularProgressbar } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';

export default function Dashboard() {
  const activeWPs = MOCK_DATA.activeWorkPackages;
  const criticalAlerts = MOCK_DATA.alerts;
  const pendingNRs = MOCK_DATA.nonRoutines.filter(nr => nr.status === 'Pending Approval');
  const contracts = MOCK_DATA.contracts;
  const activityFeed = MOCK_DATA.activityFeed;
  const snapshot = MOCK_DATA.healthSnapshot;

  const getStatusColor = (status: Status) => {
    switch (status) {
      case 'On Track': return 'bg-success/10 text-success hover:bg-success/20 border-success/20';
      case 'At Risk': return 'bg-warning/10 text-warning hover:bg-warning/20 border-warning/20';
      case 'Delayed': return 'bg-destructive/10 text-destructive hover:bg-destructive/20 border-destructive/20';
      case 'In Progress': return 'bg-primary/10 text-primary hover:bg-primary/20 border-primary/20';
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
        <div className="z-10">
          <h3 className="font-heading font-bold text-lg text-white">JAL Fleet: B787×28, 777×13, A350×12</h3>
          <p className="text-sm text-white/70">5 aircraft currently in MRO</p>
        </div>
        <div className="z-10 flex items-center gap-4 bg-black/40 border border-white/10 p-3 rounded-md">
          <FileText className="h-5 w-5 text-white/50" />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-white/50 mb-0.5">Contract Cap Status</p>
            <p className="text-sm font-mono font-bold text-white">JAL-Framework-2026 | ¥450M Cap | 68% Used</p>
          </div>
        </div>
      </div>

      {/* Aircraft Health Snapshot */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="card-technical border-l-4 border-l-success">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-1">Schedule Status</p>
              <div className="text-xl font-heading font-bold">{snapshot.scheduleStatus}</div>
            </div>
            <CheckCircle2 className="h-8 w-8 text-success opacity-80" />
          </CardContent>
        </Card>
        <Card className="card-technical border-l-4 border-l-warning">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-1">NR Volume</p>
              <div className="text-xl font-heading font-bold">{snapshot.nrVolume}</div>
            </div>
            <ClipboardList className="h-8 w-8 text-warning opacity-80" />
          </CardContent>
        </Card>
        <Card className="card-technical border-l-4 border-l-success">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-1">Cap Usage Risk</p>
              <div className="text-xl font-heading font-bold">{snapshot.capUsageRisk}</div>
            </div>
            <ShieldAlert className="h-8 w-8 text-success opacity-80" />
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
                       <div className="w-16 h-16 shrink-0">
                          <CircularProgressbar 
                            value={wp.progress} 
                            text={`${wp.progress}%`}
                            styles={{
                              path: { stroke: wp.status === 'Delayed' ? 'hsl(var(--destructive))' : 'hsl(var(--primary))' },
                              text: { fill: 'hsl(var(--foreground))', fontSize: '24px', fontWeight: 'bold' }
                            }}
                          />
                       </div>
                       
                       <div className="space-y-1.5">
                         <div className="flex items-center gap-2">
                           <span className="font-heading font-bold text-xl">{wp.aircraft.registration}</span>
                           <span className="text-muted-foreground font-mono">{wp.aircraft.type}</span>
                           <Badge className={`ml-2 shadow-none font-medium ${getStatusColor(wp.status)}`}>{wp.status}</Badge>
                         </div>
                         <div className="text-sm font-medium">{wp.id} <span className="text-muted-foreground mx-1">•</span> {wp.title}</div>
                         <div className="text-sm text-muted-foreground">
                           <span className="font-semibold text-foreground">Current Phase:</span> {wp.currentPhase}
                         </div>
                       </div>
                    </div>

                    <div className="flex flex-col items-end justify-between">
                       <div className="text-right">
                         <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Est. Redelivery</div>
                         <div className="font-mono font-medium text-base">{wp.plannedRedelivery}</div>
                       </div>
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
                       <th className="px-4 py-3 font-medium">NR ID</th>
                       <th className="px-4 py-3 font-medium">Aircraft</th>
                       <th className="px-4 py-3 font-medium">Description</th>
                       <th className="px-4 py-3 font-medium">Contract Line</th>
                       <th className="px-4 py-3 font-medium">Est. Cost</th>
                       <th className="px-4 py-3 font-medium">Action</th>
                     </tr>
                   </thead>
                   <tbody>
                     {pendingNRs.map(nr => (
                       <tr key={nr.id} className="border-b border-border/50 hover:bg-muted/10">
                         <td className="px-4 py-3 font-mono font-medium text-primary">{nr.id}</td>
                         <td className="px-4 py-3">{MOCK_DATA.activeWorkPackages.find(w=>w.id===nr.workPackageId)?.aircraft.registration}</td>
                         <td className="px-4 py-3 max-w-[200px] truncate" title={nr.description}>{nr.description}</td>
                         <td className="px-4 py-3 text-muted-foreground">{nr.contractLineId}</td>
                         <td className="px-4 py-3 font-mono">¥{nr.estimatedCost.toLocaleString()}</td>
                         <td className="px-4 py-3">
                           <Link href="/non-routines">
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
          
          {/* Contract Cap Monitoring */}
          <div className="pt-4">
             <h2 className="text-lg font-heading font-semibold flex items-center gap-2 mb-4">
               <BarChart className="w-5 h-5 text-primary" />
               Contract Cap Monitoring
             </h2>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {contracts[0].contractLines.map(line => {
                  const resPct = Math.round((line.resourceCap.used / line.resourceCap.total) * 100);
                  const matPct = Math.round((line.materialCap.used / line.materialCap.total) * 100);
                  return (
                    <Card key={line.id} className="card-technical p-4">
                      <div className="font-semibold mb-3">{line.name} <span className="text-xs font-normal text-muted-foreground ml-2">({line.id})</span></div>
                      
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-muted-foreground">Labor Cap <span className="opacity-70">({line.grouping})</span></span>
                            <span className="font-mono">{line.resourceCap.used.toLocaleString()} / {line.resourceCap.total.toLocaleString()} {line.resourceCap.unit}</span>
                          </div>
                          <Progress value={resPct} className="h-2 bg-muted" indicatorClassName={getCapColor(resPct)} />
                        </div>
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-muted-foreground">Material Cap <span className="opacity-70">({line.grouping})</span></span>
                            <span className="font-mono">¥{line.materialCap.used.toLocaleString()} / ¥{line.materialCap.total.toLocaleString()}</span>
                          </div>
                          <Progress value={matPct} className="h-2 bg-muted" indicatorClassName={getCapColor(matPct)} />
                        </div>
                      </div>
                    </Card>
                  )
               })}
             </div>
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
                     <span className="text-xs font-mono opacity-70">{MOCK_DATA.activeWorkPackages.find(w=>w.id===alert.workPackageId)?.aircraft.registration}</span>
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
