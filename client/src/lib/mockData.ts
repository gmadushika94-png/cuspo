import { LucideIcon, Plane, Wrench, AlertTriangle, CheckCircle2, Clock, FileText, Users, Settings, Package, BarChart3, LayoutDashboard, ClipboardList } from "lucide-react";

export type Status = 'On Track' | 'At Risk' | 'Delayed' | 'Completed' | 'In Progress';

export interface Aircraft {
  id: string;
  registration: string;
  type: string;
  operator: string;
  msn: string;
}

export interface Phase {
  name: string;
  status: 'Completed' | 'In Progress' | 'Pending';
  health: 'Green' | 'Yellow' | 'Red';
  plannedDates: string;
  actualProgress: number;
}

export interface WorkPackage {
  id: string;
  title: string;
  aircraft: Aircraft;
  status: Status;
  progress: number;
  startDate: string;
  plannedRedelivery: string;
  location: string;
  type: string; 
  currentPhase: string;
  redeliveryReadiness: number;
  tasks: {
    total: number;
    completed: number;
    open: number;
    nr: number; 
  };
  phases: Phase[];
}

export interface ContractLine {
  id: string;
  name: string;
  grouping: 'Work Package' | 'Task' | 'Non-Routine';
  resourceCap: { used: number; total: number; unit: string };
  materialCap: { used: number; total: number };
}

export interface Contract {
  id: string;
  customer: string;
  contractLines: ContractLine[];
}

export interface NonRoutine {
  id: string;
  taskRef: string;
  description: string;
  contractLineId: string;
  estimatedCost: number;
  capImpact: number; // Percentage
  status: 'Pending Approval' | 'Approved' | 'Rejected' | 'Open' | 'Closed';
  raisedDate: string;
  aircraftId: string;
  workPackageId: string;
}

export interface ActionItem {
  id: string;
  type: 'NR Approval' | 'Clarification Request' | 'Cost Approval';
  aircraftId: string;
  workPackageId: string;
  dueDate: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'Completed';
  relatedItemId?: string;
}

export interface Alert {
  id: string;
  type: 'New NR' | 'Schedule Delay' | 'Cap Limit' | 'Approval Overdue';
  aircraftId: string;
  workPackageId: string;
  message: string;
  severity: 'Critical' | 'Warning' | 'Info';
  timestamp: string;
}

export interface ActivityEvent {
  id: string;
  message: string;
  type: 'NR Raised' | 'NR Approved' | 'Phase Completed' | 'Cap Updated';
  timestamp: string;
}

// Mock Data Store - JAL Specific
export const MOCK_DATA = {
  healthSnapshot: {
    scheduleStatus: 'On Track',
    nrVolume: 'Medium',
    capUsageRisk: 'Low'
  },
  activeWorkPackages: [
    {
      id: "JAL-WP-045",
      title: "Heavy Maintenance Visit",
      aircraft: {
        id: "AC-001",
        registration: "JA789",
        type: "Boeing 787-9",
        operator: "Japan Airlines",
        msn: "34521"
      },
      status: "On Track" as Status,
      progress: 78,
      startDate: "2024-10-15",
      plannedRedelivery: "2024-11-20",
      location: "C-Check SGN",
      type: "C-Check",
      currentPhase: "Repair",
      redeliveryReadiness: 82,
      tasks: { total: 1240, completed: 967, open: 273, nr: 45 },
      phases: [
        { name: 'Aircraft Induction', status: 'Completed', health: 'Green', plannedDates: 'Oct 15 - Oct 16', actualProgress: 100 },
        { name: 'Disassembly', status: 'Completed', health: 'Green', plannedDates: 'Oct 17 - Oct 19', actualProgress: 100 },
        { name: 'Inspection', status: 'Completed', health: 'Green', plannedDates: 'Oct 20 - Oct 28', actualProgress: 100 },
        { name: 'Repair', status: 'In Progress', health: 'Green', plannedDates: 'Oct 29 - Nov 10', actualProgress: 75 },
        { name: 'Reassembly', status: 'Pending', health: 'Green', plannedDates: 'Nov 11 - Nov 15', actualProgress: 0 },
        { name: 'Testing', status: 'Pending', health: 'Green', plannedDates: 'Nov 16 - Nov 18', actualProgress: 0 },
        { name: 'Redelivery', status: 'Pending', health: 'Green', plannedDates: 'Nov 19 - Nov 20', actualProgress: 0 },
      ]
    },
    {
      id: "JAL-WP-046",
      title: "Landing Gear Replacement",
      aircraft: {
        id: "AC-002",
        registration: "JA890",
        type: "Boeing 777",
        operator: "Japan Airlines",
        msn: "04421"
      },
      status: "On Track" as Status,
      progress: 45,
      startDate: "2024-10-25",
      plannedRedelivery: "2024-11-05",
      location: "NRT Base",
      type: "Gear Change",
      currentPhase: "Disassembly",
      redeliveryReadiness: 90,
      tasks: { total: 180, completed: 81, open: 99, nr: 2 },
      phases: [
        { name: 'Aircraft Induction', status: 'Completed', health: 'Green', plannedDates: 'Oct 25', actualProgress: 100 },
        { name: 'Disassembly', status: 'In Progress', health: 'Green', plannedDates: 'Oct 26 - Oct 28', actualProgress: 40 },
        { name: 'Inspection', status: 'Pending', health: 'Green', plannedDates: 'Oct 29 - Oct 30', actualProgress: 0 },
        { name: 'Repair', status: 'Pending', health: 'Green', plannedDates: 'Oct 31 - Nov 02', actualProgress: 0 },
        { name: 'Reassembly', status: 'Pending', health: 'Green', plannedDates: 'Nov 03 - Nov 04', actualProgress: 0 },
        { name: 'Testing', status: 'Pending', health: 'Green', plannedDates: 'Nov 04', actualProgress: 0 },
        { name: 'Redelivery', status: 'Pending', health: 'Green', plannedDates: 'Nov 05', actualProgress: 0 },
      ]
    },
    {
      id: "JAL-WP-047",
      title: "Satcom Installation Mod",
      aircraft: {
        id: "AC-003",
        registration: "JA741",
        type: "Airbus A350",
        operator: "Japan Airlines",
        msn: "66002"
      },
      status: "Delayed" as Status,
      progress: 15,
      startDate: "2024-09-01",
      plannedRedelivery: "2024-10-30",
      location: "HND Base",
      type: "Modifications",
      currentPhase: "Testing",
      redeliveryReadiness: 65,
      tasks: { total: 320, completed: 48, open: 272, nr: 12 },
      phases: [
        { name: 'Aircraft Induction', status: 'Completed', health: 'Green', plannedDates: 'Sep 01', actualProgress: 100 },
        { name: 'Disassembly', status: 'Completed', health: 'Green', plannedDates: 'Sep 02 - Sep 05', actualProgress: 100 },
        { name: 'Inspection', status: 'Completed', health: 'Green', plannedDates: 'Sep 06 - Sep 10', actualProgress: 100 },
        { name: 'Repair', status: 'Completed', health: 'Green', plannedDates: 'Sep 11 - Oct 15', actualProgress: 100 },
        { name: 'Reassembly', status: 'Completed', health: 'Green', plannedDates: 'Oct 16 - Oct 25', actualProgress: 100 },
        { name: 'Testing', status: 'In Progress', health: 'Red', plannedDates: 'Oct 26 - Oct 28', actualProgress: 50 },
        { name: 'Redelivery', status: 'Pending', health: 'Yellow', plannedDates: 'Oct 29 - Oct 30', actualProgress: 0 },
      ]
    }
  ] as WorkPackage[],
  contracts: [
    {
      id: "JAL-Framework-2026",
      customer: "Japan Airlines",
      contractLines: [
        {
          id: "CL-AIRFRAME",
          name: "Airframe Base Maintenance",
          grouping: "Work Package",
          resourceCap: { used: 3060000, total: 4500000, unit: "hrs" }, 
          materialCap: { used: 25000000, total: 50000000 } 
        },
        {
          id: "CL-CABIN",
          name: "Cabin Modifications",
          grouping: "Task",
          resourceCap: { used: 85, total: 100, unit: "hrs" }, 
          materialCap: { used: 12000000, total: 15000000 } 
        },
        {
          id: "CL-LANDINGGEAR",
          name: "Landing Gear Services",
          grouping: "Non-Routine",
          resourceCap: { used: 48, total: 50, unit: "hrs" }, 
          materialCap: { used: 4500000, total: 5000000 } 
        }
      ]
    }
  ] as Contract[],
  nonRoutines: [
    {
      id: "NR-7721",
      taskRef: "TSK-442-01",
      description: "Skin Corrosion Findings on L/H wing root.",
      contractLineId: "CL-AIRFRAME",
      estimatedCost: 1850000,
      capImpact: 25,
      status: "Pending Approval",
      raisedDate: "2024-10-27",
      aircraftId: "AC-001",
      workPackageId: "JAL-WP-045"
    },
    {
      id: "NR-7722",
      taskRef: "TSK-881-04",
      description: "Engine Mount Bolt Replacement",
      contractLineId: "CL-AIRFRAME",
      estimatedCost: 125000,
      capImpact: 2,
      status: "Approved",
      raisedDate: "2024-10-26",
      aircraftId: "AC-002",
      workPackageId: "JAL-WP-046"
    },
    {
      id: "NR-7725",
      taskRef: "TSK-112-99",
      description: "Overhead bin latch mechanism broken",
      contractLineId: "CL-CABIN",
      estimatedCost: 450000,
      capImpact: 21,
      status: "Pending Approval",
      raisedDate: "2024-10-28",
      aircraftId: "AC-003",
      workPackageId: "JAL-WP-047"
    }
  ] as NonRoutine[],
  actionItems: [
    {
      id: "ACT-001",
      type: "NR Approval",
      aircraftId: "AC-001",
      workPackageId: "JAL-WP-045",
      dueDate: "2024-10-29",
      priority: "High",
      status: "Pending",
      relatedItemId: "NR-7721"
    },
    {
      id: "ACT-002",
      type: "Clarification Request",
      aircraftId: "AC-003",
      workPackageId: "JAL-WP-047",
      dueDate: "2024-10-30",
      priority: "Medium",
      status: "Pending"
    },
    {
      id: "ACT-004",
      type: "NR Approval",
      aircraftId: "AC-003",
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
      aircraftId: "AC-002",
      workPackageId: "JAL-WP-046",
      message: "JA890 NR approved",
      severity: "Info",
      timestamp: "1h ago"
    },
    {
      id: "AL-02",
      type: "Schedule Delay",
      aircraftId: "AC-003",
      workPackageId: "JAL-WP-047",
      message: "JA741 Parts delay 12h",
      severity: "Warning",
      timestamp: "3h ago"
    },
    {
      id: "AL-03",
      type: "Cap Limit",
      aircraftId: "AC-002",
      workPackageId: "JAL-WP-046",
      message: "CL-LANDINGGEAR labor cap nearing limit (96%)",
      severity: "Warning",
      timestamp: "5h ago"
    }
  ] as Alert[],
  activityFeed: [
    { id: "ACTF-1", type: "NR Raised", message: "NR-7725 raised for JA741 Overhead bin", timestamp: "1h ago" },
    { id: "ACTF-2", type: "NR Approved", message: "JA890 Engine Mount Bolt Replacement approved", timestamp: "3h ago" },
    { id: "ACTF-3", type: "Phase Completed", message: "JA789 completed Inspection phase", timestamp: "Yesterday" },
    { id: "ACTF-4", type: "Cap Updated", message: "Labor cap usage for CL-AIRFRAME updated (+¥1M)", timestamp: "Yesterday" }
  ] as ActivityEvent[]
};