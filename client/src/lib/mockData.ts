import { LucideIcon, Plane, Wrench, AlertTriangle, CheckCircle2, Clock, FileText, Users, Settings, Package, BarChart3, LayoutDashboard, ClipboardList } from "lucide-react";

export type WPStatus = 'Committed' | 'In Work' | 'Completed' | 'Closed' | 'ON TRACK' | 'IN WORK' | 'DELAYED' | 'CRITICAL' | 'AOG' | 'PENDING' | 'PAID';

export interface Aircraft {
  id: string; // E.g., 787-9-JAL-0231
  registration: string;
  type: string;
  operator: string;
}

export interface WorkPackage {
  id: string;
  title: string;
  aircraft: Aircraft;
  status: WPStatus;
  progress: number;
  startDate: string;
  plannedEndDate: string;
  location: string;
  type: string; 
  aog?: boolean;
  delayDays?: number;
  delayCause?: string;
  daysRemaining?: number;
  tasks: {
    total: number;
    completed: number;
    open: number;
    nr: number; 
  };
}

export interface Invoice {
  id: string;
  aircraftId: string;
  title: string;
  amount: number;
  status: 'PENDING APPROVAL' | 'PAID' | 'OVERDUE';
  dueDate: string;
  laborAmount: number;
  materialAmount: number;
  nrAmount: number;
}

export interface ContractRule {
  id: string;
  name: string;
  type: 'Resource' | 'Material';
  capType: 'Free Quantity Cap' | 'Free Price Cap';
  groupingLevel: 'Work Package' | 'Task' | 'Non-Routine';
  unit: string;
  total: number;
  consumed: number;
}

export interface ContractLine {
  id: string;
  name: string;
  rules: ContractRule[];
}

export interface Contract {
  id: string;
  name: string;
  customer: string;
  contractLines: ContractLine[];
}

export interface NonRoutine {
  id: string;
  workPackageId: string;
  foundDuring: string;
  description: string;
  contractLineId: string;
  contractRuleId: string;
  estimatedCost: number;
  capExceededAmount?: number;
  estimatedLaborImpact: number;
  scheduleImpactDays: number;
  scheduledEndDate: string;
  executionStatus: 'Open' | 'In Work' | 'Closed';
  approvalStatus: 'Pending' | 'Approved' | 'Rejected';
  approvalType?: 'NR Estimate' | 'Material Cap Exceedance' | 'Quantity Cap Exceeded';
  approvalNote?: string;
  partDetails?: {
    name: string;
    number: string;
    qty: number;
  };
  raisedDate: string;
  aircraftId: string;
}

export interface ActionItem {
  id: string;
  type: 'NR Approval';
  aircraftId: string;
  workPackageId: string;
  dueDate: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'Completed';
  relatedItemId?: string;
}

export interface Alert {
  id: string;
  type: 'New NR' | 'Schedule Delay' | 'Cap Limit';
  aircraftId: string;
  workPackageId: string;
  message: string;
  severity: 'Critical' | 'Warning' | 'Info';
  timestamp: string;
}

export interface ActivityEvent {
  id: string;
  message: string;
  type: 'NR Raised' | 'NR Approved' | 'Cap Updated';
  timestamp: string;
}

export const ALL_CUSTOMERS = [
  {
    id: 'ana', name: 'ANA Group',
    stats: { wp: 8, aog: 1, invoices: '¥156M', contract: '¥450M', ac: 7 },
    fleet: [
      {reg: 'JA804A', type: 'B787-9', check: 'C-Check', status: 'ON TRACK', progress: 82, loc: 'Naha', wpId: 'WP-045', daysRemaining: 12},
      {reg: 'JA805A', type: 'B787-9', check: 'Heavy Maintenance', status: 'DELAYED', progress: 45, loc: 'Narita', wpId: 'WP-053', delayDays: 5, delayCause: 'Parts shortage'},
      {reg: 'JA806A', type: 'B787-9', check: 'A-Check', status: 'ON TRACK', progress: 90, loc: 'Haneda', wpId: 'WP-054', daysRemaining: 3},
      {reg: 'JA807A', type: 'B787-9', check: 'Cabin Upgrade', status: 'ON TRACK', progress: 20, loc: 'Naha', wpId: 'WP-055', daysRemaining: 25},
      {reg: 'JA808A', type: 'B787-8', check: 'C-Check', status: 'ON TRACK', progress: 55, loc: 'Narita', wpId: 'WP-056', daysRemaining: 18},
      {reg: 'JA809A', type: 'B787-8', check: 'D-Check', status: 'DELAYED', progress: 30, loc: 'Osaka', wpId: 'WP-057', delayDays: 2, delayCause: 'Engineering review'},
      {reg: 'JA810A', type: 'B787-8', check: 'A-Check', status: 'ON TRACK', progress: 75, loc: 'Haneda', wpId: 'WP-058', daysRemaining: 5}
    ]
  },
  {
    id: 'peach', name: 'Peach Aviation',
    stats: { wp: 3, aog: 0, invoices: '¥89M', contract: '¥180M', ac: 3 },
    fleet: [
      {reg: 'JA804P', type: 'A320neo', check: 'D-Check', status: 'DELAYED', progress: 45, loc: 'Osaka', wpId: 'WP-046', delayDays: 6, delayCause: 'Engineering review'},
      {reg: 'JA805P', type: 'A320neo', check: 'C-Check', status: 'ON TRACK', progress: 10, loc: 'Osaka', wpId: 'WP-050', daysRemaining: 20},
      {reg: 'JA806P', type: 'A320neo', check: 'A-Check', status: 'ON TRACK', progress: 88, loc: 'Naha', wpId: 'WP-059', daysRemaining: 4}
    ]
  },
  {
    id: 'skymark', name: 'Skymark Airlines',
    stats: { wp: 2, aog: 0, invoices: '¥45M', contract: '¥120M', ac: 2 },
    fleet: [
      {reg: 'JA01S', type: 'B737-800', check: 'A-Check', status: 'ON TRACK', progress: 95, loc: 'Haneda', wpId: 'WP-047', daysRemaining: 2},
      {reg: 'JA02S', type: 'B737-800', check: 'C-Check', status: 'ON TRACK', progress: 50, loc: 'Naha', wpId: 'WP-051', daysRemaining: 15}
    ]
  },
  {
    id: 'jal_cargo', name: 'JAL Cargo',
    stats: { wp: 2, aog: 1, invoices: '¥10M', contract: '¥250M', ac: 2 },
    fleet: [
      {reg: 'JA861J', type: 'B767-300F', check: 'Cargo C-Check', status: 'DELAYED', progress: 67, loc: 'Narita', wpId: 'WP-052', delayDays: 2, delayCause: 'Cargo door repair'},
      {reg: 'JA862J', type: 'B767-300F', check: 'A-Check', status: 'ON TRACK', progress: 15, loc: 'Haneda', wpId: 'WP-060', daysRemaining: 8}
    ]
  }
];

// Mock Data Store - JAL Specific (IFS Style)
export const MOCK_DATA = {
  healthSnapshot: {
    wpsInMaintenance: 15,
    wpsDelayed: 4,
    openNRs: 12,
    pendingApprovals: 6
  },
  activeWorkPackages: [
    // ANA WPs
    {
      id: "WP-045", title: "C-Check",
      aircraft: { id: "JA804A", registration: "JA804A", type: "B787-9", operator: "ANA Group" },
      status: "ON TRACK", progress: 82, startDate: "2024-02-10", plannedEndDate: "Mar 12", location: "Naha", type: "C-Check", aog: false,
      daysRemaining: 12,
      tasks: { total: 1240, completed: 1016, open: 224, nr: 2 }
    },
    {
      id: "WP-048", title: "Cabin Upgrade",
      aircraft: { id: "JA804A", registration: "JA804A", type: "B787-9", operator: "ANA Group" },
      status: "ON TRACK", progress: 30, startDate: "2024-03-05", plannedEndDate: "Mar 15", location: "Naha", type: "Modification", aog: false,
      daysRemaining: 15,
      tasks: { total: 200, completed: 60, open: 140, nr: 2 }
    },
    {
      id: "WP-053", title: "Heavy Maintenance",
      aircraft: { id: "JA805A", registration: "JA805A", type: "B787-9", operator: "ANA Group" },
      status: "DELAYED", progress: 45, startDate: "2024-02-01", plannedEndDate: "Mar 20", location: "Narita", type: "Heavy Maintenance", aog: true,
      delayDays: 5, delayCause: "Parts shortage",
      tasks: { total: 2000, completed: 900, open: 1100, nr: 5 }
    },
    {
      id: "WP-054", title: "A-Check",
      aircraft: { id: "JA806A", registration: "JA806A", type: "B787-9", operator: "ANA Group" },
      status: "ON TRACK", progress: 90, startDate: "2024-03-01", plannedEndDate: "Mar 14", location: "Haneda", type: "A-Check", aog: false,
      daysRemaining: 3,
      tasks: { total: 300, completed: 270, open: 30, nr: 1 }
    },
    {
      id: "WP-055", title: "Cabin Upgrade",
      aircraft: { id: "JA807A", registration: "JA807A", type: "B787-9", operator: "ANA Group" },
      status: "ON TRACK", progress: 20, startDate: "2024-03-05", plannedEndDate: "Apr 05", location: "Naha", type: "Modification", aog: false,
      daysRemaining: 25,
      tasks: { total: 200, completed: 40, open: 160, nr: 0 }
    },
    {
      id: "WP-056", title: "C-Check",
      aircraft: { id: "JA808A", registration: "JA808A", type: "B787-8", operator: "ANA Group" },
      status: "ON TRACK", progress: 55, startDate: "2024-02-15", plannedEndDate: "Mar 28", location: "Narita", type: "C-Check", aog: false,
      daysRemaining: 18,
      tasks: { total: 1100, completed: 605, open: 495, nr: 3 }
    },
    {
      id: "WP-057", title: "D-Check",
      aircraft: { id: "JA809A", registration: "JA809A", type: "B787-8", operator: "ANA Group" },
      status: "DELAYED", progress: 30, startDate: "2024-02-05", plannedEndDate: "Mar 25", location: "Osaka", type: "D-Check", aog: false,
      delayDays: 2, delayCause: "Engineering review",
      tasks: { total: 2500, completed: 750, open: 1750, nr: 6 }
    },
    {
      id: "WP-058", title: "A-Check",
      aircraft: { id: "JA810A", registration: "JA810A", type: "B787-8", operator: "ANA Group" },
      status: "ON TRACK", progress: 75, startDate: "2024-03-05", plannedEndDate: "Mar 16", location: "Haneda", type: "A-Check", aog: false,
      daysRemaining: 5,
      tasks: { total: 320, completed: 240, open: 80, nr: 1 }
    },
    
    // Peach WPs
    {
      id: "WP-046", title: "D-Check",
      aircraft: { id: "JA804P", registration: "JA804P", type: "A320neo", operator: "Peach Aviation" },
      status: "DELAYED", progress: 45, startDate: "2024-02-25", plannedEndDate: "Mar 15", location: "Osaka", type: "D-Check", aog: false,
      delayDays: 6, delayCause: "Engineering review",
      tasks: { total: 180, completed: 81, open: 99, nr: 2 }
    },
    {
      id: "WP-050", title: "C-Check",
      aircraft: { id: "JA805P", registration: "JA805P", type: "A320neo", operator: "Peach Aviation" },
      status: "ON TRACK", progress: 10, startDate: "2024-03-08", plannedEndDate: "Mar 25", location: "Osaka", type: "C-Check", aog: false,
      daysRemaining: 20,
      tasks: { total: 400, completed: 40, open: 360, nr: 2 }
    },
    {
      id: "WP-059", title: "A-Check",
      aircraft: { id: "JA806P", registration: "JA806P", type: "A320neo", operator: "Peach Aviation" },
      status: "ON TRACK", progress: 88, startDate: "2024-03-06", plannedEndDate: "Mar 14", location: "Naha", type: "A-Check", aog: false,
      daysRemaining: 4,
      tasks: { total: 250, completed: 220, open: 30, nr: 0 }
    },

    // Skymark WPs
    {
      id: "WP-047", title: "A-Check",
      aircraft: { id: "JA01S", registration: "JA01S", type: "B737-800", operator: "Skymark Airlines" },
      status: "ON TRACK", progress: 95, startDate: "2024-03-01", plannedEndDate: "Mar 10", location: "Haneda", type: "A-Check", aog: false,
      daysRemaining: 2,
      tasks: { total: 320, completed: 304, open: 16, nr: 2 }
    },
    {
      id: "WP-051", title: "C-Check",
      aircraft: { id: "JA02S", registration: "JA02S", type: "B737-800", operator: "Skymark Airlines" },
      status: "ON TRACK", progress: 50, startDate: "2024-02-20", plannedEndDate: "Mar 18", location: "Naha", type: "C-Check", aog: false,
      daysRemaining: 15,
      tasks: { total: 500, completed: 250, open: 250, nr: 2 }
    },

    // JAL Cargo WPs
    {
      id: "WP-052", title: "Cargo C-Check",
      aircraft: { id: "JA861J", registration: "JA861J", type: "B767-300F", operator: "JAL Cargo" },
      status: "DELAYED", progress: 67, startDate: "2024-02-15", plannedEndDate: "Mar 20", location: "Narita", type: "C-Check", aog: true,
      delayDays: 2, delayCause: "Cargo door repair",
      tasks: { total: 800, completed: 536, open: 264, nr: 4 }
    },
    {
      id: "WP-060", title: "A-Check",
      aircraft: { id: "JA862J", registration: "JA862J", type: "B767-300F", operator: "JAL Cargo" },
      status: "ON TRACK", progress: 15, startDate: "2024-03-08", plannedEndDate: "Mar 18", location: "Haneda", type: "A-Check", aog: false,
      daysRemaining: 8,
      tasks: { total: 200, completed: 30, open: 170, nr: 1 }
    }
  ] as WorkPackage[],
  contracts: [
    {
      id: "ANA-Q1-2026", name: "ANA Heavy Maintenance Q1", customer: "ANA Group",
      contractLines: [
        {
          id: "CL-AIRFRAME", name: "Airframe Structural Work",
          rules: [
            { id: "CR-001", name: "Labor Cap", type: "Resource", capType: "Free Quantity Cap", groupingLevel: "Work Package", unit: "hours", total: 4500, consumed: 3060 },
            { id: "CR-002", name: "Material Cap", type: "Material", capType: "Free Price Cap", groupingLevel: "Work Package", unit: "JPY", total: 30000000, consumed: 20400000 }
          ]
        },
        {
          id: "Line 3", name: "Mixed Coverage",
          rules: [
            { id: "CR-003", name: "Labor", type: "Resource", capType: "Free Quantity Cap", groupingLevel: "Work Package", unit: "JPY", total: 50000000, consumed: 0 },
            { id: "CR-004", name: "Materials", type: "Material", capType: "Free Price Cap", groupingLevel: "Non-Routine", unit: "JPY", total: 30000000, consumed: 0 }
          ]
        }
      ]
    },
    {
      id: "Peach-DCheck", name: "Peach D-Check Program", customer: "Peach Aviation",
      contractLines: [
        {
          id: "CL-AIRFRAME", name: "Airframe Structural Work",
          rules: [
            { id: "CR-001", name: "Labor Cap", type: "Resource", capType: "Free Quantity Cap", groupingLevel: "Work Package", unit: "hours", total: 1800, consumed: 756 },
            { id: "CR-002", name: "Material Cap", type: "Material", capType: "Free Price Cap", groupingLevel: "Work Package", unit: "JPY", total: 12000000, consumed: 5040000 }
          ]
        }
      ]
    },
    {
      id: "Skymark-AChk", name: "Skymark A-Check Program", customer: "Skymark Airlines",
      contractLines: [
        {
          id: "CL-AIRFRAME", name: "Airframe Structural Work",
          rules: [
            { id: "CR-001", name: "Labor Cap", type: "Resource", capType: "Free Quantity Cap", groupingLevel: "Work Package", unit: "hours", total: 950, consumed: 522 },
            { id: "CR-002", name: "Material Cap", type: "Material", capType: "Free Price Cap", groupingLevel: "Work Package", unit: "JPY", total: 6000000, consumed: 3300000 }
          ]
        }
      ]
    }
  ] as Contract[],
  nonRoutines: [
    { id: "NR-204", workPackageId: "WP-045", foundDuring: "TSK-442-01", description: "Hydraulic leak", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-001", estimatedCost: 340000, capExceededAmount: 120000, estimatedLaborImpact: 6, scheduleImpactDays: 1, scheduledEndDate: "2024-10-30", executionStatus: "In Work", approvalStatus: "Pending", approvalType: "Quantity Cap Exceeded", raisedDate: "2024-10-27", aircraftId: "JA804A" },
    { id: "NR-7722", workPackageId: "WP-045", foundDuring: "TSK-442-02", description: "Skin Corrosion Findings", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-001", estimatedCost: 150000, capExceededAmount: 45000, estimatedLaborImpact: 3, scheduleImpactDays: 0, scheduledEndDate: "2024-10-30", executionStatus: "In Work", approvalStatus: "Approved", approvalType: "Quantity Cap Exceeded", raisedDate: "2024-10-28", aircraftId: "JA804A" },
    { id: "NR-7723", workPackageId: "WP-049", foundDuring: "TSK-111-01", description: "Wiring Damage", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-002", estimatedCost: 50000, capExceededAmount: 12000, estimatedLaborImpact: 2, scheduleImpactDays: 0, scheduledEndDate: "2024-11-01", executionStatus: "Open", approvalStatus: "Pending", approvalType: "Material Cap Exceedance", partDetails: { name: "Wiring Harness", number: "WH-221", qty: 2 }, raisedDate: "2024-10-29", aircraftId: "JA52AN" },
    { id: "NR-7724", workPackageId: "WP-049", foundDuring: "TSK-111-02", description: "Panel Crack", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-002", estimatedCost: 80000, capExceededAmount: 25000, estimatedLaborImpact: 4, scheduleImpactDays: 0, scheduledEndDate: "2024-11-02", executionStatus: "In Work", approvalStatus: "Approved", approvalType: "Material Cap Exceedance", partDetails: { name: "Access Panel", number: "AP-332", qty: 1 }, raisedDate: "2024-10-29", aircraftId: "JA52AN" },
    
    { id: "NR-7725", workPackageId: "WP-046", foundDuring: "TSK-222-01", description: "Engine Mount Bolt Replacement", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-002", estimatedCost: 120000, capExceededAmount: 15000, estimatedLaborImpact: 2, scheduleImpactDays: 0, scheduledEndDate: "2024-10-29", executionStatus: "In Work", approvalStatus: "Approved", approvalType: "Material Cap Exceedance", partDetails: { name: "Engine Mount Bolt", number: "EMB-100", qty: 8 }, raisedDate: "2024-10-26", aircraftId: "JA804P" },
    { id: "NR-7726", workPackageId: "WP-046", foundDuring: "TSK-222-02", description: "Landing Gear Wear", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-002", estimatedCost: 450000, capExceededAmount: 30000, estimatedLaborImpact: 8, scheduleImpactDays: 1, scheduledEndDate: "2024-10-30", executionStatus: "Open", approvalStatus: "Pending", approvalType: "Quantity Cap Exceeded", raisedDate: "2024-10-27", aircraftId: "JA804P" },
    { id: "NR-7727", workPackageId: "WP-050", foundDuring: "TSK-333-01", description: "Avionics Display Fault", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-001", estimatedCost: 200000, capExceededAmount: 40000, estimatedLaborImpact: 4, scheduleImpactDays: 0, scheduledEndDate: "2024-11-05", executionStatus: "Open", approvalStatus: "Pending", approvalType: "Material Cap Exceedance", partDetails: { name: "Avionics Display", number: "AD-554", qty: 1 }, raisedDate: "2024-10-28", aircraftId: "JA805P" },
    { id: "NR-7728", workPackageId: "WP-050", foundDuring: "TSK-333-02", description: "Cabin Seat Repair", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-001", estimatedCost: 30000, capExceededAmount: 8000, estimatedLaborImpact: 1, scheduleImpactDays: 0, scheduledEndDate: "2024-11-06", executionStatus: "In Work", approvalStatus: "Approved", approvalType: "Quantity Cap Exceeded", raisedDate: "2024-10-29", aircraftId: "JA805P" },

    { id: "NR-7729", workPackageId: "WP-047", foundDuring: "TSK-444-01", description: "Overhead bin latch mechanism broken", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-001", estimatedCost: 45000, capExceededAmount: 15000, estimatedLaborImpact: 1.5, scheduleImpactDays: 0, scheduledEndDate: "2024-10-31", executionStatus: "Open", approvalStatus: "Pending", approvalType: "Material Cap Exceedance", partDetails: { name: "Overhead Bin Latch", number: "OBL-887", qty: 3 }, raisedDate: "2024-10-28", aircraftId: "JA01S" },
    { id: "NR-7730", workPackageId: "WP-047", foundDuring: "TSK-444-02", description: "Carpet Replacement", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-001", estimatedCost: 15000, capExceededAmount: 5000, estimatedLaborImpact: 2, scheduleImpactDays: 0, scheduledEndDate: "2024-11-01", executionStatus: "In Work", approvalStatus: "Approved", approvalType: "Quantity Cap Exceeded", raisedDate: "2024-10-29", aircraftId: "JA01S" },
    { id: "NR-7731", workPackageId: "WP-051", foundDuring: "TSK-555-01", description: "Winglet Scuff", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-002", estimatedCost: 90000, capExceededAmount: 35000, estimatedLaborImpact: 3, scheduleImpactDays: 0, scheduledEndDate: "2024-11-02", executionStatus: "Open", approvalStatus: "Pending", approvalType: "Quantity Cap Exceeded", raisedDate: "2024-10-30", aircraftId: "JA02S" },
    { id: "NR-7732", workPackageId: "WP-051", foundDuring: "TSK-555-02", description: "Cargo Door Seal", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-002", estimatedCost: 110000, capExceededAmount: 45000, estimatedLaborImpact: 4, scheduleImpactDays: 0, scheduledEndDate: "2024-11-03", executionStatus: "In Work", approvalStatus: "Approved", approvalType: "Material Cap Exceedance", partDetails: { name: "Cargo Door Seal", number: "CDS-992", qty: 1 }, raisedDate: "2024-10-31", aircraftId: "JA02S" }
  ] as NonRoutine[],
  actionItems: [
    { id: "ACT-001", type: "NR Approval", aircraftId: "JA804A", workPackageId: "WP-045", dueDate: "2026-03-10", priority: "High", status: "Pending", relatedItemId: "NR-204" },
    { id: "ACT-002", type: "Invoice Validation", aircraftId: "JA01S", workPackageId: "WP-047", dueDate: "2026-03-11", priority: "Medium", status: "Pending", relatedItemId: "INV-SKY-047" },
    { id: "ACT-003", type: "Cap Alert Review", aircraftId: "JA804A", workPackageId: "WP-045", dueDate: "2026-03-12", priority: "High", status: "Pending", relatedItemId: "CAP-001" },
    { id: "ACT-004", type: "NR Approval", aircraftId: "JA804P", workPackageId: "WP-046", dueDate: "2026-03-13", priority: "Low", status: "Pending", relatedItemId: "NR-7726" },
    { id: "ACT-005", type: "Schedule Delay Approval", aircraftId: "JA861J", workPackageId: "WP-052", dueDate: "2026-03-10", priority: "High", status: "Pending", relatedItemId: "DLY-001" }
  ] as any[],
  alerts: [
    { id: "ALR-001", type: "Schedule Delay", aircraftId: "JA861J", workPackageId: "WP-052", message: "Aircraft cargo door repair causing 2 day schedule delay.", severity: "Critical", timestamp: "2026-03-09T08:00:00Z" },
    { id: "ALR-002", type: "Cap Limit", aircraftId: "JA804A", workPackageId: "WP-045", message: "Material cap utilization has reached 85% for Airframe Structural Work.", severity: "Warning", timestamp: "2026-03-08T14:30:00Z" },
    { id: "ALR-003", type: "New NR", aircraftId: "JA804P", workPackageId: "WP-046", message: "High cost NR-7726 generated for Landing Gear Wear.", severity: "Warning", timestamp: "2026-03-09T09:15:00Z" }
  ] as Alert[],
  activityFeed: [] as ActivityEvent[],
  invoices: [
    { id: "INV-1099", aircraftId: "JA804A", title: "Monthly Maintenance", amount: 42000000, status: "PENDING APPROVAL", dueDate: "2026-03-13", laborAmount: 30000000, materialAmount: 10000000, nrAmount: 2000000 },
    { id: "INV-ANA-045", aircraftId: "JA804A", title: "C-Check", amount: 80000000, status: "PENDING APPROVAL", dueDate: "2026-03-30", laborAmount: 50000000, materialAmount: 25000000, nrAmount: 5000000 },
    { id: "INV-ANA-049", aircraftId: "JA52AN", title: "A-Check", amount: 40000000, status: "PENDING APPROVAL", dueDate: "2026-04-05", laborAmount: 25000000, materialAmount: 10000000, nrAmount: 5000000 },
    { id: "INV-PCH-046", aircraftId: "JA804P", title: "D-Check", amount: 150000000, status: "PENDING APPROVAL", dueDate: "2026-03-25", laborAmount: 90000000, materialAmount: 50000000, nrAmount: 10000000 },
    { id: "INV-PCH-050", aircraftId: "JA805P", title: "C-Check", amount: 60000000, status: "PENDING APPROVAL", dueDate: "2026-04-12", laborAmount: 40000000, materialAmount: 15000000, nrAmount: 5000000 },
    { id: "INV-SKY-047", aircraftId: "JA01S", title: "A-Check", amount: 35000000, status: "PENDING APPROVAL", dueDate: "2026-04-01", laborAmount: 20000000, materialAmount: 10000000, nrAmount: 5000000 },
    { id: "INV-SKY-051", aircraftId: "JA02S", title: "C-Check", amount: 75000000, status: "PENDING APPROVAL", dueDate: "2026-04-10", laborAmount: 45000000, materialAmount: 25000000, nrAmount: 5000000 }
  ] as Invoice[],
  customerMaterials: [
    { aircraftId: "JA804A", workPackageId: "WP-045", part: "Hydraulic Pump", partNumber: "HP-44721", qty: 1, status: "Pending" },
    { aircraftId: "JA804P", workPackageId: "WP-046", part: "Cabin Air Filter", partNumber: "CAF-2201", qty: 4, status: "Received" },
    { aircraftId: "JA01S", workPackageId: "WP-047", part: "Brake Wear Indicator", partNumber: "BWI-8821", qty: 2, status: "Pending" },
    { aircraftId: "JA804A", workPackageId: "WP-045", part: "Landing Gear Actuator", partNumber: "LGA-992", qty: 1, status: "Received" },
    { aircraftId: "JA804P", workPackageId: "WP-046", part: "Engine Mount Bolt", partNumber: "EMB-100", qty: 8, status: "Pending" }
  ],
  customerInventory: [
    { customer: "ANA Group", warehouse: "Naha", part: "Hydraulic Pump", partNumber: "HP-44721", qty: 2, reservedAircraft: "JA804A" },
    { customer: "ANA Group", warehouse: "Haneda", part: "Wiring Harness", partNumber: "WH-221", qty: 5, reservedAircraft: "JA52AN" },
    { customer: "Peach Aviation", warehouse: "Osaka", part: "Cabin Filter", partNumber: "CAF-2201", qty: 10, reservedAircraft: "JA804P" },
    { customer: "Peach Aviation", warehouse: "Kansai", part: "Avionics Display", partNumber: "AD-554", qty: 1, reservedAircraft: "JA805P" },
    { customer: "Skymark Airlines", warehouse: "Haneda", part: "Brake Wear Indicator", partNumber: "BWI-8821", qty: 6, reservedAircraft: "JA01S" },
    { customer: "Skymark Airlines", warehouse: "Naha", part: "Cargo Door Seal", partNumber: "CDS-992", qty: 3, reservedAircraft: "JA02S" }
  ],
  removedParts: [
    { aircraftId: "JA804A", workPackageId: "WP-045", part: "Hydraulic Pump", serialNumber: "SN-88921", removalDate: "2026-03-10" },
    { aircraftId: "JA52AN", workPackageId: "WP-049", part: "Wiring Harness", serialNumber: "SN-11223", removalDate: "2026-03-11" },
    { aircraftId: "JA804P", workPackageId: "WP-046", part: "Brake Assembly", serialNumber: "SN-55210", removalDate: "2026-03-09" },
    { aircraftId: "JA805P", workPackageId: "WP-050", part: "Cabin Seat", serialNumber: "SN-7732", removalDate: "2026-03-12" },
    { aircraftId: "JA01S", workPackageId: "WP-047", part: "Overhead Bin Latch", serialNumber: "SN-9988", removalDate: "2026-03-10" },
    { aircraftId: "JA02S", workPackageId: "WP-051", part: "Cargo Door Seal", serialNumber: "SN-4433", removalDate: "2026-03-11" }
  ]
};
