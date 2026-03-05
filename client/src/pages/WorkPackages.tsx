import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MOCK_DATA, WorkPackage, WPStatus } from "@/lib/mockData";
import { Link, useRoute } from "wouter";
import { ArrowLeft, Calendar, MapPin, Package as PackageIcon, Activity, ListChecks, Wrench, Settings } from "lucide-react";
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
  const getStatusColor = (status: WPStatus) => {
    switch (status) {
      case 'Committed': return 'bg-muted text-muted-foreground border-border';
      case 'In Work': return 'bg-primary/10 text-primary hover:bg-primary/20 border-primary/20';
      case 'Completed': return 'bg-success/10 text-success hover:bg-success/20 border-success/20';
      case 'Closed': return 'bg-secondary text-secondary-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <Link href={`/work-packages/${wp.id}`}>
      <Card className="hover:border-primary/50 transition-colors cursor-pointer group">
        <CardContent className="p-6 flex items-center gap-6">
          <div className="h-12 w-12 rounded bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
            <PackageIcon className="h-6 w-6" />
          </div>
          
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <h3 className="font-heading font-semibold text-lg">{wp.id}</h3>
              <Badge variant="outline" className="font-mono">{wp.aircraft.id}</Badge>
            </div>
            <div className="flex gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {wp.startDate} to {wp.plannedEndDate}</span>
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

          <Badge variant="outline" className={getStatusColor(wp.status)}>
            {wp.status}
          </Badge>
        </CardContent>
      </Card>
    </Link>
  );
}

function WorkPackageDetail({ wp }: { wp: WorkPackage }) {
  const wpNRs = MOCK_DATA.nonRoutines.filter(nr => nr.workPackageId === wp.id);
  const pendingNRs = wpNRs.filter(nr => nr.approvalStatus === 'Pending').length;
  const openNRs = wpNRs.filter(nr => nr.executionStatus === 'Open' || nr.executionStatus === 'In Work').length;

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
              <h1 className="text-3xl font-heading font-bold text-foreground">{wp.title}</h1>
              <Badge className="text-sm px-3" variant="outline">
                {wp.status}
              </Badge>
            </div>
            <div className="flex items-center gap-4 mt-2 text-muted-foreground">
              <span className="font-mono text-sm bg-muted px-2 py-1 rounded">
                AC: {wp.aircraft.id}
              </span>
              <span className="text-sm border-l pl-4 flex items-center gap-1"><MapPin className="w-3.5 h-3.5"/> {wp.location}</span>
              <span className="text-sm border-l pl-4 flex items-center gap-1"><Calendar className="w-3.5 h-3.5"/> Start: {wp.startDate} | Planned End: {wp.plannedEndDate}</span>
            </div>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
             <CardContent className="p-5">
              <p className="text-xs text-muted-foreground uppercase font-bold">Overall Work Progress</p>
              <div className="flex items-end gap-3 mt-1">
                <div className="text-2xl font-heading font-bold">{wp.progress}%</div>
                <div className="text-sm text-muted-foreground mb-1">{wp.tasks.completed} / {wp.tasks.total} Tasks Complete</div>
              </div>
              <Progress value={wp.progress} className="h-1.5 mt-3" />
            </CardContent>
          </Card>
          
          <Card className="border-l-4 border-l-warning">
            <CardContent className="p-5">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-bold">Non-Routines (Open/In Work)</p>
                  <div className="text-2xl font-heading font-bold mt-1">{openNRs} Total</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-warning">{pendingNRs} Pending Approval</div>
                </div>
              </div>
              <Link href="/non-routines">
                <Button variant="link" className="px-0 h-auto text-xs mt-2">Go to NR List →</Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Operational Tabs */}
        <Tabs defaultValue="workscope" className="w-full">
          <TabsList className="flex w-full overflow-x-auto bg-muted/20 border-b border-border/50 h-auto p-0 rounded-none justify-start">
            <TabsTrigger value="workscope" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3">Workscope</TabsTrigger>
            <TabsTrigger value="materials" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3">Materials</TabsTrigger>
            <TabsTrigger value="installations" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3">Part Installations</TabsTrigger>
            <TabsTrigger value="removals" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3">Part Removals</TabsTrigger>
            <TabsTrigger value="faults" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3">Faults</TabsTrigger>
            <TabsTrigger value="labor" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3">Labor Summary</TabsTrigger>
            <TabsTrigger value="tools" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3">Tools</TabsTrigger>
          </TabsList>
          
          <TabsContent value="workscope" className="mt-6">
            <Card className="card-technical">
              <CardContent className="py-12 text-center text-muted-foreground flex flex-col items-center">
                <ListChecks className="w-12 h-12 mb-3 opacity-20" />
                <h3 className="font-medium text-foreground mb-1">Workscope Tasks</h3>
                <p className="text-sm">Detailed list of all routine tasks included in this work package.</p>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="materials" className="mt-6">
            <Card className="card-technical">
              <CardContent className="py-12 text-center text-muted-foreground flex flex-col items-center">
                <PackageIcon className="w-12 h-12 mb-3 opacity-20" />
                <h3 className="font-medium text-foreground mb-1">Materials Demanded</h3>
                <p className="text-sm">Parts and materials required for task execution.</p>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="installations" className="mt-6">
            <Card className="card-technical">
              <CardContent className="py-12 text-center text-muted-foreground flex flex-col items-center">
                <Wrench className="w-12 h-12 mb-3 opacity-20" />
                <h3 className="font-medium text-foreground mb-1">Part Installations</h3>
                <p className="text-sm">Log of serialized components installed during maintenance.</p>
              </CardContent>
            </Card>
          </TabsContent>

           <TabsContent value="removals" className="mt-6">
            <Card className="card-technical">
              <CardContent className="py-12 text-center text-muted-foreground flex flex-col items-center">
                <Settings className="w-12 h-12 mb-3 opacity-20" />
                <h3 className="font-medium text-foreground mb-1">Part Removals</h3>
                <p className="text-sm">Log of components removed and their routing status (scrap/repair).</p>
              </CardContent>
            </Card>
          </TabsContent>

        </Tabs>
      </div>
    </AppShell>
  );
}
