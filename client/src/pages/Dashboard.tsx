import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { MOCK_DATA, Status } from "@/lib/mockData";
import { Plane, AlertTriangle, CheckCircle2, Clock, ArrowRight, Activity, Wrench, FileText } from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  const activeWPs = MOCK_DATA.activeWorkPackages;
  const criticalAlerts = MOCK_DATA.alerts.filter(a => a.severity === 'Critical');
  const pendingActions = MOCK_DATA.actionItems.filter(a => a.status === 'Pending');

  const getStatusColor = (status: Status) => {
    switch (status) {
      case 'On Track': return 'bg-success/10 text-success hover:bg-success/20 border-success/20';
      case 'Delayed': return 'bg-destructive/10 text-destructive hover:bg-destructive/20 border-destructive/20';
      case 'Critical': return 'bg-destructive text-destructive-foreground hover:bg-destructive/90';
      case 'In Progress': return 'bg-primary/10 text-primary hover:bg-primary/20 border-primary/20';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <AppShell title="Dashboard">
      
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="card-technical shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Work Packages</CardTitle>
            <Plane className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-heading">{activeWPs.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              <span className="text-success font-medium">2 On Track</span>, <span className="text-destructive font-medium">1 Delayed</span>
            </p>
          </CardContent>
        </Card>

        <Card className="card-technical shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending Actions</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-heading">{pendingActions.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Requires your approval
            </p>
          </CardContent>
        </Card>

        <Card className="card-technical shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Contract Utilization</CardTitle>
            <FileText className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-heading">85%</div>
            <Progress value={85} className="h-2 mt-2 bg-muted [&>div]:bg-warning" />
          </CardContent>
        </Card>

        <Card className="card-technical shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Critical Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-heading">{criticalAlerts.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Needs immediate attention
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Feed: Active Work Packages */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-lg font-heading font-semibold flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            Active Fleet Maintenance
          </h2>
          
          <div className="space-y-4">
            {activeWPs.map((wp) => (
              <Card key={wp.id} className="card-technical hover:border-primary/40 transition-all duration-300 group">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row justify-between gap-4 mb-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="font-mono text-xs border-primary/20 text-primary bg-primary/5">
                          {wp.aircraft.type}
                        </Badge>
                        <span className="font-heading font-semibold text-lg">{wp.aircraft.registration}</span>
                      </div>
                      <h3 className="text-muted-foreground text-sm font-medium">{wp.title}</h3>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge className={`font-medium ${getStatusColor(wp.status)} border shadow-none`}>
                        {wp.status}
                      </Badge>
                      <span className="text-xs text-muted-foreground font-mono">
                        {wp.startDate} — {wp.endDate}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-4 border-t border-dashed border-border/60">
                    <div className="space-y-1">
                      <span className="text-xs text-muted-foreground uppercase tracking-wider">Location</span>
                      <div className="font-medium text-sm flex items-center gap-2">
                        <Wrench className="w-3.5 h-3.5 text-muted-foreground" />
                        {wp.location}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs text-muted-foreground uppercase tracking-wider">Tasks Open</span>
                      <div className="font-medium text-sm font-mono">{wp.tasks.open} / {wp.tasks.total}</div>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs text-muted-foreground uppercase tracking-wider">Non-Routines</span>
                      <div className="font-medium text-sm font-mono text-warning-foreground bg-warning/20 w-fit px-1.5 rounded">
                        {wp.tasks.nr} Open
                      </div>
                    </div>
                  </div>

                  <div className="mt-2 space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span>Overall Progress</span>
                      <span>{wp.progress}%</span>
                    </div>
                    <Progress value={wp.progress} className="h-2" />
                  </div>

                  <div className="mt-4 flex justify-end">
                    <Link href={`/work-packages/${wp.id}`}>
                      <Button variant="ghost" size="sm" className="group-hover:translate-x-1 transition-transform">
                        View Details <ArrowRight className="ml-2 w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Right Column: Action Items & Alerts */}
        <div className="space-y-6">
          
          {/* Action Items */}
          <Card className="card-technical border-l-4 border-l-warning bg-card/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-heading flex items-center justify-between">
                Required Actions
                <Badge variant="secondary" className="bg-background">{pendingActions.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {pendingActions.map(action => (
                <div key={action.id} className="bg-background p-3 rounded-md border border-border shadow-sm flex flex-col gap-2">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-bold text-warning uppercase">{action.type}</span>
                    <span className="text-[10px] text-muted-foreground font-mono">Due {action.dueDate}</span>
                  </div>
                  <p className="text-sm font-medium leading-tight">{action.title}</p>
                  <div className="flex justify-between items-center mt-1">
                     <span className="text-xs text-muted-foreground">{action.workPackageId}</span>
                     <Link href="/action-items">
                       <Button size="sm" variant="outline" className="h-7 text-xs">Review</Button>
                     </Link>
                  </div>
                </div>
              ))}
              <Link href="/action-items">
                <Button variant="link" className="w-full text-muted-foreground text-xs p-0 h-auto mt-2">View all actions</Button>
              </Link>
            </CardContent>
          </Card>

          {/* Recent Alerts */}
          <Card className="card-technical">
             <CardHeader className="pb-3">
              <CardTitle className="text-base font-heading">Recent Alerts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
               {MOCK_DATA.alerts.slice(0, 3).map(alert => (
                 <div key={alert.id} className="flex gap-3 items-start">
                   <div className={`mt-0.5 min-w-2 h-2 rounded-full ${
                     alert.severity === 'Critical' ? 'bg-destructive' : 
                     alert.severity === 'Warning' ? 'bg-warning' : 'bg-primary'
                   }`} />
                   <div className="space-y-1">
                     <p className="text-sm leading-snug">{alert.message}</p>
                     <p className="text-xs text-muted-foreground">{alert.timestamp}</p>
                   </div>
                 </div>
               ))}
            </CardContent>
          </Card>

        </div>
      </div>
    </AppShell>
  );
}
