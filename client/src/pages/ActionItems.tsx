import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MOCK_DATA, ActionItem } from "@/lib/mockData";
import { CheckCircle2, XCircle, AlertCircle, Clock, DollarSign, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function ActionItems() {
  const { toast } = useToast();
  const items = MOCK_DATA.actionItems;

  const handleApprove = (id: string) => {
    toast({
      title: "Action Approved",
      description: `Item ${id} has been approved.`,
      variant: "default",
    });
  };

  const handleReject = (id: string) => {
    toast({
      title: "Action Rejected",
      description: `Item ${id} has been returned for clarification.`,
      variant: "destructive",
    });
  };

  return (
    <AppShell title="Action Items">
      <div className="grid gap-6">
        {/* Pending Actions */}
        <section className="space-y-4">
          <h2 className="text-lg font-heading font-semibold text-foreground flex items-center gap-2">
            <Clock className="w-5 h-5 text-warning" />
            Pending Your Action
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.filter(i => i.status === 'Pending').map(item => (
              <ActionCard 
                key={item.id} 
                item={item} 
                onApprove={() => handleApprove(item.id)}
                onReject={() => handleReject(item.id)}
              />
            ))}
          </div>
        </section>

        {/* History */}
        <section className="space-y-4 mt-8">
          <h2 className="text-lg font-heading font-semibold text-foreground flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-muted-foreground" />
            Recently Completed
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 opacity-75">
            {items.filter(i => i.status !== 'Pending').map(item => (
              <ActionCard key={item.id} item={item} readOnly />
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function ActionCard({ item, onApprove, onReject, readOnly }: { 
  item: ActionItem; 
  onApprove?: () => void; 
  onReject?: () => void;
  readOnly?: boolean;
}) {
  return (
    <Card className={`card-technical flex flex-col ${readOnly ? 'bg-muted/10' : 'bg-card'}`}>
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start mb-2">
          <Badge variant={
            item.priority === 'High' ? 'destructive' : 
            item.priority === 'Medium' ? 'outline' : 'secondary'
          }>
            {item.priority} Priority
          </Badge>
          <span className="text-xs font-mono text-muted-foreground">{item.id}</span>
        </div>
        <CardTitle className="text-base leading-snug">{item.title}</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 space-y-4">
        <p className="text-sm text-muted-foreground">{item.description}</p>
        
        {item.costImpact && (
          <div className="flex items-center gap-2 p-2 bg-muted/30 rounded border border-border/50">
            <DollarSign className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">Cost Impact:</span>
            <span className="text-sm font-mono font-bold">${item.costImpact.toLocaleString()}</span>
          </div>
        )}
        
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <FileText className="w-3 h-3" />
          Related to: <span className="font-medium text-foreground">{item.workPackageId}</span>
        </div>
      </CardContent>
      {!readOnly && (
        <CardFooter className="pt-3 border-t bg-muted/5 flex gap-2">
          <Button variant="outline" className="flex-1 border-destructive/30 text-destructive hover:bg-destructive/10" onClick={onReject}>
            <XCircle className="w-4 h-4 mr-2" /> Reject
          </Button>
          <Button className="flex-1 bg-success hover:bg-success/90 text-white" onClick={onApprove}>
            <CheckCircle2 className="w-4 h-4 mr-2" /> Approve
          </Button>
        </CardFooter>
      )}
      {readOnly && (
        <CardFooter className="pt-3 border-t bg-muted/5">
           <Badge variant="outline" className="w-full justify-center py-1.5 capitalize">
             {item.status}
           </Badge>
        </CardFooter>
      )}
    </Card>
  );
}
