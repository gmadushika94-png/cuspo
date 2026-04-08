import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { MOCK_DATA, getAircraftDisplay, getDisplayUserName } from "@/lib/mockData";
import { CheckCircle2, XCircle, Clock, CheckSquare, Search, Filter, ArrowUpDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";
import { useState, useContext, useEffect, useMemo } from "react";
import { DynamicFilters, FilterField } from "@/components/DynamicFilters";
import { AppContext } from "@/App";

export default function NonRoutines() {
  const { toast } = useToast();
  const ctx = useContext(AppContext);
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const wpFilter = searchParams.get('wp');
  const statusFilter = searchParams.get('status');
  const nrFilter = searchParams.get('nr');
  
  // Use state to allow immediate UI updates for approvals
  const [nrs, setNrs] = useState(MOCK_DATA.nonRoutines);
  
  // Filters & sorting
  const [showPendingOnly, setShowPendingOnly] = useState(true);
  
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
  
  
  const filterFields: FilterField[] = [
    { key: 'id', label: 'NR ID', defaultVisible: true },
    { key: 'aircraftId', label: 'Aircraft', defaultVisible: true },
    { key: 'workPackageId', label: 'Work Package', defaultVisible: false },
    { key: 'foundDuring', label: 'Found During', defaultVisible: false },
    { key: 'description', label: 'Description', defaultVisible: false },
    ...(ctx?.userRole === 'MRO Admin' ? [{ key: 'mroApprovalStatus', label: 'MRO Status', defaultVisible: false }] : []),
    { key: 'customerApprovalStatus', label: 'Customer Status', defaultVisible: false },
    { key: 'executionStatus', label: 'Execution', defaultVisible: false },
  ];

  const [sortField, setSortField] = useState<string>("id");
  const [sortDirection, setSortDirection] = useState<'asc'|'desc'>("desc");
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalAction, setModalAction] = useState<'Approve' | 'Reject'>('Approve');
  const [selectedNrId, setSelectedNrId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");
  const [laborEdits, setLaborEdits] = useState<{skill: string, hours: number}[]>([]);

  const getOverallApprovalStatus = (mroStatus?: string, customerStatus?: string) => {
    if (mroStatus === 'Rejected' || customerStatus === 'Rejected') return 'Rejected';
    if (mroStatus === 'Approved' && customerStatus === 'Approved') return 'Approved';
    return 'Pending Approval';
  };

  const getDecisionTimestamp = () => {
    return new Date().toLocaleString('en-GB', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  };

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
            if (ctx?.activeCustomer === 'ana') return wp.aircraft.operator === 'Global Airways';
            if (ctx?.activeCustomer === 'peach') return wp.aircraft.operator === 'Nova Airlines';
            if (ctx?.activeCustomer === 'skymark') return wp.aircraft.operator === 'Horizon Air';
            if (ctx?.activeCustomer === 'global_cargo') return wp.aircraft.operator === 'AeroBase Cargo';
            return false;
          }
          return wp.aircraft.operator === 'Global Airways'; // Default for Customer role
        });
        const activeWPIds = activeWPs.map(wp => wp.id);
        baseNrs = baseNrs.filter(nr => activeWPIds.includes(nr.workPackageId.replace('AeroBase-', '')));
      }

      // Explicit WP filter from query string
      if (wpFilter) {
        baseNrs = baseNrs.filter(nr => nr.workPackageId === `AeroBase-${wpFilter}` || nr.workPackageId === wpFilter);
      }
      
      // If we came from the dashboard lobby (Open NRs), we apply the execution status filter but we DO NOT restrict by showPendingOnly.
      const isLobby = searchParams.get('lobby') === 'true';
      
      if (statusFilter) {
        if (statusFilter === 'Open') {
           // Dashboard Open NRs logic: Execution status NOT Closed
           baseNrs = baseNrs.filter(nr => nr.executionStatus !== 'Closed');
           if (isLobby) {
             setShowPendingOnly(false);
           }
        } else {
          baseNrs = baseNrs.filter(nr => nr.executionStatus === statusFilter);
        }
      }
      
      // Customer specific: Only show MRO Approved, unless toggle is OFF in which case show all
      if (ctx?.userRole === 'Customer') {
        // Customer sees Approved, but we also want a few Pending just for display as requested
        // Let's modify this so if showPendingOnly is false, we actually return ALL records from baseNrs.
        // Wait, showPendingOnly is a state variable. We should handle this filtering in the useMemo block, not the useEffect block.
        // I will remove this restriction from useEffect and handle it in the useMemo.
      }
    }
    
    setNrs(baseNrs);
  }, [ctx?.activeCustomer, ctx?.userRole, wpFilter, nrFilter, statusFilter, searchParams.get('lobby')]);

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
    
    if (showPendingOnly) {
      if (ctx?.userRole === 'MRO Admin') {
        result = result.filter(nr => nr.mroApprovalStatus === 'Pending Approval' || nr.customerApprovalStatus === 'Pending Approval' || (!nr.mroApprovalStatus && !nr.customerApprovalStatus && nr.approvalStatus === 'Pending Approval'));
      } else {
        result = result.filter(nr => nr.customerApprovalStatus === 'Pending Approval' || (!nr.customerApprovalStatus && nr.approvalStatus === 'Pending Approval'));
      }
    }
    
    // Search across specific columns
    const hasFilters = Object.values(filters).some(val => val !== "");
    if (hasFilters) {
      result = result.filter(nr => {
        return (
          (filters.id === "" || nr.id.toLowerCase().includes(filters.id.toLowerCase())) &&
          (filters.aircraftId === "" || getAircraftDisplay(nr.aircraftId).searchableText.toLowerCase().includes(filters.aircraftId.toLowerCase())) &&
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
      if (!showPendingOnly && sortField === 'id') {
        const getStatusWeight = (status: string) => {
          if (status === 'Pending Approval') return 4;
          if (status === 'Approved') return 3;
          if (status === 'Rejected') return 2;
          return 0;
        };
        
        const statusA = ctx?.userRole === 'MRO Admin' ? a.mroApprovalStatus : a.customerApprovalStatus;
        const statusB = ctx?.userRole === 'MRO Admin' ? b.mroApprovalStatus : b.customerApprovalStatus;
        
        const weightA = getStatusWeight(statusA as string);
        const weightB = getStatusWeight(statusB as string);
        
        if (weightA !== weightB) {
          return weightB - weightA; // Higher weight (Pending) comes first
        }
      }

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
  }, [nrs, showPendingOnly, filters, sortField, sortDirection, ctx?.userRole]);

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
    const decisionTimestamp = getDecisionTimestamp();
    const decisionUser = getDisplayUserName(
      ctx?.username,
      isMRO ? 'MRO Admin' : 'Customer'
    );
    
    setNrs(prev => prev.map(nr => {
      if (nr.id === selectedNrId) {
        let updatedNr = { ...nr };
        
        if (isMRO) {
          updatedNr.mroApprovalStatus = newStatus as any;
          updatedNr.mroApprovalNote = noteText;
          updatedNr.mroApprovedRejectedBy = decisionUser;
          updatedNr.mroApprovedRejectedDate = decisionTimestamp;
          updatedNr.approvalStatus = getOverallApprovalStatus(newStatus, updatedNr.customerApprovalStatus);
          
          if (laborEdits.length > 0 && updatedNr.laborDetails) {
            updatedNr.laborDetails = updatedNr.laborDetails.map(l => {
              const edit = laborEdits.find(e => e.skill === l.skill);
              return edit ? { ...l, hours: edit.hours } : l;
            });
            updatedNr.estimatedLaborImpact = updatedNr.laborDetails.reduce((sum, l) => sum + l.hours, 0);
            
            const partCost = updatedNr.partsDetails ? updatedNr.partsDetails.reduce((sum, p) => sum + (p.cost * p.qty), 0) : 0;
            const laborCost = updatedNr.laborDetails.reduce((sum, l) => sum + (l.hours * l.rate), 0);
            updatedNr.estimatedCost = partCost + laborCost;
          }
        } else {
          updatedNr.customerApprovalStatus = newStatus as any;
          updatedNr.customerApprovalNote = noteText;
          updatedNr.customerApprovedRejectedBy = decisionUser;
          updatedNr.customerApprovedRejectedDate = decisionTimestamp;
          updatedNr.approvalStatus = getOverallApprovalStatus(updatedNr.mroApprovalStatus, newStatus);
        }
        
        return updatedNr;
      }
      return nr;
    }));
    
    const index = MOCK_DATA.nonRoutines.findIndex(n => n.id === selectedNrId);
    if(index > -1) {
      if (isMRO) {
        MOCK_DATA.nonRoutines[index].mroApprovalStatus = newStatus as any;
        MOCK_DATA.nonRoutines[index].mroApprovalNote = noteText;
        MOCK_DATA.nonRoutines[index].mroApprovedRejectedBy = decisionUser;
        MOCK_DATA.nonRoutines[index].mroApprovedRejectedDate = decisionTimestamp;
        MOCK_DATA.nonRoutines[index].approvalStatus = getOverallApprovalStatus(newStatus, MOCK_DATA.nonRoutines[index].customerApprovalStatus);
        
        if (laborEdits.length > 0 && MOCK_DATA.nonRoutines[index].laborDetails) {
            MOCK_DATA.nonRoutines[index].laborDetails = MOCK_DATA.nonRoutines[index].laborDetails!.map(l => {
              const edit = laborEdits.find(e => e.skill === l.skill);
              return edit ? { ...l, hours: edit.hours } : l;
            });
            MOCK_DATA.nonRoutines[index].estimatedLaborImpact = MOCK_DATA.nonRoutines[index].laborDetails!.reduce((sum, l) => sum + l.hours, 0);
            const partCost = MOCK_DATA.nonRoutines[index].partsDetails ? MOCK_DATA.nonRoutines[index].partsDetails!.reduce((sum, p) => sum + (p.cost * p.qty), 0) : 0;
            const laborCost = MOCK_DATA.nonRoutines[index].laborDetails!.reduce((sum, l) => sum + (l.hours * l.rate), 0);
            MOCK_DATA.nonRoutines[index].estimatedCost = partCost + laborCost;
        }
      } else {
        MOCK_DATA.nonRoutines[index].customerApprovalStatus = newStatus as any;
        MOCK_DATA.nonRoutines[index].customerApprovalNote = noteText;
        MOCK_DATA.nonRoutines[index].customerApprovedRejectedBy = decisionUser;
        MOCK_DATA.nonRoutines[index].customerApprovedRejectedDate = decisionTimestamp;
        MOCK_DATA.nonRoutines[index].approvalStatus = getOverallApprovalStatus(MOCK_DATA.nonRoutines[index].mroApprovalStatus, newStatus);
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
    if (status === 'Pending' || status === 'Pending Approval') return <Badge variant="outline" className="bg-warning/10 text-warning-foreground border-warning/30"><Clock className="w-3 h-3 mr-1"/> Pending Approval</Badge>;
    if (status === 'Approved' || status === 'Not Required') return <Badge variant="outline" className="bg-success/10 text-success border-success/30"><CheckCircle2 className="w-3 h-3 mr-1"/> Approved</Badge>;
    if (status === 'Rejected') return <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/30"><XCircle className="w-3 h-3 mr-1"/> Rejected</Badge>;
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
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
          <h2 className="text-xl font-heading font-semibold">Non-Routines</h2>
          <div className="flex items-center gap-4">
             <Badge variant="secondary" className="font-mono">
              {processedNrs.length} Records
            </Badge>
            <Button variant="outline" size="sm" className="gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
              Export
            </Button>
          </div>
        </div>
        
        <div className="flex flex-col gap-3 p-4 bg-muted/10 border border-border/50 rounded-lg mb-6 relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Filter className="w-4 h-4" /> Filters
            </div>
            <div className="flex items-center space-x-2">
              <Switch 
                id="show-pending" 
                checked={showPendingOnly}
                onCheckedChange={setShowPendingOnly}
              />
              <Label htmlFor="show-pending" className="cursor-pointer text-sm font-medium">Show Pending Approvals Only</Label>
            </div>
          </div>
          <div className="flex flex-nowrap overflow-x-auto pb-2 items-end gap-3 whitespace-nowrap hide-scrollbar">
            {filterFields.filter(f => f.defaultVisible || Object.keys(filters).includes(f.key) && filters[f.key as keyof typeof filters] !== "").map(field => (
              <div key={field.key} className="space-y-1.5 w-[200px] shrink-0">
                <Label className="text-xs text-muted-foreground uppercase font-semibold flex justify-between items-center">
                  {field.label}
                </Label>
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder={`Search...`}
                    className="pl-9 h-9 text-sm bg-background"
                    value={(filters as any)[field.key] || ""}
                    onChange={(e) => setFilters({ ...filters, [field.key]: e.target.value })}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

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
                      <td className="px-4 py-4 font-mono text-xs">{getAircraftDisplay(nr.aircraftId).fullLabel}</td>
                      <td className="px-4 py-4 font-mono text-xs">{nr.workPackageId}</td>
                      <td className="px-4 py-4 font-mono text-xs text-muted-foreground">{nr.foundDuring || '-'}</td>
                      <td className="px-4 py-4 max-w-[200px] truncate font-medium" title={nr.description}>{nr.description}</td>
                      
                      {ctx?.userRole === 'MRO Admin' && (
                        <td className="px-4 py-4">
                          <div className="flex flex-col gap-1">
                            {getApprovalBadge(nr.mroApprovalStatus || 'Pending Approval')}
                          </div>
                        </td>
                      )}
                      
                      <td className="px-4 py-4">
                        <div className="flex flex-col gap-1">
                          {getApprovalBadge(nr.customerApprovalStatus || 'Pending Approval')}
                        </div>
                      </td>
                      
                      <td className="px-4 py-4">{getExecutionBadge(nr.executionStatus)}</td>
                      
                      <td className="px-4 py-4 text-right">
                        <div className="flex justify-end items-center gap-2">
                          {ctx?.userRole === 'MRO Admin' && nr.mroApprovalStatus === 'Pending Approval' && (nr.executionStatus === 'Open' || nr.executionStatus === 'In Work') && (
                            <>
                              <Button size="icon" variant="outline" className="h-8 w-8 text-destructive border-destructive/30 hover:bg-destructive/10" onClick={() => openModal(nr.id, 'Reject')}>
                                <XCircle className="w-4 h-4" />
                              </Button>
                              <Button size="icon" variant="outline" className="h-8 w-8 text-success border-success/30 hover:bg-success/10" onClick={() => openModal(nr.id, 'Approve')}>
                                <CheckCircle2 className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                          
                          {ctx?.userRole === 'Customer' && nr.customerApprovalStatus === 'Pending Approval' && (nr.executionStatus === 'Open' || nr.executionStatus === 'In Work') && (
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

