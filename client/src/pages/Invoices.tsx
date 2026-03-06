import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MOCK_DATA } from "@/lib/mockData";
import { DollarSign, CheckCircle2, Download, ExternalLink, XCircle, Clock } from "lucide-react";

export default function Invoices() {
  return (
    <AppShell title="Invoicing Workflow">
      <div className="space-y-6">
        
        {/* Invoicing Summary Banner */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="card-technical border-l-4 border-l-destructive bg-destructive/5">
            <CardContent className="p-6">
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <DollarSign className="w-4 h-4" /> Pending Review
                </span>
                <span className="text-3xl font-mono font-bold text-destructive">¥156M</span>
              </div>
            </CardContent>
          </Card>
          <Card className="card-technical border-l-4 border-l-warning bg-warning/5">
            <CardContent className="p-6">
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Clock className="w-4 h-4" /> Due This Week
                </span>
                <span className="text-3xl font-mono font-bold text-warning">¥89M</span>
              </div>
            </CardContent>
          </Card>
          <Card className="card-technical border-l-4 border-l-success bg-success/5">
            <CardContent className="p-6">
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Paid This Month
                </span>
                <span className="text-3xl font-mono font-bold text-success">¥450M</span>
                <span className="text-xs text-muted-foreground mt-1">8 Invoices Paid</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <h2 className="text-xl font-heading font-semibold mt-8 mb-4">Pending Invoices</h2>
        <div className="space-y-4">
          {MOCK_DATA.invoices.map((inv) => (
            <Card key={inv.id} className="card-technical overflow-hidden border-l-4 border-l-destructive">
              <CardContent className="p-0">
                <div className="p-4 border-b border-border/50 bg-muted/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono font-bold text-primary text-lg">{inv.id}</span>
                      <Badge variant="outline" className={`text-xs uppercase border-transparent ${inv.status === 'OVERDUE' ? 'bg-destructive text-destructive-foreground' : 'bg-warning text-warning-foreground'}`}>
                        {inv.status}
                      </Badge>
                    </div>
                    <div className="text-sm font-medium">{inv.aircraftId} • {inv.title}</div>
                  </div>
                  <div className="text-left md:text-right">
                    <div className="text-2xl font-mono font-bold">¥{(inv.amount / 1000000).toFixed(1)}M</div>
                    <div className="text-sm text-muted-foreground font-medium">Due: <span className={inv.status === 'OVERDUE' ? 'text-destructive' : ''}>{inv.dueDate}</span></div>
                  </div>
                </div>
                <div className="p-4 bg-background flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                  <div className="grid grid-cols-3 gap-6 text-sm flex-1 w-full">
                    <div className="flex flex-col">
                      <span className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Labor</span>
                      <span className="font-mono font-semibold text-base">¥{(inv.laborAmount / 1000000).toFixed(1)}M</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Materials</span>
                      <span className="font-mono font-semibold text-base">¥{(inv.materialAmount / 1000000).toFixed(1)}M</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Non-Routine</span>
                      <span className="font-mono font-semibold text-base">¥{(inv.nrAmount / 1000000).toFixed(1)}M</span>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-3 justify-end w-full md:w-auto">
                    <Button variant="outline" className="gap-2 border-border/50">
                      <Download className="w-4 h-4" /> PDF
                    </Button>
                    <Button variant="outline" className="gap-2 border-border/50">
                      <ExternalLink className="w-4 h-4" /> WP Details
                    </Button>
                    <Button variant="outline" className="gap-2 text-destructive border-destructive/30 hover:bg-destructive/10">
                      <XCircle className="w-4 h-4" /> Reject
                    </Button>
                    <Button className="gap-2 bg-success hover:bg-success/90 text-success-foreground">
                      <CheckCircle2 className="w-4 h-4" /> Approve Payment
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

// Need to import Clock in the above component. Let's add it.