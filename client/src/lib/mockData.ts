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
  estimatedLaborImpact: number;
  scheduleImpactDays: number;
  scheduledEndDate: string;
  executionStatus: 'Open' | 'In Work' | 'Closed';
  approvalStatus: 'Pending' | 'Approved' | 'Rejected';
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
    stats: { wp: 3, aog: 1, invoices: '¥156M', contract: '¥450M', ac: 73 },
    fleet: [
      {reg: 'JA804A', type: 'B787-9', check: 'C-Check', status: 'IN WORK', progress: 82, loc: 'Naha'}
    ]
  },
  {
    id: 'peach', name: 'Peach Aviation',
    stats: { wp: 2, aog: 0, invoices: '¥89M', contract: '¥180M', ac: 34 },
    fleet: [
      {reg: 'JA804P', type: 'A320neo', check: 'D-Check', status: 'IN WORK', progress: 45, loc: 'Osaka'}
    ]
  },
  {
    id: 'skymark', name: 'Skymark Airlines',
    stats: { wp: 1, aog: 0, invoices: '¥45M', contract: '¥120M', ac: 15 },
    fleet: [
      {reg: 'JA01S', type: 'B737-800', check: 'A-Check', status: 'ON TRACK', progress: 95, loc: 'Haneda'}
    ]
  },
  {
    id: 'jal_cargo', name: 'JAL Cargo',
    stats: { wp: 1, aog: 1, invoices: '¥10M', contract: '¥250M', ac: 8 },
    fleet: [
      {reg: 'JA861J', type: 'B767-300F', check: 'Cargo C-Check', status: 'DELAYED', progress: 67, loc: 'Narita'}
    ]
  }
];

// Mock Data Store - JAL Specific (IFS Style)
export const MOCK_DATA = {
  healthSnapshot: {
    wpsInMaintenance: 6,
    wpsDelayed: 1,
    openNRs: 12,
    pendingApprovals: 6
  },
  activeWorkPackages: [
    {
      id: "WP-045", title: "C-Check",
      aircraft: { id: "JA804A", registration: "JA804A", type: "B787-9", operator: "ANA Group" },
      status: "IN WORK", progress: 82, startDate: "2024-02-10", plannedEndDate: "Mar 12", location: "Naha", type: "C-Check", aog: false,
      tasks: { total: 1240, completed: 1016, open: 224, nr: 2 }
    },
    {
      id: "WP-049", title: "A-Check",
      aircraft: { id: "JA52AN", registration: "JA52AN", type: "B737-800", operator: "ANA Group" },
      status: "ON TRACK", progress: 30, startDate: "2024-03-05", plannedEndDate: "Mar 15", location: "Haneda", type: "A-Check", aog: false,
      tasks: { total: 200, completed: 60, open: 140, nr: 2 }
    },
    {
      id: "WP-046", title: "D-Check",
      aircraft: { id: "JA804P", registration: "JA804P", type: "A320neo", operator: "Peach Aviation" },
      status: "IN WORK", progress: 45, startDate: "2024-02-25", plannedEndDate: "Mar 15", location: "Osaka", type: "D-Check", aog: false,
      tasks: { total: 180, completed: 81, open: 99, nr: 2 }
    },
    {
      id: "WP-050", title: "C-Check",
      aircraft: { id: "JA805P", registration: "JA805P", type: "A320neo", operator: "Peach Aviation" },
      status: "ON TRACK", progress: 10, startDate: "2024-03-08", plannedEndDate: "Mar 25", location: "Kansai", type: "C-Check", aog: false,
      tasks: { total: 400, completed: 40, open: 360, nr: 2 }
    },
    {
      id: "WP-047", title: "A-Check",
      aircraft: { id: "JA01S", registration: "JA01S", type: "B737-800", operator: "Skymark Airlines" },
      status: "ON TRACK", progress: 95, startDate: "2024-03-01", plannedEndDate: "Mar 10", location: "Haneda", type: "A-Check", aog: false,
      tasks: { total: 320, completed: 304, open: 16, nr: 2 }
    },
    {
      id: "WP-051", title: "C-Check",
      aircraft: { id: "JA02S", registration: "JA02S", type: "B737-800", operator: "Skymark Airlines" },
      status: "IN WORK", progress: 50, startDate: "2024-02-20", plannedEndDate: "Mar 18", location: "Naha", type: "C-Check", aog: false,
      tasks: { total: 500, completed: 250, open: 250, nr: 2 }
    }
  ] as WorkPackage[],
  contracts: [
    {
      id: "JAL-HMC-2026", name: "JAL Heavy Maintenance Contract 2026-2028", customer: "Japan Airlines",
      contractLines: [
        {
          id: "CL-AIRFRAME", name: "Airframe Structural Work",
          rules: [
            { id: "CR-001", name: "Labor Coverage", type: "Resource", capType: "Free Quantity Cap", groupingLevel: "Work Package", unit: "hours", total: 200, consumed: 154 },
            { id: "CR-002", name: "Material Coverage", type: "Material", capType: "Free Price Cap", groupingLevel: "Work Package", unit: "USD", total: 50000, consumed: 22500 }
          ]
        }
      ]
    }
  ] as Contract[],
  nonRoutines: [
    { id: "NR-7721", workPackageId: "WP-045", foundDuring: "TSK-442-01", description: "Skin Corrosion Findings on L/H wing root.", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-001", estimatedCost: 3400, estimatedLaborImpact: 6, scheduleImpactDays: 1, scheduledEndDate: "2024-10-30", executionStatus: "Open", approvalStatus: "Pending", raisedDate: "2024-10-27", aircraftId: "JA804A" },
    { id: "NR-7722", workPackageId: "WP-045", foundDuring: "TSK-442-02", description: "Hydraulic Leak", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-001", estimatedCost: 1500, estimatedLaborImpact: 3, scheduleImpactDays: 0, scheduledEndDate: "2024-10-30", executionStatus: "In Work", approvalStatus: "Approved", raisedDate: "2024-10-28", aircraftId: "JA804A" },
    { id: "NR-7723", workPackageId: "WP-049", foundDuring: "TSK-111-01", description: "Wiring Damage", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-002", estimatedCost: 500, estimatedLaborImpact: 2, scheduleImpactDays: 0, scheduledEndDate: "2024-11-01", executionStatus: "Open", approvalStatus: "Pending", raisedDate: "2024-10-29", aircraftId: "JA52AN" },
    { id: "NR-7724", workPackageId: "WP-049", foundDuring: "TSK-111-02", description: "Panel Crack", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-002", estimatedCost: 800, estimatedLaborImpact: 4, scheduleImpactDays: 0, scheduledEndDate: "2024-11-02", executionStatus: "In Work", approvalStatus: "Approved", raisedDate: "2024-10-29", aircraftId: "JA52AN" },
    
    { id: "NR-7725", workPackageId: "WP-046", foundDuring: "TSK-222-01", description: "Engine Mount Bolt Replacement", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-002", estimatedCost: 1200, estimatedLaborImpact: 2, scheduleImpactDays: 0, scheduledEndDate: "2024-10-29", executionStatus: "In Work", approvalStatus: "Approved", raisedDate: "2024-10-26", aircraftId: "JA804P" },
    { id: "NR-7726", workPackageId: "WP-046", foundDuring: "TSK-222-02", description: "Landing Gear Wear", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-002", estimatedCost: 4500, estimatedLaborImpact: 8, scheduleImpactDays: 1, scheduledEndDate: "2024-10-30", executionStatus: "Open", approvalStatus: "Pending", raisedDate: "2024-10-27", aircraftId: "JA804P" },
    { id: "NR-7727", workPackageId: "WP-050", foundDuring: "TSK-333-01", description: "Avionics Display Fault", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-001", estimatedCost: 2000, estimatedLaborImpact: 4, scheduleImpactDays: 0, scheduledEndDate: "2024-11-05", executionStatus: "Open", approvalStatus: "Pending", raisedDate: "2024-10-28", aircraftId: "JA805P" },
    { id: "NR-7728", workPackageId: "WP-050", foundDuring: "TSK-333-02", description: "Cabin Seat Repair", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-001", estimatedCost: 300, estimatedLaborImpact: 1, scheduleImpactDays: 0, scheduledEndDate: "2024-11-06", executionStatus: "In Work", approvalStatus: "Approved", raisedDate: "2024-10-29", aircraftId: "JA805P" },

    { id: "NR-7729", workPackageId: "WP-047", foundDuring: "TSK-444-01", description: "Overhead bin latch mechanism broken", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-001", estimatedCost: 450, estimatedLaborImpact: 1.5, scheduleImpactDays: 0, scheduledEndDate: "2024-10-31", executionStatus: "Open", approvalStatus: "Pending", raisedDate: "2024-10-28", aircraftId: "JA01S" },
    { id: "NR-7730", workPackageId: "WP-047", foundDuring: "TSK-444-02", description: "Carpet Replacement", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-001", estimatedCost: 150, estimatedLaborImpact: 2, scheduleImpactDays: 0, scheduledEndDate: "2024-11-01", executionStatus: "In Work", approvalStatus: "Approved", raisedDate: "2024-10-29", aircraftId: "JA01S" },
    { id: "NR-7731", workPackageId: "WP-051", foundDuring: "TSK-555-01", description: "Winglet Scuff", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-002", estimatedCost: 900, estimatedLaborImpact: 3, scheduleImpactDays: 0, scheduledEndDate: "2024-11-02", executionStatus: "Open", approvalStatus: "Pending", raisedDate: "2024-10-30", aircraftId: "JA02S" },
    { id: "NR-7732", workPackageId: "WP-051", foundDuring: "TSK-555-02", description: "Cargo Door Seal", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-002", estimatedCost: 1100, estimatedLaborImpact: 4, scheduleImpactDays: 0, scheduledEndDate: "2024-11-03", executionStatus: "In Work", approvalStatus: "Approved", raisedDate: "2024-10-31", aircraftId: "JA02S" }
  ] as NonRoutine[],
  actionItems: [] as ActionItem[],
  alerts: [] as Alert[],
  activityFeed: [] as ActivityEvent[],
  invoices: [
    { id: "INV-ANA-045", aircraftId: "JA804A", title: "C-Check", amount: 80000000, status: "PENDING APPROVAL", dueDate: "2026-03-30", laborAmount: 50000000, materialAmount: 25000000, nrAmount: 5000000 },
    { id: "INV-ANA-049", aircraftId: "JA52AN", title: "A-Check", amount: 40000000, status: "PENDING APPROVAL", dueDate: "2026-04-05", laborAmount: 25000000, materialAmount: 10000000, nrAmount: 5000000 },
    { id: "INV-PCH-046", aircraftId: "JA804P", title: "D-Check", amount: 150000000, status: "PENDING APPROVAL", dueDate: "2026-03-25", laborAmount: 90000000, materialAmount: 50000000, nrAmount: 10000000 },
    { id: "INV-PCH-050", aircraftId: "JA805P", title: "C-Check", amount: 60000000, status: "PENDING APPROVAL", dueDate: "2026-04-12", laborAmount: 40000000, materialAmount: 15000000, nrAmount: 5000000 },
    { id: "INV-SKY-047", aircraftId: "JA01S", title: "A-Check", amount: 35000000, status: "PENDING APPROVAL", dueDate: "2026-04-01", laborAmount: 20000000, materialAmount: 10000000, nrAmount: 5000000 },
    { id: "INV-SKY-051", aircraftId: "JA02S", title: "C-Check", amount: 75000000, status: "PENDING APPROVAL", dueDate: "2026-04-10", laborAmount: 45000000, materialAmount: 25000000, nrAmount: 5000000 }
  ] as Invoice[]
};
