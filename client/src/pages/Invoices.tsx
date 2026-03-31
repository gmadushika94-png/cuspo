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
import { useContext, useState, useMemo } from "react";
import { AppContext } from "@/App";
import { DynamicFilters, FilterField } from "@/components/DynamicFilters";

export default function Invoices() {
  const ctx = useContext(AppContext);
  const [invoicesState, setInvoicesState] = useState<Invoice[]>(MOCK_DATA.invoices);
  
  const [isChallengeModalOpen, setIsChallengeModalOpen] = useState(false);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const [challengeNote, setChallengeNote] = useState("");
  const [challengeFile, setChallengeFile] = useState<File | null>(null);

  const [isRespondModalOpen, setIsRespondModalOpen] = useState(false);
  const [respondNote, setRespondNote] = useState("");
  const [respondFile, setRespondFile] = useState<File | null>(null);

  // URL param filtering
  const searchParams = new URLSearchParams(window.location.search);
  const urlIdFilter = searchParams.get('id');

  const [filters, setFilters] = useState({
    id: urlIdFilter || "",
    status: "",
    aircraftId: "",
    dueDate: "",
    amount: ""
  });
  
  const filterFields: FilterField[] = [
    { key: 'id', label: 'Invoice ID', defaultVisible: true },
    { key: 'status', label: 'Status', defaultVisible: true },
    { key: 'aircraftId', label: 'Aircraft', defaultVisible: true },
    { key: 'dueDate', label: 'Due Date', defaultVisible: false },
    { key: 'amount', label: 'Amount', defaultVisible: false }
  ];
  
  const baseInvoices = invoicesState.filter(inv => {
    if (ctx?.userRole === 'MRO Admin') {
      if (ctx?.activeCustomer === 'ana') return inv.id.includes('ANA') || inv.id === 'INV-1099';
      if (ctx?.activeCustomer === 'peach') return inv.id.includes('PCH') || inv.id.includes('PEACH') || false; 
      if (ctx?.activeCustomer === 'skymark') return inv.id.includes('SKY');
      if (ctx?.activeCustomer === 'global_cargo') return inv.id.includes('AeroBase');
      return false; 
    }
    return inv.id.includes('ANA') || inv.id === 'INV-1099'; // Default for Customer role
  });

  const invoices = useMemo(() => {
    let result = [...baseInvoices];

    const hasFilters = Object.values(filters).some(val => val !== "");
    if (hasFilters) {
      result = result.filter(inv => 
        (filters.id === "" || inv.id.toLowerCase().includes(filters.id.toLowerCase())) &&
        (filters.status === "" || inv.status.toLowerCase().includes(filters.status.toLowerCase())) &&
        (filters.aircraftId === "" || inv.aircraftId.toLowerCase().includes(filters.aircraftId.toLowerCase())) &&
        (filters.dueDate === "" || inv.dueDate.toLowerCase().includes(filters.dueDate.toLowerCase())) &&
        (filters.amount === "" || inv.amount.toString().includes(filters.amount))
      );
    }
    return result;
  }, [baseInvoices, filters]);

  const handleApprove = (id: string) => {
    setInvoicesState(prev => prev.map(inv => inv.id === id ? { ...inv, status: 'Approved' } : inv));
    // Persist to MOCK_DATA for mockup navigation
    const invIndex = MOCK_DATA.invoices.findIndex(inv => inv.id === id);
    if (invIndex >= 0) MOCK_DATA.invoices[invIndex].status = 'Approved';
  };

  const handleMarkAsPaid = (id: string) => {
    setInvoicesState(prev => prev.map(inv => inv.id === id ? { ...inv, status: 'Approved', isOverdue: false } : inv));
    // Persist to MOCK_DATA for mockup navigation
    const invIndex = MOCK_DATA.invoices.findIndex(inv => inv.id === id);
    if (invIndex >= 0) {
        MOCK_DATA.invoices[invIndex].status = 'Approved';
        MOCK_DATA.invoices[invIndex].isOverdue = false;
    }
  };

  const openChallengeModal = (id: string) => {
    setSelectedInvoiceId(id);
    setChallengeNote("");
    setChallengeFile(null);
    setIsChallengeModalOpen(true);
  };

  const submitChallenge = () => {
    if (selectedInvoiceId) {
      setInvoicesState(prev => prev.map(inv => inv.id === selectedInvoiceId ? { ...inv, status: 'Challenged' as any, customerNote: challengeNote, uploadedFile: challengeFile?.name || undefined } : inv));
      
      // Persist to MOCK_DATA for sync across views
      const invIndex = MOCK_DATA.invoices.findIndex(inv => inv.id === selectedInvoiceId);
      if (invIndex >= 0) {
        MOCK_DATA.invoices[invIndex].status = 'Challenged';
        MOCK_DATA.invoices[invIndex].customerNote = challengeNote;
        MOCK_DATA.invoices[invIndex].uploadedFile = challengeFile?.name || undefined;
      }
      
      setIsChallengeModalOpen(false);
    }
  };

  const openRespondModal = (id: string) => {
    setSelectedInvoiceId(id);
    setRespondNote("");
    setRespondFile(null);
    setIsRespondModalOpen(true);
  };

  const submitResponse = () => {
    if (selectedInvoiceId) {
      setInvoicesState(prev => prev.map(inv => inv.id === selectedInvoiceId ? { ...inv, status: 'Pending Approval' as any, mroResponseNote: respondNote, mroUploadedFile: respondFile?.name || undefined } : inv));
      
      const invIndex = MOCK_DATA.invoices.findIndex(inv => inv.id === selectedInvoiceId);
      if (invIndex >= 0) {
        MOCK_DATA.invoices[invIndex].status = 'Pending Approval';
        MOCK_DATA.invoices[invIndex].mroResponseNote = respondNote;
        MOCK_DATA.invoices[invIndex].mroUploadedFile = respondFile?.name || undefined;
      }
      
      setIsRespondModalOpen(false);
    }
  };

  return (
    <AppShell title="Invoicing Workflow">
      <div className="space-y-6">
        
        {/* Invoicing Summary Banner */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="card-technical border-l-4 border-l-destructive bg-destructive/5">
            <CardContent className="p-6">
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <DollarSign className="w-4 h-4" /> Pending Review
                </span>
                <span className="text-3xl font-mono font-bold text-destructive">
                  ¥{(invoices.filter(i => i.status === 'Pending Approval').reduce((sum, inv) => sum + inv.amount, 0) / 1000000).toFixed(0)}M
                </span>
              </div>
            </CardContent>
          </Card>
          <Card className={`card-technical border-l-4 border-l-destructive bg-destructive/10 ${invoices.filter(i => i.isOverdue).length > 0 ? 'animate-pulse' : ''}`}>
            <CardContent className="p-6">
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-destructive flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" /> Overdue
                </span>
                <span className="text-3xl font-mono font-bold text-destructive">
                  ¥{(invoices.filter(i => i.isOverdue).reduce((sum, inv) => sum + inv.amount, 0) / 1000000).toFixed(0)}M
                </span>
                <span className="text-xs text-destructive/80 mt-1">{invoices.filter(i => i.isOverdue).length} Invoices</span>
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
                <span className="text-3xl font-mono font-bold text-success">
                  ¥{(invoices.filter(i => i.status === 'Approved').reduce((sum, inv) => sum + inv.amount, 0) / 1000000).toFixed(0)}M
                </span>
                <span className="text-xs text-muted-foreground mt-1">{invoices.filter(i => i.status === 'Approved').length} Invoices Paid</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <DynamicFilters fields={filterFields} filters={filters} setFilters={setFilters} />

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mt-8 mb-4">
          <h2 className="text-xl font-heading font-semibold">Invoices</h2>
          <div className="flex items-center gap-4">
             <Badge variant="secondary" className="font-mono">
              {invoices.length} Records
            </Badge>
            <Button variant="outline" size="sm" className="gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
              Export
            </Button>
          </div>
        </div>
        
        <div className="space-y-4">
          {invoices.map((inv) => (
            <Card key={inv.id} className={`card-technical overflow-hidden border-l-4 ${inv.status === 'Pending Approval' ? 'border-l-destructive' : inv.status === 'Approved' ? 'border-l-success' : inv.status === 'Challenged' ? 'border-l-warning' : 'border-l-warning'}`}>
              <CardContent className="p-0">
                <div className="p-4 border-b border-border/50 bg-muted/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono font-bold text-primary text-lg flex items-center gap-2">
                        {inv.isOverdue && (
                          <div className="w-2 h-2 rounded-full bg-destructive animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.8)]"></div>
                        )}
                        {inv.id}
                      </span>
                      <Badge variant="outline" className={`text-xs uppercase border-transparent ${
                        inv.status === 'Pending Approval' ? 'bg-warning/20 text-warning-foreground' : 
                        inv.status === 'Approved' ? 'bg-success/20 text-success' : 
                        inv.status === 'Challenged' ? 'bg-orange-500/20 text-orange-500' :
                        'bg-destructive/20 text-destructive'
                      }`}>
                        {inv.status}
                      </Badge>
                      {inv.isOverdue && (
                        <Badge variant="outline" className="text-xs uppercase bg-destructive/10 text-destructive border-destructive/20 animate-pulse ml-1">
                          Overdue
                        </Badge>
                      )}
                    </div>
                    <div className="text-sm font-medium">{inv.aircraftId} • {inv.title}</div>
                  </div>
                  <div className="text-left md:text-right">
                    <div className="text-2xl font-mono font-bold">¥{(inv.amount).toLocaleString()}</div>
                    <div className="text-sm text-muted-foreground font-medium flex items-center justify-start md:justify-end gap-2">
                      Due: <span className={inv.isOverdue ? 'text-destructive font-bold' : ''}>{inv.dueDate}</span>
                    </div>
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
                      <div className="flex items-start gap-2 text-primary">
                        <ExternalLink className="w-4 h-4 mt-0.5" />
                        <div>
                          <span className="font-semibold text-foreground">Attached Document:</span> 
                          <a href="#" className="hover:underline ml-1" onClick={(e) => e.preventDefault()}>{inv.uploadedFile}</a>
                        </div>
                      </div>
                    )}
                    {inv.mroResponseNote && (
                      <div className="mt-2 pt-2 border-t border-border/50">
                        <div className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-success mt-0.5" />
                          <div>
                            <span className="font-semibold">MRO Response Note:</span> {inv.mroResponseNote}
                          </div>
                        </div>
                        {inv.mroUploadedFile && (
                          <div className="flex items-start gap-2 text-primary mt-1">
                            <ExternalLink className="w-4 h-4 mt-0.5" />
                            <div>
                              <span className="font-semibold text-foreground">Supporting Document:</span> 
                              <a href="#" className="hover:underline ml-1" onClick={(e) => e.preventDefault()}>{inv.mroUploadedFile}</a>
                            </div>
                          </div>
                        )}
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
                    {inv.status === 'Pending Approval' && ctx?.userRole !== 'MRO Admin' && (
                      <>
                        <Button variant="outline" className="gap-2 text-destructive border-destructive/30 hover:bg-destructive/10" onClick={() => openChallengeModal(inv.id)}>
                          <AlertCircle className="w-4 h-4" /> Challenge
                        </Button>
                        <Button className="gap-2 bg-success hover:bg-success/90 text-success-foreground" onClick={() => handleApprove(inv.id)}>
                          <CheckCircle2 className="w-4 h-4" /> Approve
                        </Button>
                      </>
                    )}
                    {ctx?.userRole === 'MRO Admin' && inv.status === 'Challenged' && (
                        <Button variant="outline" className="gap-2 text-primary border-primary/30 hover:bg-primary/10" onClick={() => openRespondModal(inv.id)}>
                          <AlertCircle className="w-4 h-4" /> Respond to Challenge
                        </Button>
                    )}
                    {ctx?.userRole === 'MRO Admin' && (
                        <Button className="gap-2 bg-success hover:bg-success/90 text-success-foreground" onClick={() => handleMarkAsPaid(inv.id)}>
                          <CheckCircle2 className="w-4 h-4" /> Mark As Paid
                        </Button>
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
                <Input id="upload-excel" type="file" accept=".xlsx, .xls" onChange={(e) => setChallengeFile(e.target.files?.[0] || null)} />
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

        {/* Respond Modal */}
        <Dialog open={isRespondModalOpen} onOpenChange={setIsRespondModalOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-success" /> Respond to Challenge {selectedInvoiceId}
              </DialogTitle>
              <DialogDescription>
                Provide a response note and any supporting documentation to resolve this challenge.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="respond-upload">Supporting Document</Label>
                <Input id="respond-upload" type="file" onChange={(e) => setRespondFile(e.target.files?.[0] || null)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="respond-note">Response Note</Label>
                <Textarea
                  id="respond-note"
                  placeholder="Enter details about your response..."
                  value={respondNote}
                  onChange={(e) => setRespondNote(e.target.value)}
                  className="resize-none"
                  rows={4}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsRespondModalOpen(false)}>Cancel</Button>
              <Button 
                className="bg-success hover:bg-success/90 text-white"
                onClick={submitResponse}
                disabled={!respondNote.trim()}
              >
                Submit Response
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </div>
    </AppShell>
  );
}