import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { MOCK_DATA } from "@/lib/mockData";
import { ShieldCheck, FileText, Layers } from "lucide-react";
import { AppContext } from "@/App";
import { useContext } from "react";

export default function Contracts() {
  const ctx = useContext(AppContext);

  const activeContracts = MOCK_DATA.contracts.filter(c => {
    if (ctx?.userRole === 'MRO Admin') {
      if (ctx?.activeCustomer === 'ana') return c.customer === 'Global Airways';
      if (ctx?.activeCustomer === 'peach') return c.customer === 'Nova Airlines';
      if (ctx?.activeCustomer === 'skymark') return c.customer === 'Horizon Air';
      if (ctx?.activeCustomer === 'global_cargo') return c.customer === 'AeroBase Cargo';
      return false;
    }
    return c.customer === 'Global Airways'; // Default customer
  });

  const getCapColor = (pct: number) => {
    if (pct >= 90) return 'bg-destructive';
    if (pct >= 70) return 'bg-warning';
    return 'bg-success';
  };

  return (
    <AppShell title="Contracts">
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
          <h2 className="text-xl font-heading font-semibold">Active Contracts</h2>
          <div className="flex items-center gap-4">
             <Badge variant="secondary" className="font-mono">
              {activeContracts.length} Records
            </Badge>
            <Button variant="outline" size="sm" className="gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
              Export
            </Button>
          </div>
        </div>
        {activeContracts.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground border rounded-lg bg-muted/10">
            No active contracts found for this customer.
          </div>
        ) : activeContracts.map(contract => (
          <div key={contract.id} className="space-y-6 mb-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className="font-mono text-xs border-primary/20 text-primary bg-primary/5">
                    {contract.id}
                  </Badge>
                  <Badge variant="secondary" className="text-xs">
                    {contract.customer}
                  </Badge>
                </div>
                <h2 className="text-2xl font-heading font-semibold tracking-tight">{contract.name}</h2>
                <p className="text-sm text-muted-foreground">Contract hierarchy: Contract → Lines → Rules</p>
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
                                     <p className="text-xs text-muted-foreground">Free Cap</p>
                                     <p className="font-mono text-lg font-bold">{prefix}{rule.total.toLocaleString()} {!isPrice && rule.unit}</p>
                                   </div>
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
        ))}
      </div>
    </AppShell>
  );
}
