import { WPStatus } from "./types";

export type { WPStatus };

export interface Aircraft {
  id: string; 
  registration: string;
  type: string;
  operator: string;
}

export interface WorkPackage {
  id: string;
  title: string;
  customer: string;
  logo: string;
  aircraft: Aircraft;
  status: WPStatus;
  progress: number;
  startDate: string;
  plannedEndDate: string;
  location: string;
  type: string; 
  tasks: {
    total: number;
    completed: number;
    open: number;
    nr: number; 
  };
  workscope?: any[];
  faults?: any[];
  materials?: any[];
  partRemovals?: any[];
  partInstallations?: any[];
  laborSummary?: any[];
  tools?: any[];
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
  customer: string;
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
  customer: string;
}

export interface Alert {
  id: string;
  type: 'New NR' | 'Schedule Delay' | 'Cap Limit' | 'NR Approval';
  aircraftId: string;
  workPackageId: string;
  message: string;
  severity: 'Critical' | 'Warning' | 'Info';
  timestamp: string;
  customer: string;
}

export interface ActivityEvent {
  id: string;
  message: string;
  type: 'NR Raised' | 'NR Approved' | 'Cap Updated';
  timestamp: string;
  customer: string;
}

export const MOCK_DATA = {
  healthSnapshot: {
    wpsInMaintenance: 5,
    wpsDelayed: 1,
    openNRs: 45,
    pendingApprovals: 2
  },
  activeWorkPackages: [
    {
      id: "ANA-WP-804",
      title: "C-Check",
      customer: "ANA",
      logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/ANA_logo.svg/200px-ANA_logo.svg.png",
      aircraft: {
        id: "JA804A",
        registration: "JA804A",
        type: "Boeing 787-9",
        operator: "All Nippon Airways"
      },
      status: "In Work" as WPStatus,
      progress: 82,
      startDate: "2024-10-15",
      plannedEndDate: "2024-11-20",
      location: "Naha",
      type: "C-Check",
      tasks: { total: 1240, completed: 1016, open: 224, nr: 45 },
      workscope: [
        { barcode: "T40S001ED05", name: "Engine Oil Filter Inspection", status: "COMPLETE", priority: "MEDIUM", start: "2024-10-16", end: "2024-10-16" },
        { barcode: "T40S001ED1A", name: "Landing Gear Functional Check", status: "IN WORK", priority: "HIGH", start: "2024-10-18", end: "2024-10-20" }
      ],
      faults: [], materials: [], partRemovals: [], partInstallations: [], laborSummary: [], tools: []
    },
    {
      id: "PEACH-WP-804",
      title: "D-Check",
      customer: "Peach",
      logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Peach_Aviation_Logo.svg/200px-Peach_Aviation_Logo.svg.png",
      aircraft: {
        id: "JA804P",
        registration: "JA804P",
        type: "Airbus A320neo",
        operator: "Peach Aviation"
      },
      status: "In Work" as WPStatus,
      progress: 45,
      startDate: "2024-10-25",
      plannedEndDate: "2024-11-05",
      location: "Osaka",
      type: "D-Check",
      tasks: { total: 180, completed: 81, open: 99, nr: 2 }
    },
    {
      id: "SKY-WP-01",
      title: "A-Check",
      customer: "Skymark",
      logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Skymark_Airlines_logo.svg/200px-Skymark_Airlines_logo.svg.png",
      aircraft: {
        id: "JA01S",
        registration: "JA01S",
        type: "Boeing 737-800",
        operator: "Skymark Airlines"
      },
      status: "In Work" as WPStatus,
      progress: 95,
      startDate: "2024-09-01",
      plannedEndDate: "2024-10-30",
      location: "Haneda",
      type: "A-Check",
      tasks: { total: 320, completed: 304, open: 16, nr: 12 }
    },
    {
      id: "JALC-WP-861",
      title: "Cargo C-Check",
      customer: "JAL Cargo",
      logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/JAL_logo.svg/200px-JAL_logo.svg.png",
      aircraft: {
        id: "JA861J",
        registration: "JA861J",
        type: "Boeing 767-300F",
        operator: "JAL Cargo"
      },
      status: "In Work" as WPStatus,
      progress: 67,
      startDate: "2024-10-10",
      plannedEndDate: "2024-11-15",
      location: "Narita",
      type: "C-Check",
      tasks: { total: 800, completed: 536, open: 264, nr: 30 }
    }
  ] as WorkPackage[],
  contracts: [
    {
      id: "ANA-Q1-2026",
      name: "ANA-Q1-2026",
      customer: "ANA",
      contractLines: [
        {
          id: "CL-ANA-1",
          name: "Base Maintenance",
          rules: [
            { id: "CR-001", name: "Labor Coverage", type: "Resource", capType: "Free Quantity Cap", groupingLevel: "Work Package", unit: "JPY", total: 450000000, consumed: 306000000 }
          ]
        }
      ]
    },
    {
      id: "PEACH-DCheck",
      name: "Peach-DCheck",
      customer: "Peach",
      contractLines: [
        {
          id: "CL-PEACH-1",
          name: "D-Check Package",
          rules: [
            { id: "CR-002", name: "Labor & Material", type: "Material", capType: "Free Price Cap", groupingLevel: "Work Package", unit: "JPY", total: 180000000, consumed: 75600000 }
          ]
        }
      ]
    },
    {
      id: "SKY-A-2024",
      name: "Skymark Line Maint",
      customer: "Skymark",
      contractLines: [
        {
          id: "CL-SKY-1",
          name: "A-Check Package",
          rules: [
            { id: "CR-003", name: "General Cap", type: "Material", capType: "Free Price Cap", groupingLevel: "Work Package", unit: "JPY", total: 50000000, consumed: 48000000 }
          ]
        }
      ]
    }
  ] as Contract[],
  nonRoutines: [
    {
      id: "NR-7721",
      workPackageId: "ANA-WP-804",
      foundDuring: "TSK-442-01",
      description: "Skin Corrosion Findings on L/H wing root.",
      contractLineId: "CL-ANA-1",
      contractRuleId: "CR-001",
      estimatedCost: 340000,
      estimatedLaborImpact: 6, 
      scheduleImpactDays: 1,
      scheduledEndDate: "2024-10-30",
      executionStatus: "Open",
      approvalStatus: "Pending",
      raisedDate: "2024-10-27",
      aircraftId: "JA804A",
      customer: "ANA"
    },
    {
      id: "NR-7722",
      workPackageId: "PEACH-WP-804",
      foundDuring: "TSK-881-04",
      description: "Engine Mount Bolt Replacement",
      contractLineId: "CL-PEACH-1",
      contractRuleId: "CR-002",
      estimatedCost: 120000,
      estimatedLaborImpact: 2,
      scheduleImpactDays: 0,
      scheduledEndDate: "2024-10-29",
      executionStatus: "In Work",
      approvalStatus: "Approved",
      raisedDate: "2024-10-26",
      aircraftId: "JA804P",
      customer: "Peach"
    }
  ] as NonRoutine[],
  actionItems: [
    {
      id: "ACT-001",
      type: "NR Approval",
      aircraftId: "JA804A",
      workPackageId: "ANA-WP-804",
      dueDate: "2024-10-29",
      priority: "High",
      status: "Pending",
      relatedItemId: "NR-7721",
      customer: "ANA"
    }
  ] as ActionItem[],
  alerts: [
    { id: "AL-01", type: "NR Approval", aircraftId: "JA804A", workPackageId: "ANA-WP-804", message: "ANA JA804A NR Approved", severity: "Info", timestamp: "1h ago", customer: "ANA" },
    { id: "AL-02", type: "Schedule Delay", aircraftId: "JA804P", workPackageId: "PEACH-WP-804", message: "Peach Parts Delay 24h", severity: "Warning", timestamp: "3h ago", customer: "Peach" },
    { id: "AL-03", type: "Cap Limit", aircraftId: "JA01S", workPackageId: "SKY-WP-01", message: "Skymark Cap Nearing Limit", severity: "Warning", timestamp: "5h ago", customer: "Skymark" }
  ] as Alert[],
  activityFeed: [
    { id: "ACTF-1", type: "NR Raised", message: "NR-7725 raised for Overhead bin", timestamp: "1h ago", customer: "ANA" },
    { id: "ACTF-2", type: "NR Approved", message: "Engine Mount Bolt Replacement approved", timestamp: "3h ago", customer: "Peach" },
    { id: "ACTF-4", type: "Cap Updated", message: "Labor cap consumed (+6 hrs)", timestamp: "Yesterday", customer: "Skymark" }
  ] as ActivityEvent[]
};
