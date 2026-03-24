import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { MOCK_DATA } from "@/lib/mockData";
import { CheckCircle2, XCircle, Clock, CheckSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";
import { useState, useContext, useEffect } from "react";
import { AppContext } from "@/App";

export default function NonRoutines() {
  const { toast } = useToast();
  const ctx = useContext(AppContext);
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const wpFilter = searchParams.get('wp');
  const nrFilter = searchParams.get('nr');
  const statusFilter = searchParams.get('status');
  
  // Use state to allow immediate UI updates for approvals
  const [nrs, setNrs] = useState(MOCK_DATA.nonRoutines);
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalAction, setModalAction] = useState<'Approve' | 'Reject'>('Approve');
  const [selectedNrId, setSelectedNrId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");
  const [hideApproved, setHideApproved] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("date_desc");
  const isMroAdmin = ctx?.userRole === 'MRO Admin';

  useEffect(() => {
    // Filter by customer/WP
    let filtered = MOCK_DATA.nonRoutines;
    
    // Explicit NR filter from query string (overrides other filters if present)
    if (nrFilter) {
      filtered = filtered.filter(nr => nr.id === nrFilter);
      setNrs(filtered);
      return;
    }

    // Role-based customer filtering
    if (ctx?.userRole === 'Customer' || (ctx?.userRole === 'MRO Admin' && ctx?.activeCustomer)) {
      const activeWPs = MOCK_DATA.activeWorkPackages.filter(wp => {
        if (ctx?.userRole === 'MRO Admin') {
          if (ctx?.activeCustomer === 'ana') return wp.aircraft.operator === 'ANA Group';
          if (ctx?.activeCustomer === 'peach') return wp.aircraft.operator === 'Peach Aviation';
          if (ctx?.activeCustomer === 'skymark') return wp.aircraft.operator === 'Skymark Airlines';
          if (ctx?.activeCustomer === 'jal_cargo') return wp.aircraft.operator === 'JAL Cargo';
          return false;
        }
        return wp.aircraft.operator === 'ANA Group'; // Default for Customer role
      });
      const activeWPIds = activeWPs.map(wp => wp.id);
      filtered = filtered.filter(nr => activeWPIds.includes(nr.workPackageId.replace('JAL-', '')));
    }

    // Explicit WP filter from query string
    if (wpFilter) {
      filtered = filtered.filter(nr => nr.workPackageId === `JAL-${wpFilter}` || nr.workPackageId === wpFilter);
    }
    
    // Explicit Status filter from query string
    if (statusFilter) {
      filtered = filtered.filter(nr => nr.approvalStatus === statusFilter);
    }
    
    setNrs(filtered);
  }, [ctx?.activeCustomer, ctx?.userRole, wpFilter, nrFilter, statusFilter]);

  const openModal = (id: string, action: 'Approve' | 'Reject') => {
    setSelectedNrId(id);
    setModalAction(action);
    setNoteText("");
    setIsModalOpen(true);
  };

  const handleModalSave = () => {
    if (!selectedNrId) return;
    
    const newStatus = modalAction === 'Approve' ? 'Approved' : 'Rejected';
    
    setNrs(prev => prev.map(nr => 
      nr.id === selectedNrId 
        ? { ...nr, approvalStatus: newStatus as any, approvalNote: noteText } 
        : nr
    ));
    
    // Update MOCK_DATA directly for persistence across navigation in the demo
    const index = MOCK_DATA.nonRoutines.findIndex(n => n.id === selectedNrId);
    if(index > -1) {
      MOCK_DATA.nonRoutines[index].approvalStatus = newStatus as any;
      MOCK_DATA.nonRoutines[index].approvalNote = noteText;
    }
    
    toast({ 
      title: `NR ${newStatus}`, 
      description: `${selectedNrId} has been ${newStatus.toLowerCase()}.`, 
      variant: modalAction === 'Approve' ? "default" : "destructive" 
    });
    
    setIsModalOpen(false);
  };

  const getApprovalBadge = (status: string) => {
    if (status === 'Pending') return <Badge variant="outline" className="bg-warning/10 text-warning-foreground border-warning/30"><Clock className="w-3 h-3 mr-1"/> Pending</Badge>;
    if (status === 'Approved') return <Badge variant="outline" className="bg-success/10 text-success border-success/30"><CheckCircle2 className="w-3 h-3 mr-1"/> Approved</Badge>;
    if (status === 'Rejected') return <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/30"><XCircle className="w-3 h-3 mr-1"/> Rejected</Badge>;
    return <Badge variant="secondary">{status}</Badge>;
  };
  
  const getExecutionBadge = (status: string) => {
    if (status === 'Open') return <Badge variant="outline" className="text-muted-foreground border-border">Open</Badge>;
    if (status === 'In Work') return <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/30">In Work</Badge>;
    if (status === 'Closed') return <Badge variant="secondary" className="opacity-70">Closed</Badge>;
    return <Badge variant="secondary">{status}</Badge>;
  };

    let displayedNrs = nrs.filter(nr => {
    if (hideApproved && nr.approvalStatus === 'Approved') return false;
    if (searchQuery && !nr.id.toLowerCase().includes(searchQuery.toLowerCase()) && !nr.description.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  if (sortBy === 'cost_desc') displayedNrs.sort((a,b) => b.estimatedCost - a.estimatedCost);
  if (sortBy === 'cost_asc') displayedNrs.sort((a,b) => a.estimatedCost - b.estimatedCost);

  return (
    <AppShell title="Non-Routines">
      <div className="space-y-6">
        
        <div className="flex justify-between items-end">
          {/* Header description removed per user request */}
        </div>

                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
          <div className="flex gap-4 items-center w-full md:w-auto">
            <input 
              type="text" 
              placeholder="Search NRs..." 
              className="bg-background border border-border rounded-md px-3 py-1.5 text-sm w-full md:w-64"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
            <select 
              className="bg-background border border-border rounded-md px-3 py-1.5 text-sm"
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
            >
              <option value="date_desc">Newest First</option>
              <option value="cost_desc">Highest Cost</option>
              <option value="cost_asc">Lowest Cost</option>
            </select>
          </div>
          <div className="flex items-center gap-2 bg-muted/20 px-3 py-1.5 rounded-md border border-border/50">
            <input 
              type="checkbox" 
              id="hide-approved" 
              checked={hideApproved} 
              onChange={e => setHideApproved(e.target.checked)} 
              className="rounded text-primary focus:ring-primary h-4 w-4"
            />
            <label htmlFor="hide-approved" className="text-sm font-medium cursor-pointer">Hide Approved</label>
          </div>
        </div>
        <Card className="card-technical">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium" tabIndex={0} aria-sort="none">NR ID</th>
                  <th scope="col" className="px-4 py-3 font-medium" tabIndex={0} aria-sort="none">Aircraft</th>
                  <th scope="col" className="px-4 py-3 font-medium" tabIndex={0} aria-sort="none">Work Package</th>
                  <th scope="col" className="px-4 py-3 font-medium" tabIndex={0} aria-sort="none">Found During</th>
                  <th scope="col" className="px-4 py-3 font-medium" tabIndex={0} aria-sort="none">Description</th>
                  <th scope="col" className="px-4 py-3 font-medium" tabIndex={0} aria-sort="none">Approval Status</th>
                  <th scope="col" className="px-4 py-3 font-medium" tabIndex={0} aria-sort="none">Notes</th>
                  <th scope="col" className="px-4 py-3 font-medium" tabIndex={0} aria-sort="none">Status</th>
                  {isMroAdmin && <th scope="col" className="px-4 py-3 font-medium" tabIndex={0}>IFS Sync</th>}
                  <th scope="col" className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayedNrs.map(nr => (
                  <tr key={nr.id} className="border-b border-border/50 hover:bg-muted/10 transition-colors">
                    <td className="px-4 py-4 font-mono font-bold text-primary">{nr.id}</td>
                    <td className="px-4 py-4 font-mono text-xs">{nr.aircraftId}</td>
                    <td className="px-4 py-4 font-mono text-xs">{nr.workPackageId}</td>
                    <td className="px-4 py-4 font-mono text-xs text-muted-foreground">{nr.foundDuring || '-'}</td>
                    <td className="px-4 py-4 max-w-xs font-medium">{nr.description}</td>
                    <td className="px-4 py-4">{getApprovalBadge(nr.approvalStatus)}</td>
                    <td className="px-4 py-4 text-xs text-muted-foreground max-w-[150px] truncate" title={nr.approvalNote}>{nr.approvalNote || '-'}</td>
                    <td className="px-4 py-4">{getExecutionBadge(nr.executionStatus)}</td>
                    {isMroAdmin && (
                      <td className="px-4 py-4">
                        <Badge variant="outline" className="text-[10px] bg-blue-500/10 text-blue-500 border-blue-500/20 whitespace-nowrap">Synced</Badge>
                      </td>
                    )}
                    <td className="px-4 py-4 text-right">
                      <div className="flex justify-end items-center gap-2">
                        {nr.approvalStatus === 'Pending' && (
                          <>
                            <Button size="icon" variant="outline" className="h-8 w-8 text-destructive border-destructive/30 hover:bg-destructive/10" onClick={() => openModal(nr.id, 'Reject')}>
                              <XCircle className="w-4 h-4" />
                            </Button>
                            <Button size="icon" variant="outline" className="h-8 w-8 text-success border-success/30 hover:bg-success/10" onClick={() => openModal(nr.id, 'Approve')}>
                              <CheckCircle2 className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                        <Link href={`/non-routines/${nr.id}`}>
                          <Button size="sm" variant="ghost" className="h-8 ml-2">Details</Button>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        
        {/* Approval/Rejection Modal */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {modalAction === 'Approve' ? (
                  <><CheckCircle2 className="w-5 h-5 text-success" /> Approve {selectedNrId}</>
                ) : (
                  <><XCircle className="w-5 h-5 text-destructive" /> Reject {selectedNrId}</>
                )}
              </DialogTitle>
              <DialogDescription>
                Please add a note regarding your decision for this Non-Routine.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <label htmlFor="note" className="block text-sm font-medium mb-2">Add Note:</label>
              <Textarea
                id="note"
                placeholder="Enter your notes here..."
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                className="resize-none"
                rows={4}
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button 
                className={modalAction === 'Approve' ? 'bg-success hover:bg-success/90 text-white' : 'bg-destructive hover:bg-destructive/90 text-white'}
                onClick={handleModalSave}
              >
                Save
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </div>
    </AppShell>
  );
}
