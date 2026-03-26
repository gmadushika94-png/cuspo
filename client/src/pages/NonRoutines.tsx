import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { MOCK_DATA } from "@/lib/mockData";
import { CheckCircle2, XCircle, Clock, CheckSquare, Search, Filter, ArrowUpDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";
import { useState, useContext, useEffect, useMemo } from "react";
import { AppContext } from "@/App";

export default function NonRoutines() {
  const { toast } = useToast();
  const ctx = useContext(AppContext);
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const wpFilter = searchParams.get('wp');
  const nrFilter = searchParams.get('nr');
  
  // Use state to allow immediate UI updates for approvals
  const [nrs, setNrs] = useState(MOCK_DATA.nonRoutines);
  
  // Filters & sorting
  const [hideApproved, setHideApproved] = useState(true);
  const [showAll, setShowAll] = useState(false);
  
  // Column filters
  const [filters, setFilters] = useState({
    id: "",
    aircraftId: "",
    workPackageId: "",
    foundDuring: "",
    description: "",
    mroApprovalStatus: "",
    customerApprovalStatus: "",
    executionStatus: ""
  });
  
  const [sortField, setSortField] = useState<string>("id");
  const [sortDirection, setSortDirection] = useState<'asc'|'desc'>("desc");
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalAction, setModalAction] = useState<'Approve' | 'Reject'>('Approve');
  const [selectedNrId, setSelectedNrId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");
  const [laborEdits, setLaborEdits] = useState<{skill: string, hours: number}[]>([]);

  useEffect(() => {
    // Basic role filtering (from MOCK_DATA directly so it stays fresh)
    let baseNrs = [...MOCK_DATA.nonRoutines];
    
    // Explicit NR filter from query string (overrides other filters if present)
    if (nrFilter) {
      baseNrs = baseNrs.filter(nr => nr.id === nrFilter);
    } else {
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
        baseNrs = baseNrs.filter(nr => activeWPIds.includes(nr.workPackageId.replace('JAL-', '')));
      }

      // Explicit WP filter from query string
      if (wpFilter) {
        baseNrs = baseNrs.filter(nr => nr.workPackageId === `JAL-${wpFilter}` || nr.workPackageId === wpFilter);
      }
      
      // Customer specific: Only show MRO Approved
      if (ctx?.userRole === 'Customer') {
        baseNrs = baseNrs.filter(nr => nr.mroApprovalStatus === 'Approved');
      }
    }
    
    setNrs(baseNrs);
  }, [ctx?.activeCustomer, ctx?.userRole, wpFilter, nrFilter]);

  const toggleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const processedNrs = useMemo(() => {
    let result = [...nrs];
    
    if (!showAll) {
      result = result.filter(nr => nr.mroApprovalStatus !== 'Not Required' && nr.customerApprovalStatus !== 'Not Required');
    }

    // Hide approved
    if (hideApproved) {
      if (ctx?.userRole === 'MRO Admin') {
        result = result.filter(nr => !(nr.mroApprovalStatus === 'Approved' && nr.customerApprovalStatus === 'Approved'));
      } else {
        result = result.filter(nr => nr.customerApprovalStatus !== 'Approved');
      }
    }
    
    // Search across specific columns
    const hasFilters = Object.values(filters).some(val => val !== "");
    if (hasFilters) {
      result = result.filter(nr => {
        return (
          (filters.id === "" || nr.id.toLowerCase().includes(filters.id.toLowerCase())) &&
          (filters.aircraftId === "" || nr.aircraftId.toLowerCase().includes(filters.aircraftId.toLowerCase())) &&
          (filters.workPackageId === "" || nr.workPackageId.toLowerCase().includes(filters.workPackageId.toLowerCase())) &&
          (filters.foundDuring === "" || (nr.foundDuring && nr.foundDuring.toLowerCase().includes(filters.foundDuring.toLowerCase()))) &&
          (filters.description === "" || nr.description.toLowerCase().includes(filters.description.toLowerCase())) &&
          (filters.mroApprovalStatus === "" || (nr.mroApprovalStatus && nr.mroApprovalStatus.toLowerCase().includes(filters.mroApprovalStatus.toLowerCase()))) &&
          (filters.customerApprovalStatus === "" || (nr.customerApprovalStatus && nr.customerApprovalStatus.toLowerCase().includes(filters.customerApprovalStatus.toLowerCase()))) &&
          (filters.executionStatus === "" || nr.executionStatus.toLowerCase().includes(filters.executionStatus.toLowerCase()))
        );
      });
    }
    
    // Sort
    result.sort((a, b) => {
      const aNotReq = a.mroApprovalStatus === 'Not Required' || a.customerApprovalStatus === 'Not Required';
      const bNotReq = b.mroApprovalStatus === 'Not Required' || b.customerApprovalStatus === 'Not Required';
      
      if (aNotReq && !bNotReq) return 1;
      if (!aNotReq && bNotReq) return -1;

      let valA: any = a[sortField as keyof typeof a] || '';
      let valB: any = b[sortField as keyof typeof b] || '';
      
      // Special sort handling
      if (sortField === 'mroApprovalStatus' && ctx?.userRole === 'Customer') {
         valA = a.customerApprovalStatus;
         valB = b.customerApprovalStatus;
      }

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
    
    return result;
  }, [nrs, hideApproved, filters, sortField, sortDirection, ctx?.userRole]);

  const openModal = (id: string, action: 'Approve' | 'Reject') => {
    const nr = nrs.find(n => n.id === id);
    if (!nr) return;
    
    setSelectedNrId(id);
    setModalAction(action);
    setNoteText("");
    
    // Pre-load labor details for MRO edits
    if (ctx?.userRole === 'MRO Admin' && nr.laborDetails) {
       setLaborEdits(nr.laborDetails.map(l => ({ skill: l.skill, hours: l.hours })));
    } else {
       setLaborEdits([]);
    }
    
    setIsModalOpen(true);
  };

  const handleLaborHoursChange = (skill: string, newHours: string) => {
    const hours = parseInt(newHours) || 0;
    setLaborEdits(prev => prev.map(l => l.skill === skill ? { ...l, hours } : l));
  };

  const handleModalSave = () => {
    if (!selectedNrId) return;
    
    const newStatus = modalAction === 'Approve' ? 'Approved' : 'Rejected';
    const isMRO = ctx?.userRole === 'MRO Admin';
    
    setNrs(prev => prev.map(nr => {
      if (nr.id === selectedNrId) {
        let updatedNr = { ...nr };
        
        if (isMRO) {
          updatedNr.mroApprovalStatus = newStatus as any;
          updatedNr.mroApprovalNote = noteText;
          // Apply labor hours updates
          if (laborEdits.length > 0 && updatedNr.laborDetails) {
            updatedNr.laborDetails = updatedNr.laborDetails.map(l => {
              const edit = laborEdits.find(e => e.skill === l.skill);
              return edit ? { ...l, hours: edit.hours } : l;
            });
            // Recalculate estimated labor impact and cost
            updatedNr.estimatedLaborImpact = updatedNr.laborDetails.reduce((sum, l) => sum + l.hours, 0);
            
            const partCost = updatedNr.partsDetails ? updatedNr.partsDetails.reduce((sum, p) => sum + (p.cost * p.qty), 0) : 0;
            const laborCost = updatedNr.laborDetails.reduce((sum, l) => sum + (l.hours * l.rate), 0);
            updatedNr.estimatedCost = partCost + laborCost;
          }
        } else {
          updatedNr.customerApprovalStatus = newStatus as any;
          updatedNr.customerApprovalNote = noteText;
          updatedNr.approvalStatus = newStatus as any; // Global status
        }
        
        return updatedNr;
      }
      return nr;
    }));
    
    // Update MOCK_DATA directly for persistence across navigation in the demo
    const index = MOCK_DATA.nonRoutines.findIndex(n => n.id === selectedNrId);
    if(index > -1) {
      if (isMRO) {
        MOCK_DATA.nonRoutines[index].mroApprovalStatus = newStatus as any;
        MOCK_DATA.nonRoutines[index].mroApprovalNote = noteText;
        if (laborEdits.length > 0 && MOCK_DATA.nonRoutines[index].laborDetails) {
            MOCK_DATA.nonRoutines[index].laborDetails = MOCK_DATA.nonRoutines[index].laborDetails!.map(l => {
              const edit = laborEdits.find(e => e.skill === l.skill);
              return edit ? { ...l, hours: edit.hours } : l;
            });
            // Recalc
            MOCK_DATA.nonRoutines[index].estimatedLaborImpact = MOCK_DATA.nonRoutines[index].laborDetails!.reduce((sum, l) => sum + l.hours, 0);
            const partCost = MOCK_DATA.nonRoutines[index].partsDetails ? MOCK_DATA.nonRoutines[index].partsDetails!.reduce((sum, p) => sum + (p.cost * p.qty), 0) : 0;
            const laborCost = MOCK_DATA.nonRoutines[index].laborDetails!.reduce((sum, l) => sum + (l.hours * l.rate), 0);
            MOCK_DATA.nonRoutines[index].estimatedCost = partCost + laborCost;
        }
      } else {
        MOCK_DATA.nonRoutines[index].customerApprovalStatus = newStatus as any;
        MOCK_DATA.nonRoutines[index].customerApprovalNote = noteText;
        MOCK_DATA.nonRoutines[index].approvalStatus = newStatus as any; // Global status sync
      }
    }
    
    toast({ 
      title: `${isMRO ? 'MRO' : 'Customer'} NR ${newStatus}`, 
      description: `${selectedNrId} has been ${newStatus.toLowerCase()}.`, 
      variant: modalAction === 'Approve' ? "default" : "destructive" 
    });
    
    setIsModalOpen(false);
  };

  const getApprovalBadge = (status: string) => {
    if (status === 'Pending') return <Badge variant="outline" className="bg-warning/10 text-warning-foreground border-warning/30"><Clock className="w-3 h-3 mr-1"/> Pending</Badge>;
    if (status === 'Approved') return <Badge variant="outline" className="bg-success/10 text-success border-success/30"><CheckCircle2 className="w-3 h-3 mr-1"/> Approved</Badge>;
    if (status === 'Rejected') return <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/30"><XCircle className="w-3 h-3 mr-1"/> Rejected</Badge>;
    if (status === 'Not Required') return <Badge variant="outline" className="bg-muted text-muted-foreground border-border">Not Required</Badge>;
    return <Badge variant="secondary">{status}</Badge>;
  };
  
  const getExecutionBadge = (status: string) => {
    if (status === 'Open') return <Badge variant="outline" className="text-muted-foreground border-border">Open</Badge>;
    if (status === 'In Work') return <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/30">In Work</Badge>;
    if (status === 'Closed') return <Badge variant="secondary" className="opacity-70">Closed</Badge>;
    return <Badge variant="secondary">{status}</Badge>;
  };

  return (
    <AppShell title="Non-Routines">
      <div className="space-y-6">
        
        <div className="flex flex-col md:flex-row justify-end items-center gap-4 bg-muted/30 p-4 rounded-lg border border-border">
          <div className="flex items-center gap-6">
            <div className="flex items-center space-x-2">
              <Switch 
                id="show-all" 
                checked={showAll}
                onCheckedChange={setShowAll}
              />
              <Label htmlFor="show-all" className="cursor-pointer">Show All NRs</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch 
                id="hide-approved" 
                checked={hideApproved}
                onCheckedChange={setHideApproved}
              />
              <Label htmlFor="hide-approved" className="cursor-pointer">Hide Approved NRs</Label>
            </div>
            
            <Badge variant="secondary" className="font-mono">
              {processedNrs.length} Records
            </Badge>
          </div>
        </div>

        <Card className="mb-6 border-border/50 bg-muted/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-4 text-sm font-semibold">
              <Filter className="w-4 h-4" /> Filters
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1.5"><Label className="text-xs text-muted-foreground uppercase font-semibold">NR ID</Label><Input placeholder="Filter NR ID..." value={filters.id} onChange={e => setFilters({...filters, id: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><Label className="text-xs text-muted-foreground uppercase font-semibold">Aircraft</Label><Input placeholder="Filter Aircraft..." value={filters.aircraftId} onChange={e => setFilters({...filters, aircraftId: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><Label className="text-xs text-muted-foreground uppercase font-semibold">Work Package</Label><Input placeholder="Filter WP..." value={filters.workPackageId} onChange={e => setFilters({...filters, workPackageId: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><Label className="text-xs text-muted-foreground uppercase font-semibold">Found During</Label><Input placeholder="Filter Found During..." value={filters.foundDuring} onChange={e => setFilters({...filters, foundDuring: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><Label className="text-xs text-muted-foreground uppercase font-semibold">Description</Label><Input placeholder="Filter Description..." value={filters.description} onChange={e => setFilters({...filters, description: e.target.value})} className="h-8 text-xs" /></div>
              {ctx?.userRole === 'MRO Admin' && (
                 <div className="space-y-1.5"><Label className="text-xs text-muted-foreground uppercase font-semibold">MRO Status</Label><Input placeholder="Filter MRO Status..." value={filters.mroApprovalStatus} onChange={e => setFilters({...filters, mroApprovalStatus: e.target.value})} className="h-8 text-xs" /></div>
              )}
              <div className="space-y-1.5"><Label className="text-xs text-muted-foreground uppercase font-semibold">Customer Status</Label><Input placeholder="Filter Customer Status..." value={filters.customerApprovalStatus} onChange={e => setFilters({...filters, customerApprovalStatus: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><Label className="text-xs text-muted-foreground uppercase font-semibold">Execution</Label><Input placeholder="Filter Execution..." value={filters.executionStatus} onChange={e => setFilters({...filters, executionStatus: e.target.value})} className="h-8 text-xs" /></div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-technical">
          <div className="overflow-x-auto max-h-[650px] overflow-y-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border sticky top-0 z-10">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">
                    <div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('id')}>NR ID <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    <div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('aircraftId')}>Aircraft <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    <div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('workPackageId')}>Work Package <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                     <div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('foundDuring')}>Found During <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                     <div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('description')}>Description <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  
                  {ctx?.userRole === 'MRO Admin' && (
                    <th scope="col" className="px-4 py-3 font-medium">
                      <div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('mroApprovalStatus')}>MRO APPROVAL STATUS <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                    </th>
                  )}
                  
                  <th scope="col" className="px-4 py-3 font-medium">
                    <div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('customerApprovalStatus')}>CUSTOMER APPROVAL STATUS <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  
                  <th scope="col" className="px-4 py-3 font-medium">
                    <div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('executionStatus')}>Execution <ArrowUpDown className="w-3 h-3 opacity-50" /></div>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-right bg-muted/30">Actions</th>
                </tr>
              </thead>
              <tbody>
                {processedNrs.length === 0 ? (
                   <tr><td colSpan={10} className="px-4 py-8 text-center text-muted-foreground">No records found matching filters.</td></tr>
                ) : (
                  processedNrs.map(nr => (
                    <tr key={nr.id} className="border-b border-border/50 hover:bg-muted/10 transition-colors">
                      <td className="px-4 py-4 font-mono font-bold text-primary">{nr.id}</td>
                      <td className="px-4 py-4 font-mono text-xs">{nr.aircraftId}</td>
                      <td className="px-4 py-4 font-mono text-xs">{nr.workPackageId}</td>
                      <td className="px-4 py-4 font-mono text-xs text-muted-foreground">{nr.foundDuring || '-'}</td>
                      <td className="px-4 py-4 max-w-[200px] truncate font-medium" title={nr.description}>{nr.description}</td>
                      
                      {ctx?.userRole === 'MRO Admin' && (
                        <td className="px-4 py-4">
                          <div className="flex flex-col gap-1">
                            {getApprovalBadge(nr.mroApprovalStatus || 'Pending')}
                          </div>
                        </td>
                      )}
                      
                      <td className="px-4 py-4">
                        <div className="flex flex-col gap-1">
                          {getApprovalBadge(nr.customerApprovalStatus || 'Pending')}
                        </div>
                      </td>
                      
                      <td className="px-4 py-4">{getExecutionBadge(nr.executionStatus)}</td>
                      
                      <td className="px-4 py-4 text-right">
                        <div className="flex justify-end items-center gap-2">
                          {ctx?.userRole === 'MRO Admin' && nr.mroApprovalStatus === 'Pending' && (
                            <>
                              <Button size="icon" variant="outline" className="h-8 w-8 text-destructive border-destructive/30 hover:bg-destructive/10" onClick={() => openModal(nr.id, 'Reject')}>
                                <XCircle className="w-4 h-4" />
                              </Button>
                              <Button size="icon" variant="outline" className="h-8 w-8 text-success border-success/30 hover:bg-success/10" onClick={() => openModal(nr.id, 'Approve')}>
                                <CheckCircle2 className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                          
                          {ctx?.userRole === 'Customer' && nr.customerApprovalStatus === 'Pending' && nr.mroApprovalStatus === 'Approved' && (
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
                  ))
                )}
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
                {ctx?.userRole === 'MRO Admin' ? "Please review labor estimates and add a note before finalizing MRO decision." : "Please add a note regarding your decision for this Non-Routine."}
              </DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-4">
              
              {ctx?.userRole === 'MRO Admin' && laborEdits.length > 0 && (
                <div className="p-3 bg-muted/20 border border-border rounded-md space-y-2">
                  <Label className="text-xs text-muted-foreground uppercase font-semibold">Adjust Scheduled Labor Hours</Label>
                  {laborEdits.map((labor, i) => (
                    <div key={i} className="flex items-center justify-between gap-4">
                      <span className="text-sm font-medium">{labor.skill}</span>
                      <div className="flex items-center gap-2">
                        <Input 
                          type="number" 
                          className="w-20 h-8 text-right font-mono" 
                          value={labor.hours} 
                          onChange={(e) => handleLaborHoursChange(labor.skill, e.target.value)}
                        />
                        <span className="text-xs text-muted-foreground">hrs</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div>
                <label htmlFor="note" className="block text-sm font-medium mb-2">{ctx?.userRole === 'MRO Admin' ? 'MRO Approval/Rejection Note:' : 'Customer Approval/Rejection Note:'}</label>
                <Textarea
                  id="note"
                  placeholder="Enter your notes here..."
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  className="resize-none"
                  rows={4}
                />
              </div>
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

