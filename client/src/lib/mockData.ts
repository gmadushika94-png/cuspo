import { LucideIcon, Plane, Wrench, AlertTriangle, CheckCircle2, Clock, FileText, Users, Settings, Package, BarChart3, LayoutDashboard, ClipboardList } from "lucide-react";

export type WPStatus = 'Committed' | 'In Work' | 'Completed' | 'Closed';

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
  tasks: {
    total: number;
    completed: number;
    open: number;
    nr: number; 
  };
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
  relatedTask?: string;
  foundDuring: string;
  description: string;
  contractLineId: string;
  contractRuleId: string;
  estimatedCost: number;
  estimatedLaborImpact: number;
  scheduleImpactDays: number;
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

// Mock Data Store - JAL Specific (IFS Style)
export const MOCK_DATA = {
  healthSnapshot: {
    wpsInMaintenance: 3,
    wpsDelayed: 1,
    openNRs: 45,
    pendingApprovals: 2
  },
  activeWorkPackages: [
    {
      id: "JAL-WP-045",
      title: "Heavy Maintenance Visit",
      aircraft: {
        id: "787-9-JAL-0231",
        registration: "JA831J",
        type: "Boeing 787-9",
        operator: "Japan Airlines"
      },
      status: "In Work" as WPStatus,
      progress: 78,
      startDate: "2024-10-15",
      plannedEndDate: "2024-11-20",
      location: "NRT/HNG-02-NRT/NRT-03-BAY-4",
      type: "C-Check",
      tasks: { total: 1240, completed: 967, open: 273, nr: 45 }
    },
    {
      id: "JAL-WP-046",
      title: "Landing Gear Replacement",
      aircraft: {
        id: "777-300ER-JAL-0045",
        registration: "JA745J",
        type: "Boeing 777",
        operator: "Japan Airlines"
      },
      status: "In Work" as WPStatus,
      progress: 45,
      startDate: "2024-10-25",
      plannedEndDate: "2024-11-05",
      location: "HND/HNG-01-HND/HND-01-BAY-2",
      type: "Gear Change",
      tasks: { total: 180, completed: 81, open: 99, nr: 2 }
    },
    {
      id: "JAL-WP-047",
      title: "Satcom Installation Mod",
      aircraft: {
        id: "A350-JAL-1045",
        registration: "JA04XJ",
        type: "Airbus A350",
        operator: "Japan Airlines"
      },
      status: "Committed" as WPStatus,
      progress: 15,
      startDate: "2024-09-01",
      plannedEndDate: "2024-10-30",
      location: "NRT/HNG-01-NRT/NRT-02-BAY-1",
      type: "Modifications",
      tasks: { total: 320, completed: 48, open: 272, nr: 12 }
    }
  ] as WorkPackage[],
  contracts: [
    {
      id: "JAL-HMC-2026",
      name: "JAL Heavy Maintenance Contract 2026-2028",
      customer: "Japan Airlines",
      contractLines: [
        {
          id: "CL-AIRFRAME",
          name: "Airframe Structural Work",
          rules: [
            {
              id: "CR-001",
              name: "Labor Coverage",
              type: "Resource",
              capType: "Free Quantity Cap",
              groupingLevel: "Work Package",
              unit: "hours",
              total: 200,
              consumed: 154
            },
            {
              id: "CR-002",
              name: "Material Coverage",
              type: "Material",
              capType: "Free Price Cap",
              groupingLevel: "Work Package",
              unit: "USD",
              total: 50000,
              consumed: 22500
            }
          ]
        },
        {
          id: "CL-CABIN",
          name: "Cabin Modifications",
          rules: [
            {
              id: "CR-003",
              name: "Seat Repair Labor",
              type: "Resource",
              capType: "Free Quantity Cap",
              groupingLevel: "Task",
              unit: "hours",
              total: 10,
              consumed: 4.5
            }
          ]
        }
      ]
    }
  ] as Contract[],
  nonRoutines: [
    {
      id: "NR-7721",
      workPackageId: "JAL-WP-045",
      relatedTask: "TSK-442-01",
      foundDuring: "Task: TSK-442-01 Wing Inspection",
      description: "Skin Corrosion Findings on L/H wing root.",
      contractLineId: "CL-AIRFRAME",
      contractRuleId: "CR-001",
      estimatedCost: 3400,
      estimatedLaborImpact: 6, // hours
      scheduleImpactDays: 1,
      executionStatus: "Open",
      approvalStatus: "Pending",
      raisedDate: "2024-10-27",
      aircraftId: "787-9-JAL-0231"
    },
    {
      id: "NR-7722",
      workPackageId: "JAL-WP-046",
      relatedTask: "TSK-881-04",
      foundDuring: "Task: TSK-881-04 Engine Mount Removal",
      description: "Engine Mount Bolt Replacement",
      contractLineId: "CL-AIRFRAME",
      contractRuleId: "CR-002",
      estimatedCost: 1200,
      estimatedLaborImpact: 2,
      scheduleImpactDays: 0,
      executionStatus: "In Work",
      approvalStatus: "Approved",
      raisedDate: "2024-10-26",
      aircraftId: "777-300ER-JAL-0045"
    },
    {
      id: "NR-7725",
      workPackageId: "JAL-WP-047",
      foundDuring: "Work Package Walkaround Inspection",
      description: "Overhead bin latch mechanism broken",
      contractLineId: "CL-CABIN",
      contractRuleId: "CR-003",
      estimatedCost: 450,
      estimatedLaborImpact: 1.5,
      scheduleImpactDays: 0,
      executionStatus: "Open",
      approvalStatus: "Pending",
      raisedDate: "2024-10-28",
      aircraftId: "A350-JAL-1045"
    }
  ] as NonRoutine[],
  actionItems: [
    {
      id: "ACT-001",
      type: "NR Approval",
      aircraftId: "787-9-JAL-0231",
      workPackageId: "JAL-WP-045",
      dueDate: "2024-10-29",
      priority: "High",
      status: "Pending",
      relatedItemId: "NR-7721"
    },
    {
      id: "ACT-004",
      type: "NR Approval",
      aircraftId: "A350-JAL-1045",
      workPackageId: "JAL-WP-047",
      dueDate: "2024-10-31",
      priority: "Medium",
      status: "Pending",
      relatedItemId: "NR-7725"
    }
  ] as ActionItem[],
  alerts: [
    {
      id: "AL-01",
      type: "New NR",
      aircraftId: "777-300ER-JAL-0045",
      workPackageId: "JAL-WP-046",
      message: "NR-7722 Approved by customer",
      severity: "Info",
      timestamp: "1h ago"
    },
    {
      id: "AL-02",
      type: "Schedule Delay",
      aircraftId: "A350-JAL-1045",
      workPackageId: "JAL-WP-047",
      message: "Satcom parts delayed, impacting planned end date",
      severity: "Warning",
      timestamp: "3h ago"
    },
    {
      id: "AL-03",
      type: "Cap Limit",
      aircraftId: "787-9-JAL-0231",
      workPackageId: "JAL-WP-045",
      message: "CL-AIRFRAME Labor cap nearing limit (77%)",
      severity: "Warning",
      timestamp: "5h ago"
    }
  ] as Alert[],
  activityFeed: [
    { id: "ACTF-1", type: "NR Raised", message: "NR-7725 raised for Overhead bin", timestamp: "1h ago" },
    { id: "ACTF-2", type: "NR Approved", message: "Engine Mount Bolt Replacement approved", timestamp: "3h ago" },
    { id: "ACTF-4", type: "Cap Updated", message: "Labor cap consumed for CL-AIRFRAME (+6 hrs)", timestamp: "Yesterday" }
  ] as ActivityEvent[]
};