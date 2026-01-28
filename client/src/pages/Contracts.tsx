import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useMemo, useState } from "react";
import { MOCK_DATA } from "@/lib/mockData";
import { DollarSign, FileText, ShieldCheck, AlertTriangle, Info, EyeOff, Eye, Sparkles, ListChecks, ArrowRight } from "lucide-react";
import { Link } from "wouter";

type ContractType = "HM" | "CRO";

type ContractRule = {
  id: string;
  title: string;
  description: string;
  category: "Included" | "Excluded" | "Threshold" | "Policy";
};

type Contract = {
  id: string;
  customer: string;
  contractType: ContractType;
  effective: string;
  expires: string;
  capAmount: number;
  capUsed: number;
  currency: "USD";
  nrVisibility: "High-level" | "Detailed";
  costVisibility: boolean;
  rules: ContractRule[];
};

const CONTRACTS: Contract[] = [
  {
    id: "HM-CLD-2024-01",
    customer: "SkyLine Airways",
    contractType: "HM",
    effective: "2024-01-01",
    expires: "2026-12-31",
    capAmount: 1200000,
    capUsed: 1015000,
    currency: "USD",
    nrVisibility: "High-level",
    costVisibility: true,
    rules: [
      {
        id: "R-001",
        title: "Standard corrosion blend-out",
        description: "Corrosion blend-out up to SRM limits is included in base HM scope.",
        category: "Included",
      },
      {
        id: "R-002",
        title: "Major structural repair",
        description: "Repairs exceeding SRM limits require customer approval and will be treated as NR with cost impact.",
        category: "Threshold",
      },
      {
        id: "R-003",
        title: "Paint & livery",
        description: "Full repaint is excluded unless explicitly listed on work package scope.",
        category: "Excluded",
      },
      {
        id: "R-004",
        title: "Approval SLA",
        description: "Customer approvals requested during maintenance require response within 24h to avoid schedule deviation.",
        category: "Policy",
      },
    ],
  },
];

function formatMoney(n: number) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 0 });
}

function ruleBadge(category: ContractRule["category"]) {
  switch (category) {
    case "Included":
      return "bg-success/10 text-success border-success/20";
    case "Excluded":
      return "bg-destructive/10 text-destructive border-destructive/20";
    case "Threshold":
      return "bg-warning/15 text-warning-foreground border-warning/30";
    default:
      return "bg-muted text-muted-foreground border-border";
  }
}

export default function Contracts() {
  const contract = CONTRACTS[0];
  const capPct = Math.round((contract.capUsed / contract.capAmount) * 100);
  const alerts = MOCK_DATA.alerts.filter((a) => a.type === "Cost" || a.type === "Contract");

  const [costVisible, setCostVisible] = useState(contract.costVisibility);
  const [nrDetail, setNrDetail] = useState<Contract["nrVisibility"]>(contract.nrVisibility);

  const nrImpact = useMemo(() => {
    const nrSum = MOCK_DATA.actionItems
      .filter((a) => a.type === "Approval")
      .reduce((acc, a) => acc + (a.costImpact ?? 0), 0);
    return nrSum;
  }, []);

  return (
    <AppShell title="HM Contracts">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="font-mono text-xs border-primary/20 text-primary bg-primary/5">
                {contract.id}
              </Badge>
              <Badge className="bg-primary/10 text-primary border-primary/20" variant="outline">
                {contract.contractType} Contract
              </Badge>
            </div>
            <h2 className="text-2xl font-heading font-semibold tracking-tight">{contract.customer} — Heavy Maintenance Coverage</h2>
            <p className="text-sm text-muted-foreground">Cap usage, cost visibility, NR impact, and contractual rules (read-only).</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link href="/action-items">
              <Button variant="outline" data-testid="button-view-action-items">
                <ListChecks className="mr-2 h-4 w-4" /> View approvals
              </Button>
            </Link>
            <Button className="bg-primary" data-testid="button-export-contract">
              <FileText className="mr-2 h-4 w-4" /> Export summary
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="card-technical lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" /> Contract Cap Utilization
              </CardTitle>
              <CardDescription>Monitoring cap usage to prevent threshold breaches.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-md border border-border/60 bg-muted/20 p-4">
                  <div className="text-xs text-muted-foreground uppercase tracking-wider">Cap Amount</div>
                  <div className="mt-1 text-2xl font-heading font-semibold font-mono">${formatMoney(contract.capAmount)}</div>
                </div>
                <div className="rounded-md border border-border/60 bg-muted/20 p-4">
                  <div className="text-xs text-muted-foreground uppercase tracking-wider">Cap Used</div>
                  <div className="mt-1 text-2xl font-heading font-semibold font-mono">${formatMoney(contract.capUsed)}</div>
                </div>
                <div className="rounded-md border border-border/60 bg-muted/20 p-4">
                  <div className="text-xs text-muted-foreground uppercase tracking-wider">Remaining</div>
                  <div className={`mt-1 text-2xl font-heading font-semibold font-mono ${capPct >= 85 ? "text-warning-foreground" : ""}`}>
                    ${formatMoney(Math.max(contract.capAmount - contract.capUsed, 0))}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Cap usage</span>
                    {capPct >= 85 ? (
                      <Badge className="bg-warning/15 text-warning-foreground border-warning/30" variant="outline">
                        Warning
                      </Badge>
                    ) : (
                      <Badge className="bg-success/10 text-success border-success/20" variant="outline">
                        Healthy
                      </Badge>
                    )}
                  </div>
                  <span className="font-mono text-muted-foreground">{capPct}%</span>
                </div>
                <Progress value={capPct} className="h-2 bg-muted [&>div]:bg-primary" />
                <div className="text-xs text-muted-foreground">Includes HM contract-covered labor and agreed materials. Excludes customer-elected work and major repairs beyond SRM limits.</div>
              </div>

              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-md border border-border/60 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider">NR Financial Impact</div>
                      <div className="mt-1 text-lg font-heading font-semibold">{nrDetail === "Detailed" ? "$" + formatMoney(nrImpact) : "High-level only"}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">Detail</span>
                      <Switch
                        checked={nrDetail === "Detailed"}
                        onCheckedChange={(v) => setNrDetail(v ? "Detailed" : "High-level")}
                        data-testid="switch-nr-visibility"
                      />
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-muted-foreground">Toggle demonstrates customer-specific visibility configuration (mock only).</div>
                </div>

                <div className="rounded-md border border-border/60 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider">Cost Visibility</div>
                      <div className="mt-1 text-lg font-heading font-semibold flex items-center gap-2">
                        {costVisible ? (
                          <>
                            <Eye className="h-4 w-4 text-primary" /> Enabled
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-4 w-4 text-muted-foreground" /> Restricted
                          </>
                        )}
                      </div>
                    </div>
                    <Switch
                      checked={costVisible}
                      onCheckedChange={(v) => setCostVisible(v)}
                      data-testid="switch-cost-visibility"
                    />
                  </div>
                  <div className="mt-2 text-xs text-muted-foreground">Controls whether contract cap, NR costs, and high-level totals are visible.</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-technical">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-warning-foreground" /> Alerts & Warnings
              </CardTitle>
              <CardDescription>Contract and cost-related system notifications.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {alerts.length === 0 ? (
                <div className="text-sm text-muted-foreground">No alerts.</div>
              ) : (
                alerts.map((a) => (
                  <div key={a.id} className="rounded-md border border-border/60 p-3 bg-muted/10">
                    <div className="flex items-start gap-2">
                      {a.severity === "Warning" ? (
                        <AlertTriangle className="h-4 w-4 text-warning-foreground mt-0.5" />
                      ) : (
                        <Info className="h-4 w-4 text-primary mt-0.5" />
                      )}
                      <div className="space-y-1">
                        <div className="text-sm leading-snug">{a.message}</div>
                        <div className="text-xs text-muted-foreground">{a.timestamp}</div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="rules" className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:w-[320px]">
            <TabsTrigger value="rules" data-testid="tab-contract-rules">Rules</TabsTrigger>
            <TabsTrigger value="visibility" data-testid="tab-contract-visibility">Visibility</TabsTrigger>
          </TabsList>

          <TabsContent value="rules" className="mt-6">
            <Card className="card-technical">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" /> Contract Rules (Read-only)
                </CardTitle>
                <CardDescription>Clear visibility into included/excluded scope and approval thresholds.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {contract.rules.map((r) => (
                  <div key={r.id} className="rounded-md border border-border/60 p-4 bg-background">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className={`border ${ruleBadge(r.category)}`}>
                            {r.category}
                          </Badge>
                          <span className="font-heading font-semibold">{r.title}</span>
                        </div>
                        <div className="text-sm text-muted-foreground">{r.description}</div>
                      </div>
                      <Button variant="ghost" className="self-start md:self-center" data-testid={`button-view-rule-${r.id}`}>
                        View clause <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="visibility" className="mt-6">
            <Card className="card-technical">
              <CardHeader>
                <CardTitle>Customer Visibility</CardTitle>
                <CardDescription>Demonstrates how cost and NR visibility can be configured per customer (mock UI).</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-md border border-border/60 p-4 bg-muted/10">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider">Costs</div>
                      <div className="mt-1 text-sm font-medium">Show cap usage, totals, NR cost impact</div>
                    </div>
                    <Switch checked={costVisible} onCheckedChange={setCostVisible} data-testid="switch-visibility-costs" />
                  </div>
                </div>
                <div className="rounded-md border border-border/60 p-4 bg-muted/10">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider">NR Detail</div>
                      <div className="mt-1 text-sm font-medium">High-level vs line-item detail</div>
                    </div>
                    <Switch checked={nrDetail === "Detailed"} onCheckedChange={(v) => setNrDetail(v ? "Detailed" : "High-level")} data-testid="switch-visibility-nr" />
                  </div>
                </div>
                <div className="rounded-md border border-border/60 p-4 bg-muted/10">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider">Resources</div>
                      <div className="mt-1 text-sm font-medium">Manpower by skill (high-level)</div>
                    </div>
                    <Switch defaultChecked={false} data-testid="switch-visibility-resources" />
                  </div>
                </div>
                <div className="rounded-md border border-border/60 p-4 bg-muted/10">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider">Contract details</div>
                      <div className="mt-1 text-sm font-medium">Show clauses and exclusions</div>
                    </div>
                    <Switch defaultChecked={true} data-testid="switch-visibility-contract" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
