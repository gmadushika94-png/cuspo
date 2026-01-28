import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MOCK_DATA, WorkPackage } from "@/lib/mockData";
import { Link, useRoute } from "wouter";
import { ArrowLeft, Calendar, MapPin, CheckCircle2, AlertCircle, Package as PackageIcon, FileText, PieChart } from "lucide-react";
import { Separator } from "@/components/ui/separator";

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
              <Badge variant="outline">{wp.aircraft.registration}</Badge>
            </div>
            <div className="flex gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {wp.startDate}</span>
              <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {wp.location}</span>
            </div>
          </div>

          <div className="w-48 hidden md:block space-y-2">
            <div className="flex justify-between text-xs">
              <span>Progress</span>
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
  return (
    <AppShell title={`Work Package: ${wp.id}`}>
      <div className="space-y-6">
        {/* Header Back Link */}
        <Link href="/work-packages">
          <Button variant="ghost" size="sm" className="pl-0 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to List
          </Button>
        </Link>

        {/* Header Info */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-6">
          <div>
            <h1 className="text-3xl font-heading font-bold text-foreground">{wp.title}</h1>
            <div className="flex items-center gap-4 mt-2 text-muted-foreground">
              <span className="flex items-center gap-2 font-mono text-sm bg-muted px-2 py-1 rounded">
                <PackageIcon className="w-4 h-4" /> {wp.aircraft.registration} ({wp.aircraft.type})
              </span>
              <span className="text-sm border-l pl-4">{wp.location}</span>
              <span className="text-sm border-l pl-4">{wp.startDate} — {wp.endDate}</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge className="text-base px-4 py-1" variant={wp.status === 'Delayed' ? 'destructive' : 'default'}>
              {wp.status}
            </Badge>
            <span className="text-xs text-muted-foreground">Last updated: 2 hours ago</span>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground uppercase font-bold">Total Progress</p>
              <div className="text-3xl font-heading font-bold text-primary mt-1">{wp.progress}%</div>
              <Progress value={wp.progress} className="h-1.5 mt-2 bg-primary/20" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground uppercase font-bold">Open Tasks</p>
              <div className="text-3xl font-heading font-bold mt-1">{wp.tasks.open}</div>
              <p className="text-xs text-muted-foreground mt-1">of {wp.tasks.total} total</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground uppercase font-bold text-warning">Non-Routines</p>
              <div className="text-3xl font-heading font-bold text-warning-foreground mt-1">{wp.tasks.nr}</div>
              <p className="text-xs text-muted-foreground mt-1">Requiring approval</p>
            </CardContent>
          </Card>
          <Card>
             <CardContent className="p-4">
              <p className="text-xs text-muted-foreground uppercase font-bold">Completion Date</p>
              <div className="text-2xl font-heading font-bold mt-1.5">{wp.endDate}</div>
              <p className="text-xs text-muted-foreground mt-1">12 days remaining</p>
            </CardContent>
          </Card>
        </div>

        {/* Content Tabs */}
        <Tabs defaultValue="timeline" className="w-full">
          <TabsList className="grid w-full grid-cols-4 lg:w-[400px]">
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="financials">Financials</TabsTrigger>
            <TabsTrigger value="materials">Materials</TabsTrigger>
          </TabsList>
          
          <TabsContent value="timeline" className="mt-6 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Maintenance Phases</CardTitle>
                <CardDescription>Current phase progress and milestones.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-8 relative pl-8 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-border">
                  {[
                    { name: 'Induction & Inspection', status: 'Completed', date: 'Oct 15' },
                    { name: 'Non-Routine Findings', status: 'Completed', date: 'Oct 20' },
                    { name: 'Major Repairs & Rectification', status: 'In Progress', date: 'Current' },
                    { name: 'Systems Function Test', status: 'Pending', date: 'Nov 10' },
                    { name: 'Release to Service', status: 'Pending', date: 'Nov 20' },
                  ].map((phase, i) => (
                    <div key={i} className="relative">
                      <div className={`absolute -left-[29px] w-4 h-4 rounded-full border-2 ${
                        phase.status === 'Completed' ? 'bg-success border-success' : 
                        phase.status === 'In Progress' ? 'bg-primary border-primary animate-pulse' : 
                        'bg-background border-muted'
                      }`} />
                      <div className="flex justify-between items-center">
                         <div>
                           <h4 className={`font-medium ${phase.status === 'Pending' ? 'text-muted-foreground' : 'text-foreground'}`}>
                             {phase.name}
                           </h4>
                           <span className="text-xs text-muted-foreground">{phase.status}</span>
                         </div>
                         <span className="font-mono text-sm text-muted-foreground">{phase.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tasks" className="mt-6">
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>Detailed task list visualization would go here.</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
