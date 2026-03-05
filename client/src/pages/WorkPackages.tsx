import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MOCK_DATA, WorkPackage, Phase } from "@/lib/mockData";
import { Link, useRoute } from "wouter";
import { ArrowLeft, Calendar, MapPin, CheckCircle2, AlertCircle, Package as PackageIcon, FileText, Activity } from "lucide-react";
import { CircularProgressbar } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';

export default function WorkPackages() {
  const [match, params] = useRoute("/work-packages/:id");
  const id = match ? params.id : null;

  if (id) {
    const wp = MOCK_DATA.activeWorkPackages.find(w => w.id === id);
    if (!wp) return <div className="p-8">Work Package not found</div>;
    return <WorkPackageDetail wp={wp} />;
  }

  return (
    <AppShell title="Work Packages">
      <div className="grid gap-4">
        {MOCK_DATA.activeWorkPackages.map((wp) => (
          <WorkPackageRow key={wp.id} wp={wp} />
        ))}
      </div>
    </AppShell>
  );
}

function WorkPackageRow({ wp }: { wp: WorkPackage }) {
  return (
    <Link href={`/work-packages/${wp.id}`}>
      <Card className="hover:border-primary/50 transition-colors cursor-pointer group">
        <CardContent className="p-6 flex items-center gap-6">
          <div className="h-12 w-12 rounded bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
            <PackageIcon className="h-6 w-6" />
          </div>
          
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <h3 className="font-heading font-semibold text-lg">{wp.title}</h3>
              <Badge variant="outline">{wp.aircraft.type} • {wp.aircraft.registration}</Badge>
            </div>
            <div className="flex gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {wp.startDate} to {wp.plannedRedelivery}</span>
              <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {wp.location}</span>
            </div>
          </div>

          <div className="w-48 hidden md:block space-y-2">
            <div className="flex justify-between text-xs">
              <span>Overall Progress</span>
              <span className="font-mono">{wp.progress}%</span>
            </div>
            <Progress value={wp.progress} className="h-2" />
          </div>

          <Badge variant={wp.status === 'On Track' ? 'default' : wp.status === 'Delayed' ? 'destructive' : 'secondary'}>
            {wp.status}
          </Badge>
        </CardContent>
      </Card>
    </Link>
  );
}

function WorkPackageDetail({ wp }: { wp: WorkPackage }) {
  const wpNRs = MOCK_DATA.nonRoutines.filter(nr => nr.workPackageId === wp.id);
  const pendingNRs = wpNRs.filter(nr => nr.status === 'Pending Approval').length;
  const approvedNRs = wpNRs.filter(nr => nr.status === 'Approved').length;

  const getHealthColor = (health: Phase['health']) => {
    switch(health) {
      case 'Green': return 'bg-success border-success';
      case 'Yellow': return 'bg-warning border-warning';
      case 'Red': return 'bg-destructive border-destructive';
      default: return 'bg-muted border-muted';
    }
  };

  return (
    <AppShell title={`Work Package: ${wp.id}`}>
      <div className="space-y-6">
        {/* Header Back Link */}
        <Link href="/work-packages">
          <Button variant="ghost" size="sm" className="pl-0 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to List
          </Button>
        </Link>

        {/* Aircraft & Location Info */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-heading font-bold text-foreground">{wp.aircraft.type} Heavy Maintenance</h1>
              <Badge className="text-sm px-3" variant={wp.status === 'Delayed' ? 'destructive' : 'default'}>
                {wp.status}
              </Badge>
            </div>
            <div className="flex items-center gap-4 mt-2 text-muted-foreground">
              <span className="font-mono text-sm bg-muted px-2 py-1 rounded">
                REG: {wp.aircraft.registration}
              </span>
              <span className="text-sm border-l pl-4 flex items-center gap-1"><MapPin className="w-3.5 h-3.5"/> {wp.location}</span>
              <span className="text-sm border-l pl-4 flex items-center gap-1"><Calendar className="w-3.5 h-3.5"/> {wp.startDate} → {wp.plannedRedelivery}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
             <div className="text-center">
               <p className="text-xs text-muted-foreground uppercase font-bold mb-2">Redelivery Readiness</p>
               <div className="w-16 h-16 mx-auto">
                 <CircularProgressbar 
                    value={wp.redeliveryReadiness} 
                    text={`${wp.redeliveryReadiness}%`}
                    styles={{
                      path: { stroke: 'hsl(var(--primary))' },
                      text: { fill: 'hsl(var(--foreground))', fontSize: '26px', fontWeight: 'bold' }
                    }}
                  />
               </div>
             </div>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-5">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-bold">Current Phase</p>
                  <div className="text-2xl font-heading font-bold mt-1">{wp.currentPhase}</div>
                </div>
                <Activity className="w-6 h-6 text-primary opacity-50" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-l-4 border-l-warning">
            <CardContent className="p-5">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-bold">Non-Routines Summary</p>
                  <div className="text-2xl font-heading font-bold mt-1">{wpNRs.length} Total</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-warning">{pendingNRs} Pending</div>
                  <div className="text-sm text-muted-foreground">{approvedNRs} Approved</div>
                </div>
              </div>
              <Link href="/non-routines">
                <Button variant="link" className="px-0 h-auto text-xs mt-2">Go to NR List →</Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
             <CardContent className="p-5">
              <p className="text-xs text-muted-foreground uppercase font-bold">Total Task Progress</p>
              <div className="flex items-end gap-3 mt-1">
                <div className="text-2xl font-heading font-bold">{wp.progress}%</div>
                <div className="text-sm text-muted-foreground mb-1">{wp.tasks.completed} / {wp.tasks.total} Tasks</div>
              </div>
              <Progress value={wp.progress} className="h-1.5 mt-3" />
            </CardContent>
          </Card>
        </div>

        {/* Maintenance Timeline */}
        <Card className="card-technical mt-6">
          <CardHeader>
            <CardTitle>Aircraft Maintenance Timeline</CardTitle>
            <CardDescription>Phase execution and schedule health tracking.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6 relative pl-8 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-border/60">
              {wp.phases.map((phase, i) => (
                <div key={i} className="relative">
                  <div className={`absolute -left-[29px] w-4 h-4 rounded-full border-2 ${getHealthColor(phase.health)} ${phase.status === 'In Progress' ? 'animate-pulse' : ''} ${phase.status === 'Pending' ? 'bg-background' : ''}`} />
                  
                  <div className="flex flex-col md:flex-row justify-between md:items-center gap-2 bg-muted/10 p-3 rounded-md border border-border/50">
                     <div className="flex-1">
                       <div className="flex items-center gap-3">
                         <h4 className={`font-semibold ${phase.status === 'Pending' ? 'text-muted-foreground' : 'text-foreground'}`}>
                           {phase.name}
                         </h4>
                         <Badge variant="outline" className="text-[10px] h-5">{phase.status}</Badge>
                       </div>
                       <div className="text-xs text-muted-foreground mt-1 flex items-center gap-4">
                         <span>Planned: {phase.plannedDates}</span>
                         {phase.status !== 'Pending' && <span>Progress: {phase.actualProgress}%</span>}
                       </div>
                     </div>
                     
                     {phase.status === 'In Progress' && (
                       <div className="w-full md:w-48 mt-2 md:mt-0">
                         <Progress value={phase.actualProgress} className="h-2" />
                       </div>
                     )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

      </div>
    </AppShell>
  );
}
