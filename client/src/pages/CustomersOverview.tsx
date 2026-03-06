import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ALL_CUSTOMERS } from "@/lib/mockData";
import { Plane, Users, DollarSign, Activity, AlertTriangle, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function CustomersOverview() {
  const getTotal = (key: 'wp' | 'ac') => ALL_CUSTOMERS.reduce((acc, curr) => acc + curr.stats[key], 0);

  const getStatusBadgeColor = (status: string) => {
    const formattedStatus = status.replace(/\s+/g, '_').toUpperCase();
    return `status-${formattedStatus} border-transparent`;
  };

  return (
    <AppShell title="All Customers Overview">
      <div className="space-y-6">
        
        {/* Summary Grid */}
        <Card className="card-technical border-l-4 border-l-primary bg-primary/5">
          <CardHeader className="pb-2 border-b border-primary/10">
            <CardTitle className="text-lg font-heading flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              JAL MRO - All Customer Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 p-0 overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/20">
                <tr>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Work Packages</th>
                  <th className="px-4 py-3 font-medium">Contracts</th>
                  <th className="px-4 py-3 font-medium">Invoices</th>
                  <th className="px-4 py-3 font-medium">Aircraft</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {ALL_CUSTOMERS.map(cust => (
                  <tr key={cust.id} className="hover:bg-muted/10 transition-colors">
                    <td className="px-4 py-4 font-bold text-foreground">{cust.name}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-base">{cust.stats.wp} WP</span>
                        {cust.stats.aog > 0 && (
                          <span className="w-2.5 h-2.5 rounded-full bg-destructive animate-pulse" title={`${cust.stats.aog} AOG`} />
                        )}
                        {cust.stats.aog === 0 && (
                          <span className="w-2.5 h-2.5 rounded-full bg-success" />
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4 font-mono text-primary">{cust.stats.contract}</td>
                    <td className="px-4 py-4 font-mono text-warning">{cust.stats.invoices}</td>
                    <td className="px-4 py-4 font-mono">{cust.stats.ac} AC</td>
                  </tr>
                ))}
                <tr className="bg-muted/20 font-bold border-t-2 border-border">
                  <td className="px-4 py-3">TOTAL</td>
                  <td className="px-4 py-3 font-mono">{getTotal('wp')} WP</td>
                  <td className="px-4 py-3 font-mono text-primary">¥950M</td>
                  <td className="px-4 py-3 font-mono text-warning">¥300M</td>
                  <td className="px-4 py-3 font-mono">{getTotal('ac')} AC</td>
                </tr>
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* Customer Detail Cards */}
        <h3 className="text-xl font-heading font-semibold mt-8 mb-4">Customer Fleets in Maintenance</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {ALL_CUSTOMERS.map(cust => (
            <Card key={cust.id} className="card-technical flex flex-col h-full hover:border-primary/30 transition-all duration-300">
              <CardHeader className="bg-muted/10 border-b border-border/50 pb-4 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-xl">{cust.name}</CardTitle>
                  <div className="flex gap-4 text-xs text-muted-foreground mt-2 font-mono">
                    <span>Contracts: {cust.stats.contract}</span>
                    <span>Invoices: {cust.stats.invoices}</span>
                  </div>
                </div>
                <Link href="/">
                  <Badge variant="outline" className="cursor-pointer hover:bg-primary/10 hover:text-primary transition-colors py-1.5 px-3">
                    View Portal <ArrowRight className="w-3 h-3 ml-1" />
                  </Badge>
                </Link>
              </CardHeader>
              <CardContent className="p-0 flex-1">
                <div className="divide-y divide-border/50">
                  {cust.fleet.map((ac, idx) => (
                    <div key={idx} className="p-4 hover:bg-muted/5 flex flex-col gap-2">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <span className="font-heading font-bold text-lg">{ac.reg}</span>
                          <span className="text-xs font-medium bg-muted px-2 py-0.5 rounded">{ac.type}</span>
                        </div>
                        <Badge className={`${getStatusBadgeColor(ac.status)} ${ac.status === 'AOG' ? 'aog-pulse' : ''} shadow-none`}>
                          {ac.status}
                        </Badge>
                      </div>
                      
                      <div className="flex justify-between text-sm items-center mt-1">
                        <div>
                          <span className="font-medium">{ac.check}</span>
                          <span className="text-muted-foreground mx-2">•</span>
                          <span className="text-muted-foreground">{ac.loc}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-primary" 
                              style={{ width: `${ac.progress}%` }}
                            />
                          </div>
                          <span className="text-xs font-mono font-medium">{ac.progress}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

      </div>
    </AppShell>
  );
}