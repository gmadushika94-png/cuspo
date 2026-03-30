import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MOCK_DATA, WorkPackage, WPStatus } from "@/lib/mockData";
import { Link, useRoute, useLocation } from "wouter";
import { ArrowLeft, Calendar, MapPin, Package as PackageIcon, Activity, ListChecks, Wrench, Settings, FileText, AlertTriangle } from "lucide-react";
import { CircularProgressbar } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { useContext, useState, useMemo } from "react";
import { DynamicFilters, FilterField } from "@/components/DynamicFilters";
import { AppContext } from "@/App";

export default function WorkPackages() {
  const ctx = useContext(AppContext);
  const [match, params] = useRoute("/work-packages/:id");
  const id = match ? params.id : null;
  const [location] = useLocation();

  
  const baseWPs = MOCK_DATA.activeWorkPackages.filter(wp => {
    if (ctx?.userRole === 'MRO Admin') {
      if (ctx?.activeCustomer === 'ana') return wp.aircraft.operator === 'Global Airways';
      if (ctx?.activeCustomer === 'peach') return wp.aircraft.operator === 'Nova Airlines';
      if (ctx?.activeCustomer === 'skymark') return wp.aircraft.operator === 'Horizon Air';
      if (ctx?.activeCustomer === 'global_cargo') return wp.aircraft.operator === 'AeroBase Cargo';
      return false;
    }
    return wp.aircraft.operator === 'Global Airways';
  });

  if (id) {
    const wp = baseWPs.find(w => w.id === id);
    if (wp) {
      return <WorkPackageDetail wp={wp} />;
    }
  }

  const wpsToDisplay = baseWPs;



  const [filters, setFilters] = useState({
    id: "",
    aircraft: "",
    location: "",
    status: ""
  });

  // Handle URL parameters for initial filters
  useMemo(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const statusParam = searchParams.get('status');
    
    if (statusParam) {
      setFilters(prev => ({ ...prev, status: statusParam }));
    }
  }, [location]);

  const filterFields: FilterField[] = [
    { key: 'id', label: 'WP ID', defaultVisible: true },
    { key: 'aircraft', label: 'Aircraft', defaultVisible: true },
    { key: 'location', label: 'Location', defaultVisible: false },
    { key: 'status', label: 'Status', defaultVisible: false }
  ];

  const processedWPs = useMemo(() => {
    let result = [...wpsToDisplay];
    
    const hasFilters = Object.values(filters).some(val => val !== "");
    if (hasFilters) {
      result = result.filter(wp => 
        (filters.id === "" || wp.id.toLowerCase().includes(filters.id.toLowerCase())) &&
        (filters.aircraft === "" || wp.aircraft.id.toLowerCase().includes(filters.aircraft.toLowerCase())) &&
        (filters.location === "" || wp.location.toLowerCase().includes(filters.location.toLowerCase())) &&
        (filters.status === "" || wp.status.toLowerCase().includes(filters.status.toLowerCase()))
      );
    }
    
    return result;
  }, [wpsToDisplay, filters]);

  return (
    <AppShell title={id ? `Work Package: ${id}` : "Work Packages"}>
      <div className="grid gap-4">
        {id ? (
          <div className="mb-2">
            <Button variant="ghost" size="sm" className="pl-0 text-muted-foreground hover:text-foreground" onClick={() => window.history.back()}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
            <h2 className="text-xl font-heading font-semibold">Work Packages</h2>
            <div className="flex items-center gap-4">
               <Badge variant="secondary" className="font-mono">
                {processedWPs.length} Records
              </Badge>
              <Button variant="outline" size="sm" className="gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                Export
              </Button>
            </div>
          </div>
        )}
        {!id && <DynamicFilters fields={filterFields} filters={filters} setFilters={setFilters} />}
        {processedWPs.length > 0 ? (
          processedWPs.map((wp) => (
            <WorkPackageRow key={wp.id} wp={wp} />
          ))
        ) : (
          <div className="p-8 text-center text-muted-foreground">No Work Packages found matching criteria</div>
        )}
      </div>
    </AppShell>
  );
}

function WorkPackageRow({ wp }: { wp: WorkPackage }) {
  const getStatusLabel = (status: WPStatus) => {
    if (status === 'In Work' || status === 'IN WORK') return 'ON TRACK';
    return status;
  };

  const getStatusColor = (status: WPStatus) => {
    const label = getStatusLabel(status);
    const formattedStatus = label.replace(/\s+/g, '_').toUpperCase();
    if (formattedStatus === 'IN_WORK') return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    if (formattedStatus === 'ON_TRACK') return 'bg-green-500/10 text-green-500 border-green-500/20';
    if (formattedStatus === 'DELAYED') return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
    if (formattedStatus === 'CRITICAL') return 'bg-red-500/10 text-red-500 border-red-500/20';
    switch (label) {
      case 'Committed': return 'bg-muted text-muted-foreground border-border';
      case 'Completed': return 'bg-success/10 text-success hover:bg-success/20 border-success/20';
      case 'Closed': return 'bg-secondary text-secondary-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="group cursor-default">
      <Card className="hover:border-primary/50 transition-colors">
        <CardContent className="p-6 flex items-center gap-6">
          <div className="h-12 w-12 rounded bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
            <PackageIcon className="h-6 w-6" />
          </div>
          
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <h3 className="font-heading font-semibold text-lg">{wp.id}</h3>
              <Badge variant="outline" className="font-mono">{wp.aircraft.id}</Badge>
            </div>
            <div className="flex gap-4 text-sm text-muted-foreground flex-wrap">
              <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {wp.startDate.split('T')[0]} to {wp.plannedEndDate.split('T')[0]}</span>
              <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {wp.location}</span>
              <span className="flex items-center gap-1 font-mono text-xs"><PackageIcon className="w-3 h-3" /> Contract: {wp.contractReference || 'AeroBase-Q1-2026 (Base Maintenance)'}</span>
            </div>
          </div>

          <div className="w-64 hidden md:flex flex-col gap-3">
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
                <span>Tasks Progress</span>
                <span className="font-mono">{wp.progress}%</span>
              </div>
              <div className="flex justify-between text-xs">
                <span>Tasks: {wp.tasks.completed} / {wp.tasks.total} completed</span>
              </div>
              <Progress value={wp.progress} className="h-1.5" indicatorClassName="bg-green-500" />
            </div>
            
            {wp.nrStats && (
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
                  <span>NR Progress</span>
                  <span className="font-mono">{Math.round((wp.nrStats.completed / wp.nrStats.total) * 100)}%</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span>NRs: {wp.nrStats.completed} / {wp.nrStats.total} completed</span>
                </div>
                <Progress value={(wp.nrStats.completed / wp.nrStats.total) * 100} className="h-1.5" indicatorClassName="bg-blue-500" />
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2 items-end">
            <Badge variant="outline" className={getStatusColor(wp.status)}>
              {getStatusLabel(wp.status)}
            </Badge>
            <Link href={`/non-routines?wp=${wp.id}`}>
              <Button variant="ghost" size="sm" className="h-7 text-xs px-2 z-10 relative">
                View NRs
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function WorkPackageDetail({ wp }: { wp: WorkPackage }) {
  const ctx = useContext(AppContext);
  const wpNRs = MOCK_DATA.nonRoutines.filter(nr => nr.workPackageId === wp.id);
  const pendingNRs = wpNRs.filter(nr => nr.approvalStatus === 'Pending').length;
  const openNRs = wpNRs.filter(nr => nr.executionStatus === 'Open' || nr.executionStatus === 'In Work').length;

  const getStatusLabel = (status: WPStatus) => {
    if (status === 'In Work' || status === 'IN WORK') return 'ON TRACK';
    return status;
  };

  const getStatusColor = (status: WPStatus) => {
    const label = getStatusLabel(status);
    const formattedStatus = label.replace(/\s+/g, '_').toUpperCase();
    if (formattedStatus === 'IN_WORK') return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    if (formattedStatus === 'ON_TRACK') return 'bg-green-500/10 text-green-500 border-green-500/20';
    if (formattedStatus === 'DELAYED') return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
    if (formattedStatus === 'CRITICAL') return 'bg-red-500/10 text-red-500 border-red-500/20';
    switch (label) {
      case 'Committed': return 'bg-muted text-muted-foreground border-border';
      case 'Completed': return 'bg-success/10 text-success hover:bg-success/20 border-success/20';
      case 'Closed': return 'bg-secondary text-secondary-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const customerMaterials = MOCK_DATA.customerMaterials.filter(m => m.workPackageId === wp.id);

  return (
    <AppShell title={`Work Package: ${wp.id}`}>
      <div className="space-y-6">
        {/* Header Back Link */}
        <Button variant="ghost" size="sm" className="pl-0 text-muted-foreground hover:text-foreground" onClick={() => window.history.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>

        {/* Aircraft & Location Info */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-heading font-bold text-foreground">{wp.title}</h1>
              <Badge className={`text-sm px-3 ${getStatusColor(wp.status)}`} variant="outline">
                {getStatusLabel(wp.status)}
              </Badge>
            </div>
            <div className="flex items-center gap-4 mt-2 text-muted-foreground flex-wrap">
              <span className="font-mono text-sm bg-muted px-2 py-1 rounded">
                AC: {wp.aircraft.id}
              </span>
              <span className="text-sm border-l pl-4 flex items-center gap-1"><MapPin className="w-3.5 h-3.5"/> {wp.location}</span>
              <span className="text-sm border-l pl-4 flex items-center gap-1"><Calendar className="w-3.5 h-3.5"/> Start: {wp.startDate.split('T')[0]} | Planned End: {wp.plannedEndDate.split('T')[0]}</span>
              <span className="text-sm border-l pl-4 flex items-center gap-1 font-mono"><PackageIcon className="w-3.5 h-3.5" /> Contract: {wp.contractReference || 'AeroBase-Q1-2026 (Base Maintenance)'}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Strip Report
            </Button>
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
              <Progress value={wp.progress} className="h-1.5 mt-3" indicatorClassName="bg-green-500" />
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
              <Link href={`/non-routines?wp=${wp.id}`}>
                <Button variant="link" className="px-0 h-auto text-xs mt-2">Go to NR List →</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-destructive">
            <CardContent className="p-5">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-bold">Actions Required</p>
                  <div className="text-2xl font-heading font-bold mt-1 text-destructive">{pendingNRs} Items</div>
                </div>
                <AlertTriangle className="h-6 w-6 text-destructive opacity-80" />
              </div>
              <Link href={`/action-items?wp=${wp.id}`}>
                <Button variant="link" className="px-0 h-auto text-xs mt-2 text-destructive hover:text-destructive/80">Go to Action Center →</Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Customer Material Responsibility */}
        <Card className="card-technical overflow-hidden border-t-4 border-t-primary">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <PackageIcon className="w-5 h-5 text-primary" />
              Required Customer Parts
            </CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border/50">
                <tr>
                  <th className="px-6 py-3 font-medium">Part Name</th>
                  <th className="px-6 py-3 font-medium">Part Number</th>
                  <th className="px-6 py-3 font-medium text-center">Quantity</th>
                  <th className="px-6 py-3 font-medium text-center">Fulfillment Method</th>
                  <th className="px-6 py-3 font-medium text-center">ETA</th>
                </tr>
              </thead>
              <tbody>
                {customerMaterials.map((mat, idx) => (
                  <tr key={idx} className="border-b border-border/50 hover:bg-muted/10">
                    <td className="px-6 py-4">{mat.part}</td>
                    <td className="px-6 py-4 font-mono text-xs">{mat.partNumber}</td>
                    <td className="px-6 py-4 text-center">
                      <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">{mat.qty}</Badge>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {ctx?.userRole === 'Customer' ? (
                        <select className="w-full max-w-[150px] text-xs px-2 py-1 rounded bg-background border border-border" defaultValue={mat.fulfillmentMethod || "On Aircraft"}>
                          <option value="On Aircraft">On Aircraft</option>
                          <option value="Drop Ship">Drop Ship</option>
                          <option value="Send from Customer">Send from Customer</option>
                        </select>
                      ) : (
                        <span className="text-xs">{mat.fulfillmentMethod || "On Aircraft"}</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {ctx?.userRole === 'Customer' ? (
                        <input type="date" className="w-full max-w-[130px] text-xs px-2 py-1 rounded bg-background border border-border" defaultValue={mat.eta || ""} />
                      ) : (
                        <span className="text-xs">{mat.eta || "-"}</span>
                      )}
                    </td>
                  </tr>
                ))}
                {customerMaterials.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">
                      No customer materials required for this work package.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

      </div>
    </AppShell>
  );
}
