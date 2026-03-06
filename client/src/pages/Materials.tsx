import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MOCK_DATA } from "@/lib/mockData";
import { useMemo, useState } from "react";
import { AlertTriangle, Boxes, Wrench, Users, Timer, Truck, Hammer, PackageCheck, PackageX, ArrowUpRight, Plane } from "lucide-react";
import { Link } from "wouter";
import { useCustomer } from "@/contexts/CustomerContext";

type MaterialStatus = "Reserved" | "Issued" | "Backorder" | "Installed";

type MaterialItem = {
  id: string;
  partNumber: string;
  description: string;
  qty: number;
  status: MaterialStatus;
  eta?: string;
  workPackageId: string;
  criticality: "Critical" | "Normal";
  customer?: string;
};

type ToolingDependency = {
  id: string;
  tool: string;
  dependency: "Available" | "Scheduled" | "Blocked";
  note?: string;
  customer?: string;
};

type SkillManpower = {
  id: string;
  skill: string;
  planned: number;
  assigned: number;
  customer?: string;
};

const MATERIALS: MaterialItem[] = [
  {
    id: "MAT-001",
    partNumber: "772-112-99",
    description: "Main Landing Gear Seal Kit",
    qty: 1,
    status: "Backorder",
    eta: "2024-10-31",
    workPackageId: "ANA-WP-045",
    criticality: "Critical",
    customer: "ANA"
  },
  {
    id: "MAT-002",
    partNumber: "A320-25-0191",
    description: "Nose Gear Steering Actuator",
    qty: 1,
    status: "Reserved",
    workPackageId: "ANA-WP-045",
    criticality: "Normal",
    customer: "ANA"
  },
  {
    id: "MAT-003",
    partNumber: "B737-53-4412",
    description: "Wing root doubler (repair kit)",
    qty: 2,
    status: "Issued",
    workPackageId: "PEACH-WP-046",
    criticality: "Normal",
    customer: "Peach"
  },
  {
    id: "MAT-004",
    partNumber: "SAT-IFC-9X",
    description: "Satcom antenna harness",
    qty: 1,
    status: "Installed",
    workPackageId: "SKY-WP-047",
    criticality: "Normal",
    customer: "Skymark"
  },
];

const TOOLING: ToolingDependency[] = [
  {
    id: "TL-01",
    tool: "Borescope kit (CFM56)",
    dependency: "Scheduled",
    note: "Scheduled for Oct 29 (AM shift)",
    customer: "ANA"
  },
  {
    id: "TL-02",
    tool: "NLG steering rig",
    dependency: "Available",
    customer: "Peach"
  },
  {
    id: "TL-03",
    tool: "Wing access dock set", 
    dependency: "Blocked",
    note: "Dock set committed to Hangar 1 until Oct 30",
    customer: "Skymark"
  },
];

const MANPOWER: SkillManpower[] = [
  { id: "SK-01", skill: "Structures", planned: 18, assigned: 14, customer: "ANA" },
  { id: "SK-02", skill: "Avionics", planned: 12, assigned: 11, customer: "ANA" },
  { id: "SK-03", skill: "Powerplant", planned: 10, assigned: 9, customer: "Peach" },
  { id: "SK-04", skill: "Cabin", planned: 8, assigned: 7, customer: "Skymark" },
];

function statusChip(s: MaterialStatus) {
  switch (s) {
    case "Backorder":
      return "bg-destructive/10 text-destructive border-destructive/20";
    case "Issued":
      return "bg-primary/10 text-primary border-primary/20";
    case "Installed":
      return "bg-success/10 text-success border-success/20";
    default:
      return "bg-muted text-muted-foreground border-border";
  }
}

function toolingChip(s: ToolingDependency["dependency"]) {
  switch (s) {
    case "Blocked":
      return "bg-destructive/10 text-destructive border-destructive/20";
    case "Scheduled":
      return "bg-warning/15 text-warning-foreground border-warning/30";
    default:
      return "bg-success/10 text-success border-success/20";
  }
}

export default function Materials() {
  const { activeCustomer } = useCustomer();
  const [wpFilter, setWpFilter] = useState<string>("all");
  
  const wps = MOCK_DATA.activeWorkPackages.filter(wp => wp.aircraft.operator === activeCustomer);

  const customerMaterials = MATERIALS.filter(m => m.customer === activeCustomer);
  const customerTooling = TOOLING.filter(t => t.customer === activeCustomer);
  const customerManpower = MANPOWER.filter(s => s.customer === activeCustomer);

  const filtered = useMemo(() => {
    if (wpFilter === "all") return customerMaterials;
    return customerMaterials.filter((m) => m.workPackageId === wpFilter);
  }, [wpFilter, customerMaterials]);

  const delayedByMaterials = customerMaterials.filter((m) => m.status === "Backorder");

  return (
    <AppShell title="Materials & Resources">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1">
            <h2 className="text-2xl font-heading font-semibold tracking-tight">Materials & Resources Overview</h2>
            <p className="text-sm text-muted-foreground">High-level visibility into materials, tooling dependencies, and manpower (read-only).</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Select value={wpFilter} onValueChange={setWpFilter}>
              <SelectTrigger className="w-[260px]" data-testid="select-wp-filter">
                <SelectValue placeholder="Filter by work package" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All work packages</SelectItem>
                {wps.map((wp) => (
                  <SelectItem key={wp.id} value={wp.id}>
                    {wp.id} — {wp.aircraft.registration}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Link href="/work-packages">
              <Button variant="outline" data-testid="button-view-work-packages">
                <Plane className="mr-2 h-4 w-4" /> View WPs
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="card-technical">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <Boxes className="h-5 w-5 text-primary" /> Material Health
              </CardTitle>
              <CardDescription>Signals that impact schedule risk.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">Backorders</div>
                <Badge className="bg-destructive/10 text-destructive border-destructive/20" variant="outline">
                  {delayedByMaterials.length}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">Reserved</div>
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                  {customerMaterials.filter((m) => m.status === "Reserved").length}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">Issued</div>
                <Badge variant="outline" className="bg-muted text-muted-foreground">
                  {customerMaterials.filter((m) => m.status === "Issued").length}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">Installed</div>
                <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                  {customerMaterials.filter((m) => m.status === "Installed").length}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="card-technical lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-primary" /> Major Materials (Reserved / Used)
              </CardTitle>
              <CardDescription>Key parts impacting critical path work. Costs hidden unless authorized.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {filtered.length === 0 ? (
                <p className="text-muted-foreground text-sm p-4 text-center border border-dashed rounded-lg">No materials found for this selection.</p>
              ) : (
                filtered.map((m) => (
                  <div key={m.id} className="rounded-md border border-border/60 bg-background p-4">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className={`border ${statusChip(m.status)}`}>
                            {m.status}
                          </Badge>
                          {m.criticality === "Critical" && (
                            <Badge className="bg-destructive/10 text-destructive border-destructive/20" variant="outline">
                              Critical
                            </Badge>
                          )}
                          <span className="font-heading font-semibold">{m.description}</span>
                        </div>
                        <div className="text-sm text-muted-foreground font-mono">PN {m.partNumber} • Qty {m.qty} • {m.workPackageId}</div>
                        {m.status === "Backorder" && m.eta && (
                          <div className="text-sm text-warning-foreground flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4" /> ETA {m.eta}
                          </div>
                        )}
                      </div>
                      <Button variant="outline" className="md:self-center" data-testid={`button-material-details-${m.id}`}>
                        Details <ArrowUpRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="tooling" className="w-full">
          <TabsList className="grid w-full grid-cols-3 md:w-[520px]">
            <TabsTrigger value="tooling" data-testid="tab-tooling">Tooling</TabsTrigger>
            <TabsTrigger value="manpower" data-testid="tab-manpower">Manpower</TabsTrigger>
            <TabsTrigger value="delays" data-testid="tab-delays">Delays</TabsTrigger>
          </TabsList>

          <TabsContent value="tooling" className="mt-6">
            <Card className="card-technical">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wrench className="h-5 w-5 text-primary" /> Tooling Dependencies (Read-only)
                </CardTitle>
                <CardDescription>Dependencies affecting access, inspections, and major tasks.</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {customerTooling.length === 0 ? (
                  <p className="text-muted-foreground text-sm col-span-2">No tooling dependencies recorded.</p>
                ) : (
                  customerTooling.map((t) => (
                    <div key={t.id} className="rounded-md border border-border/60 p-4 bg-background">
                      <div className="flex items-center justify-between">
                        <div className="font-medium">{t.tool}</div>
                        <Badge variant="outline" className={`border ${toolingChip(t.dependency)}`}>
                          {t.dependency}
                        </Badge>
                      </div>
                      {t.note && <div className="mt-2 text-sm text-muted-foreground">{t.note}</div>}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="manpower" className="mt-6">
            <Card className="card-technical">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" /> Manpower Summary (High-level)
                </CardTitle>
                <CardDescription>Planned vs assigned headcount by skill.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {customerManpower.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No manpower allocations recorded.</p>
                ) : (
                  customerManpower.map((s) => {
                    const pct = Math.round((s.assigned / s.planned) * 100);
                    return (
                      <div key={s.id} className="rounded-md border border-border/60 p-4 bg-background">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium">{s.skill}</div>
                            <div className="text-sm text-muted-foreground font-mono">
                              {s.assigned} assigned / {s.planned} planned
                            </div>
                          </div>
                          <Badge variant="outline" className="font-mono">
                            {pct}%
                          </Badge>
                        </div>
                        <div className="mt-3">
                          <Progress value={pct} className="h-2" />
                        </div>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="delays" className="mt-6">
            <Card className="card-technical">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Timer className="h-5 w-5 text-warning-foreground" /> Delays Attributed to Materials / Resources
                </CardTitle>
                <CardDescription>High-level visibility into schedule drivers.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {customerMaterials.filter((m) => m.status === "Backorder").map((m) => (
                  <div key={m.id} className="rounded-md border border-border/60 bg-muted/10 p-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-1">
                        <AlertTriangle className="h-4 w-4 text-destructive" />
                      </div>
                      <div className="space-y-1">
                        <div className="font-medium">Backorder: {m.description}</div>
                        <div className="text-sm text-muted-foreground font-mono">PN {m.partNumber} • {m.workPackageId} • ETA {m.eta ?? "TBD"}</div>
                        <div className="text-sm text-muted-foreground">Potential impact: critical path task cannot close until part is received and installed.</div>
                      </div>
                    </div>
                  </div>
                ))}

                {customerTooling.filter((t) => t.dependency === "Blocked").map((t) => (
                  <div key={t.id} className="rounded-md border border-border/60 bg-muted/10 p-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-1">
                        <Hammer className="h-4 w-4 text-warning-foreground" />
                      </div>
                      <div className="space-y-1">
                        <div className="font-medium">Tooling blocked: {t.tool}</div>
                        <div className="text-sm text-muted-foreground">{t.note ?? "Dependency currently blocks scheduled work."}</div>
                      </div>
                    </div>
                  </div>
                ))}

                {customerMaterials.filter((m) => m.status === "Backorder").length === 0 && customerTooling.filter((t) => t.dependency === "Blocked").length === 0 && (
                  <div className="text-sm text-muted-foreground">No active delay drivers.</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
