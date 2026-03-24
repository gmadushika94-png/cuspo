import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MOCK_DATA, Invoice } from "@/lib/mockData";
import { DollarSign, CheckCircle2, Download, ExternalLink, XCircle, Clock, AlertCircle } from "lucide-react";
import { useContext, useState } from "react";
import { AppContext } from "@/App";

export default function Invoices() {
  const ctx = useContext(AppContext);
  const [invoicesState, setInvoicesState] = useState<Invoice[]>(MOCK_DATA.invoices);
  
  const [isChallengeModalOpen, setIsChallengeModalOpen] = useState(false);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const [challengeNote, setChallengeNote] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);

  const invoices = invoicesState.filter(inv => {
    if (ctx?.userRole === 'MRO Admin') {
      if (ctx?.activeCustomer === 'ana') return inv.id.includes('ANA') || inv.id === 'INV-1099';
      if (ctx?.activeCustomer === 'peach') return inv.id.includes('PCH') || inv.id.includes('PEACH') || false; 
      if (ctx?.activeCustomer === 'skymark') return inv.id.includes('SKY');
      if (ctx?.activeCustomer === 'jal_cargo') return inv.id.includes('JAL');
      return false; 
    }
    return inv.id.includes('ANA') || inv.id === 'INV-1099'; // Default for Customer role
  });

  const handleApprove = (id: string) => {
    setInvoicesState(prev => prev.map(inv => inv.id === id ? { ...inv, status: 'PAID' } : inv));
  };

  const openChallengeModal = (id: string) => {
    setSelectedInvoiceId(id);
    setChallengeNote("");
    setUploadedFileName(null);
    setIsChallengeModalOpen(true);
  };

  const submitChallenge = () => {
    if (selectedInvoiceId) {
      setInvoicesState(prev => prev.map(inv => inv.id === selectedInvoiceId ? { 
        ...inv, 
        status: 'CHALLENGED' as any, 
        customerNote: challengeNote,
        uploadedFile: uploadedFileName || undefined
      } : inv));
      setIsChallengeModalOpen(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setUploadedFileName(e.target.files[0].name);
    }
  };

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
                <span className="text-3xl font-mono font-bold text-destructive">
                  ¥{(invoices.filter(i => i.status === 'PENDING APPROVAL').reduce((sum, inv) => sum + inv.amount, 0) / 1000000).toFixed(0)}M
                </span>
              </div>
            </CardContent>
          </Card>
          <Card className="card-technical border-l-4 border-l-warning bg-warning/5">
            <CardContent className="p-6">
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Clock className="w-4 h-4" /> Due This Week
                </span>
                <span className="text-3xl font-mono font-bold text-warning">¥42M</span>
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

        <h2 className="text-xl font-heading font-semibold mt-8 mb-4">Invoices</h2>
        <div className="space-y-4">
          {invoices.map((inv) => (
            <Card key={inv.id} className={`card-technical overflow-hidden border-l-4 ${inv.status === 'PENDING APPROVAL' ? 'border-l-destructive' : inv.status === 'PAID' ? 'border-l-success' : inv.status === 'CHALLENGED' ? 'border-l-warning' : 'border-l-warning'}`}>
              <CardContent className="p-0">
                <div className="p-4 border-b border-border/50 bg-muted/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono font-bold text-primary text-lg">{inv.id}</span>
                      <Badge variant="outline" className={`text-xs uppercase border-transparent ${
                        inv.status === 'PENDING APPROVAL' ? 'bg-warning/20 text-warning-foreground' : 
                        inv.status === 'PAID' ? 'bg-success/20 text-success' : 
                        inv.status === 'CHALLENGED' ? 'bg-orange-500/20 text-orange-500' :
                        inv.status === 'OVERDUE' ? 'bg-destructive text-destructive-foreground' : 
                        'bg-destructive/20 text-destructive'
                      }`}>
                        {inv.status === 'PAID' ? 'Approved' : inv.status}
                      </Badge>
                    </div>
                    <div className="text-sm font-medium">{inv.aircraftId} • {inv.title}</div>
                  </div>
                  <div className="text-left md:text-right">
                    <div className="text-2xl font-mono font-bold">¥{(inv.amount).toLocaleString()}</div>
                    <div className="text-sm text-muted-foreground font-medium">Due: <span className={inv.status === 'OVERDUE' ? 'text-destructive' : ''}>{inv.dueDate}</span></div>
                  </div>
                </div>
                
                {inv.customerNote && (
                  <div className="px-4 py-3 bg-muted/30 border-b border-border/50 text-sm flex flex-col gap-2">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-warning mt-0.5" />
                      <div>
                        <span className="font-semibold">Challenge Note:</span> {inv.customerNote}
                      </div>
                    </div>
                    {inv.uploadedFile && (
                      <div className="flex items-center gap-2 text-primary ml-6">
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span className="font-medium hover:underline cursor-pointer">Attachment: {inv.uploadedFile}</span>
                      </div>
                    )}
                  </div>
                )}
                
                <div className="p-4 bg-background flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                  <div className="flex flex-wrap gap-3 justify-end w-full md:w-auto ml-auto">
                    <Button variant="outline" className="gap-2 border-border/50">
                      <Download className="w-4 h-4" /> Full Invoice (Excel)
                    </Button>
                    <Button variant="outline" className="gap-2 border-border/50">
                      <Download className="w-4 h-4" /> PDF Summary
                    </Button>
                    {inv.status === 'PENDING APPROVAL' && ctx?.userRole !== 'MRO Admin' && (
                      <>
                        <Button variant="outline" className="gap-2 text-destructive border-destructive/30 hover:bg-destructive/10" onClick={() => openChallengeModal(inv.id)}>
                          <AlertCircle className="w-4 h-4" /> Challenge
                        </Button>
                        <Button className="gap-2 bg-success hover:bg-success/90 text-success-foreground" onClick={() => handleApprove(inv.id)}>
                          <CheckCircle2 className="w-4 h-4" /> Approve
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        {/* Challenge Modal */}
        <Dialog open={isChallengeModalOpen} onOpenChange={setIsChallengeModalOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-warning" /> Challenge Invoice {selectedInvoiceId}
              </DialogTitle>
              <DialogDescription>
                Please provide details and supporting documentation for this challenge.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="upload-excel">Supporting Document (Excel only)</Label>
                <Input id="upload-excel" type="file" accept=".xlsx, .xls" onChange={handleFileUpload} />
                {uploadedFileName && <p className="text-xs text-muted-foreground mt-1">Selected: {uploadedFileName}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="challenge-note">Challenge Comment / Note</Label>
                <Textarea
                  id="challenge-note"
                  placeholder="Enter details about why this invoice is being challenged..."
                  value={challengeNote}
                  onChange={(e) => setChallengeNote(e.target.value)}
                  className="resize-none"
                  rows={4}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsChallengeModalOpen(false)}>Cancel</Button>
              <Button 
                className="bg-warning hover:bg-warning/90 text-warning-foreground"
                onClick={submitChallenge}
                disabled={!challengeNote.trim()}
              >
                Submit Challenge
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </div>
    </AppShell>
  );
}