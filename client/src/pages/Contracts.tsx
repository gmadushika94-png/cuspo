import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { MOCK_DATA } from "@/lib/mockData";
import { ShieldCheck, FileText } from "lucide-react";

export default function Contracts() {
  const contract = MOCK_DATA.contracts[0];

  const getCapColor = (pct: number) => {
    if (pct >= 90) return 'bg-destructive';
    if (pct >= 70) return 'bg-warning';
    return 'bg-success';
  };

  return (
    <AppShell title="Contracts">
      <div className="space-y-6">
        
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="font-mono text-xs border-primary/20 text-primary bg-primary/5">
                {contract.id}
              </Badge>
            </div>
            <h2 className="text-2xl font-heading font-semibold tracking-tight">{contract.customer} — Active Agreements</h2>
            <p className="text-sm text-muted-foreground">Contract lines and real-time cap usage monitoring.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {contract.contractLines.map(line => {
             const resPct = Math.round((line.resourceCap.used / line.resourceCap.total) * 100);
             const matPct = Math.round((line.materialCap.used / line.materialCap.total) * 100);
             
             return (
               <Card key={line.id} className="card-technical overflow-hidden border-l-4 border-l-primary/50">
                 <CardHeader className="bg-muted/10 pb-4 border-b border-border/50">
                   <div className="flex justify-between items-center">
                     <div>
                       <CardTitle className="text-lg flex items-center gap-2">
                         {line.name}
                         <Badge variant="secondary" className="font-normal text-xs ml-2">
                           Grouping: {line.grouping}
                         </Badge>
                       </CardTitle>
                       <CardDescription className="font-mono mt-1 text-xs">{line.id}</CardDescription>
                     </div>
                     <ShieldCheck className="h-6 w-6 text-muted-foreground opacity-50" />
                   </div>
                 </CardHeader>
                 <CardContent className="p-6">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                     
                     {/* Resource Cap */}
                     <div>
                       <div className="flex justify-between items-end mb-2">
                         <div>
                           <p className="text-sm font-medium text-foreground">Free Quantity Cap</p>
                           <p className="text-xs text-muted-foreground">Per {line.grouping.toLowerCase()}</p>
                         </div>
                         <div className="text-right">
                           <span className="text-lg font-heading font-bold">{line.resourceCap.used.toLocaleString()}</span>
                           <span className="text-sm text-muted-foreground"> / {line.resourceCap.total.toLocaleString()} {line.resourceCap.unit}</span>
                         </div>
                       </div>
                       <Progress value={resPct} className="h-2.5 bg-muted" indicatorClassName={getCapColor(resPct)} />
                       <p className="text-xs text-right mt-1.5 font-mono text-muted-foreground">{resPct}% utilized</p>
                     </div>

                     {/* Material Cap */}
                     <div>
                       <div className="flex justify-between items-end mb-2">
                         <div>
                           <p className="text-sm font-medium text-foreground">Free Price Cap</p>
                           <p className="text-xs text-muted-foreground">Per {line.grouping.toLowerCase()}</p>
                         </div>
                         <div className="text-right">
                           <span className="text-lg font-heading font-bold">¥{line.materialCap.used.toLocaleString()}</span>
                           <span className="text-sm text-muted-foreground"> / ¥{line.materialCap.total.toLocaleString()}</span>
                         </div>
                       </div>
                       <Progress value={matPct} className="h-2.5 bg-muted" indicatorClassName={getCapColor(matPct)} />
                       <p className="text-xs text-right mt-1.5 font-mono text-muted-foreground">{matPct}% utilized</p>
                     </div>

                   </div>
                 </CardContent>
               </Card>
             );
          })}
        </div>

      </div>
    </AppShell>
  );
}
