import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { MOCK_DATA } from "@/lib/mockData";
import { ShieldCheck, FileText, Layers } from "lucide-react";
import { useCustomer } from "@/contexts/CustomerContext";

export default function Contracts() {
  const { activeCustomer } = useCustomer();
  const customerContracts = MOCK_DATA.contracts.filter(c => c.customer === activeCustomer);

  const getCapColor = (pct: number) => {
    if (pct >= 90) return 'bg-destructive';
    if (pct >= 70) return 'bg-warning';
    return 'bg-success';
  };

  return (
    <AppShell title="Contracts">
      <div className="space-y-6">
        {customerContracts.length === 0 ? (
          <Card className="card-technical p-8 text-center text-muted-foreground">
            No active contracts found for {activeCustomer}.
          </Card>
        ) : (
          customerContracts.map(contract => (
            <div key={contract.id} className="space-y-6 mb-12">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="font-mono text-xs border-primary/20 text-primary bg-primary/5">
                      {contract.id}
                    </Badge>
                  </div>
                  <h2 className="text-2xl font-heading font-semibold tracking-tight">{contract.name}</h2>
                  <p className="text-sm text-muted-foreground">Value: ¥{(contract.value / 1000000).toLocaleString()}M | Utilization: {contract.utilization}%</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {contract.contractLines.map(line => (
                   <Card key={line.id} className="card-technical overflow-hidden border-l-4 border-l-primary/50">
                    <CardHeader className="bg-muted/10 pb-4 border-b border-border/50">
                      <div className="flex justify-between items-center">
                        <div>
                          <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Contract Line</div>
                          <CardTitle className="text-lg flex items-center gap-2">
                            {line.name}
                          </CardTitle>
                          <CardDescription className="font-mono mt-1 text-xs">{line.id}</CardDescription>
                        </div>
                        <ShieldCheck className="h-6 w-6 text-muted-foreground opacity-50" />
                      </div>
                    </CardHeader>
                    <CardContent className="p-0">
                      {/* Contract Rules */}
                      <div className="divide-y divide-border/50">
                        {line.rules.map(rule => {
                          const pct = Math.round((rule.consumed / rule.total) * 100);
                          const isPrice = rule.capType === 'Free Price Cap';
                          const prefix = isPrice ? '¥' : '';
                          
                          return (
                            <div key={rule.id} className="p-6 hover:bg-muted/5 transition-colors">
                              <div className="flex flex-col md:flex-row justify-between gap-6">
                                <div className="flex-1">
                                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mb-1">Contract Rule</div>
                                  <h4 className="font-medium text-base mb-2">{rule.name} <span className="font-mono text-xs text-muted-foreground ml-2 opacity-70">{rule.id}</span></h4>
                                  
                                  <div className="flex gap-4 mt-3">
                                    <Badge variant="outline" className="bg-background">{rule.capType === 'Free Quantity Cap' ? 'Free Quantity Cap (Resources – Person / Tools)' : 'Free Price Cap (Materials)'}</Badge>
                                    <Badge variant="outline" className="bg-background text-muted-foreground flex items-center gap-1">
                                      <Layers className="w-3 h-3" /> Grouping: {rule.groupingLevel}
                                    </Badge>
                                  </div>
                                </div>

                                <div className="flex-1 md:max-w-md w-full">
                                  <div className="flex justify-between items-end mb-2">
                                    <div>
                                      <p className="text-xs text-muted-foreground">Consumed Value</p>
                                      <p className="font-mono text-lg font-bold">{prefix}{rule.consumed.toLocaleString()}</p>
                                    </div>
                                    <div className="text-right">
                                      <p className="text-xs text-muted-foreground">Total Cap</p>
                                      <span className="text-sm text-muted-foreground font-mono"> {prefix}{rule.total.toLocaleString()} {!isPrice && rule.unit}</span>
                                    </div>
                                  </div>
                                  <Progress value={pct} className="h-2.5 bg-muted" indicatorClassName={getCapColor(pct)} />
                                  <div className="flex justify-between mt-1.5">
                                    <p className="text-xs font-mono text-muted-foreground">{pct}% utilized</p>
                                    <p className="text-xs font-mono text-muted-foreground">Remaining: {prefix}{(rule.total - rule.consumed).toLocaleString()}</p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </AppShell>
  );
}
