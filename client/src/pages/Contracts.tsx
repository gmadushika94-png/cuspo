import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AppContext } from "@/App";
import { ContractRule, MOCK_DATA } from "@/lib/mockData";
import contractRulesReference from "@assets/contract_rules_1775648178374.png";
import { CircleDollarSign, FileText, Layers, ShieldCheck } from "lucide-react";
import { useContext } from "react";

const getCapColor = (pct: number) => {
  if (pct >= 90) return "bg-destructive";
  if (pct >= 70) return "bg-warning";
  return "bg-success";
};

const getRuleDefinitionFields = (rule: ContractRule, lineName: string) => {
  const isPrice = rule.capType === "Free Price Cap";

  return [
    { label: "Event Type", value: rule.groupingLevel === "Non-Routine" ? "Non Routine" : "Routine" },
    { label: "Item Type", value: rule.type },
    { label: "Cost Type", value: rule.type === "Resource" ? "Personnel" : "Material" },
    { label: "Commercial Type", value: isPrice ? "Resources Used" : "Firm Fixed Price" },
    { label: "Sales Part", value: lineName },
    { label: "Sales Price", value: isPrice ? "Variable" : "Included" },
    { label: "Price Roll Up", value: rule.groupingLevel === "Work Package" ? "Yes" : "No", emphasis: rule.groupingLevel === "Work Package" },
    { label: "Grouping Level", value: rule.groupingLevel },
    { label: "Revenue %", value: isPrice ? "Configured Upstream" : "0%" },
    { label: "Free Price Cap", value: isPrice ? `¥${rule.total.toLocaleString()}` : "—" },
    { label: "Free Qty Cap", value: isPrice ? "—" : `${rule.total.toLocaleString()} ${rule.unit}` },
    { label: "Cost Based Pricing", value: isPrice ? "Yes" : "No", emphasis: isPrice },
    { label: "Cost Based Markup", value: isPrice ? "Configured Upstream" : "—" },
    { label: "Invoice Zero Amounts", value: isPrice ? "No" : "Yes", emphasis: !isPrice },
  ];
};

export default function Contracts() {
  const ctx = useContext(AppContext);

  const activeContracts = MOCK_DATA.contracts.filter((contract) => {
    if (ctx?.userRole === "MRO Admin") {
      if (ctx?.activeCustomer === "ana") return contract.customer === "Global Airways";
      if (ctx?.activeCustomer === "peach") return contract.customer === "Nova Airlines";
      if (ctx?.activeCustomer === "skymark") return contract.customer === "Horizon Air";
      if (ctx?.activeCustomer === "global_cargo") return contract.customer === "AeroBase Cargo";
      return false;
    }

    return contract.customer === "Global Airways";
  });

  const totalLines = activeContracts.reduce((sum, contract) => sum + contract.contractLines.length, 0);
  const totalRules = activeContracts.reduce(
    (sum, contract) => sum + contract.contractLines.reduce((lineSum, line) => lineSum + line.rules.length, 0),
    0
  );
  const workPackageRules = activeContracts.reduce(
    (sum, contract) => sum + contract.contractLines.reduce((lineSum, line) => lineSum + line.rules.filter((rule) => rule.groupingLevel === "Work Package").length, 0),
    0
  );

  return (
    <AppShell title="Contracts">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <h2 className="text-xl font-heading font-semibold">Active Contracts</h2>
            <p className="text-sm text-muted-foreground">
              Contract structure and rule setup aligned to commercial configuration patterns used in aviation MRO portals.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Badge variant="secondary" className="font-mono">
              {activeContracts.length} Records
            </Badge>
            <Button variant="outline" size="sm" className="gap-2" data-testid="button-export-contracts">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
              Export
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card className="card-technical border-primary/15 bg-gradient-to-br from-primary/[0.08] via-background to-background">
            <CardHeader className="pb-3">
              <CardDescription>Contract Lines</CardDescription>
              <CardTitle className="text-3xl font-heading" data-testid="text-contract-line-count">{totalLines}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Commercial coverage buckets currently visible for the selected customer.</p>
            </CardContent>
          </Card>

          <Card className="card-technical border-border/60 bg-gradient-to-br from-muted/40 via-background to-background">
            <CardHeader className="pb-3">
              <CardDescription>Rule Definitions</CardDescription>
              <CardTitle className="text-3xl font-heading" data-testid="text-contract-rule-count">{totalRules}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Each rule now surfaces the commercial-system field layout used to define coverage logic.</p>
            </CardContent>
          </Card>

          <Card className="card-technical border-border/60 bg-gradient-to-br from-background via-background to-primary/[0.05]">
            <CardHeader className="pb-3">
              <CardDescription>Work Package Scope</CardDescription>
              <CardTitle className="text-3xl font-heading" data-testid="text-work-package-scope-count">{workPackageRules}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Rules grouped at work-package level for broader cap tracking and roll-up control.</p>
            </CardContent>
          </Card>
        </div>

        <Card className="card-technical overflow-hidden border-border/60">
          <CardHeader className="border-b border-border/50 bg-muted/20">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
              <div className="space-y-1">
                <CardDescription className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  <FileText className="h-3.5 w-3.5" />
                  Contract Rule Configuration Reference
                </CardDescription>
                <CardTitle className="text-xl font-heading">Commercial system layout used to define contract rules</CardTitle>
              </div>
              <div className="max-w-xl text-sm text-muted-foreground">
                The image below is shown in-page so contract managers can compare portal coverage details against the underlying source-system setup without leaving the workflow.
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-4 md:p-6">
            <div className="overflow-hidden rounded-2xl border border-border/60 bg-white shadow-[0_18px_60px_-28px_rgba(15,23,42,0.45)]">
              <img
                src={contractRulesReference}
                alt="Contract rule configuration reference"
                className="w-full object-cover"
                data-testid="img-contract-rule-reference"
              />
            </div>
          </CardContent>
        </Card>

        {activeContracts.length === 0 ? (
          <div className="rounded-lg border bg-muted/10 p-8 text-center text-muted-foreground">
            No active contracts found for this customer.
          </div>
        ) : (
          activeContracts.map((contract) => (
            <div key={contract.id} className="space-y-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="border-primary/20 bg-primary/5 font-mono text-xs text-primary">
                      {contract.id}
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      {contract.customer}
                    </Badge>
                  </div>
                  <h2 className="text-2xl font-heading font-semibold tracking-tight" data-testid={`text-contract-name-${contract.id}`}>
                    {contract.name}
                  </h2>
                  <p className="text-sm text-muted-foreground">Contract hierarchy: Contract → Lines → Rules</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {contract.contractLines.map((line) => {
                  const lineUsage = Math.round(
                    line.rules.reduce((sum, rule) => sum + (rule.consumed / rule.total) * 100, 0) / line.rules.length
                  );

                  return (
                    <Card key={line.id} className="card-technical overflow-hidden border-l-4 border-l-primary/50">
                      <CardHeader className="border-b border-border/50 bg-muted/10 pb-4">
                        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
                          <div>
                            <div className="mb-1 text-xs uppercase tracking-wider text-muted-foreground">Contract Line</div>
                            <CardTitle className="flex items-center gap-2 text-lg">
                              {line.name}
                            </CardTitle>
                            <CardDescription className="mt-1 font-mono text-xs">{line.id}</CardDescription>
                          </div>

                          <div className="grid min-w-full grid-cols-1 gap-4 md:min-w-[420px] md:grid-cols-[1fr_auto] xl:min-w-[520px]">
                            <div className="rounded-2xl border border-border/60 bg-background/80 p-4">
                              <div className="mb-2 flex items-center justify-between">
                                <span className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Average Cap Utilization</span>
                                <span className="font-mono text-sm font-semibold" data-testid={`text-line-usage-${line.id}`}>{lineUsage}%</span>
                              </div>
                              <Progress value={lineUsage} indicatorClassName={getCapColor(lineUsage)} />
                              <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                                <ShieldCheck className="h-4 w-4 text-primary" />
                                {line.rules.length} rule{line.rules.length === 1 ? "" : "s"} available for this line
                              </div>
                            </div>

                            <div className="flex items-center justify-start gap-2 xl:justify-end">
                              <Badge variant="outline" className="gap-1 bg-background">
                                <Layers className="h-3 w-3" />
                                {line.rules[0]?.groupingLevel ?? "Mixed"}
                              </Badge>
                              <Badge variant="outline" className="gap-1 bg-background">
                                <CircleDollarSign className="h-3 w-3" />
                                {line.rules.filter((rule) => rule.capType === "Free Price Cap").length} Price Cap
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </CardHeader>

                      <CardContent className="space-y-6 p-6">
                        {line.rules.map((rule) => {
                          const pct = Math.round((rule.consumed / rule.total) * 100);
                          const isPrice = rule.capType === "Free Price Cap";
                          const definitionFields = getRuleDefinitionFields(rule, line.name);

                          return (
                            <div key={rule.id} className="rounded-2xl border border-border/60 bg-gradient-to-b from-background to-muted/[0.18] p-5">
                              <div className="flex flex-col gap-5 2xl:flex-row 2xl:items-start 2xl:justify-between">
                                <div className="max-w-2xl space-y-3">
                                  <div>
                                    <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Contract Rule</div>
                                    <h4 className="text-base font-medium" data-testid={`text-contract-rule-${rule.id}`}>
                                      {rule.name}
                                      <span className="ml-2 font-mono text-xs text-muted-foreground">{rule.id}</span>
                                    </h4>
                                  </div>

                                  <div className="flex flex-wrap gap-2">
                                    <Badge variant="outline" className="bg-background">
                                      {rule.capType}
                                    </Badge>
                                    <Badge variant="outline" className="bg-background text-muted-foreground">
                                      {rule.type}
                                    </Badge>
                                    <Badge variant="outline" className="bg-background text-muted-foreground">
                                      Grouping: {rule.groupingLevel}
                                    </Badge>
                                  </div>
                                </div>

                                <div className="grid min-w-full grid-cols-1 gap-4 md:min-w-[440px] md:grid-cols-2 2xl:max-w-xl">
                                  <div className="rounded-2xl border border-border/60 bg-background/80 p-4">
                                    <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Free Cap</div>
                                    <div className="mt-2 text-xl font-semibold font-mono" data-testid={`text-contract-rule-cap-${rule.id}`}>
                                      {isPrice ? `¥${rule.total.toLocaleString()}` : `${rule.total.toLocaleString()} ${rule.unit}`}
                                    </div>
                                    <div className="mt-1 text-sm text-muted-foreground">Configured allowance before exceedance approval is required.</div>
                                  </div>

                                  <div className="rounded-2xl border border-border/60 bg-background/80 p-4">
                                    <div className="mb-2 flex items-center justify-between">
                                      <span className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Consumed</span>
                                      <span className="font-mono text-sm font-semibold" data-testid={`text-contract-rule-consumed-${rule.id}`}>{pct}%</span>
                                    </div>
                                    <Progress value={pct} indicatorClassName={getCapColor(pct)} />
                                    <div className="mt-3 text-sm text-muted-foreground">
                                      {isPrice ? `¥${rule.consumed.toLocaleString()}` : `${rule.consumed.toLocaleString()} ${rule.unit}`} consumed
                                    </div>
                                  </div>
                                </div>
                              </div>

                              <div className="mt-5 overflow-x-auto rounded-2xl border border-border/60 bg-background/95">
                                <table className="min-w-[1240px] w-full text-sm">
                                  <thead className="bg-muted/30 text-xs uppercase tracking-[0.16em] text-muted-foreground">
                                    <tr>
                                      {definitionFields.map((field) => (
                                        <th key={field.label} className="border-b border-border/60 px-4 py-3 text-left font-medium">
                                          {field.label}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    <tr className="align-top" data-testid={`row-contract-rule-definition-${rule.id}`}>
                                      {definitionFields.map((field) => (
                                        <td key={field.label} className="border-b border-border/40 px-4 py-3 text-foreground/90 last:border-r-0">
                                          {field.emphasis ? (
                                            <span className="inline-flex rounded-md bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground">
                                              {field.value}
                                            </span>
                                          ) : (
                                            <span className={field.value === "Configured Upstream" ? "text-muted-foreground" : ""}>{field.value}</span>
                                          )}
                                        </td>
                                      ))}
                                    </tr>
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          );
                        })}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </AppShell>
  );
}
