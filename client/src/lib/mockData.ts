import { LucideIcon, Plane, Wrench, AlertTriangle, CheckCircle2, Clock, FileText, Users, Settings, Package, BarChart3, LayoutDashboard, ClipboardList } from "lucide-react";
import { Customer } from "@/contexts/CustomerContext";

export type WPStatus = 'Committed' | 'In Work' | 'Completed' | 'Closed';

export interface Aircraft {
  id: string; // E.g., JA804A
  registration: string;
  type: string;
  operator: Customer;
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
  customer: Customer;
  value: number; // e.g. 450000000 for ¥450M
  currency: 'JPY' | 'USD';
  utilization: number; // percentage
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
  customer: Customer;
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
  customer: Customer;
}

export interface Alert {
  id: string;
  type: 'New NR' | 'Schedule Delay' | 'Cap Limit' | 'Parts Delay' | 'Tool Issue';
  aircraftId: string;
  workPackageId: string;
  message: string;
  severity: 'Critical' | 'Warning' | 'Info';
  timestamp: string;
  customer: Customer;
}

export interface ActivityEvent {
  id: string;
  message: string;
  type: 'NR Raised' | 'NR Approved' | 'Cap Updated';
  timestamp: string;
  customer: Customer;
}

// Mock Data Store - JAL Specific (IFS Style)
export const MOCK_DATA = {
  customerProfiles: {
    'ANA': {
      fleetCount: 48,
      activeWorkPackages: 5,
      contractValue: 450000000,
      bannerText: "5 Aircraft in Maintenance | ¥1.2B Active Contracts | 3 Critical Alerts"
    },
    'Peach': {
      fleetCount: 15,
      activeWorkPackages: 2,
      contractValue: 180000000,
      bannerText: "2 Aircraft in Maintenance | ¥180M Active Contracts | 1 Critical Alert"
    },
    'Skymark': {
      fleetCount: 22,
      activeWorkPackages: 3,
      contractValue: 210000000,
      bannerText: "3 Aircraft in Maintenance | ¥210M Active Contracts | 2 Critical Alerts"
    },
    'JAL Cargo': {
      fleetCount: 8,
      activeWorkPackages: 1,
      contractValue: 95000000,
      bannerText: "1 Aircraft in Maintenance | ¥95M Active Contracts | 0 Critical Alerts"
    },
    'ZIPAIR': { fleetCount: 6, activeWorkPackages: 1, contractValue: 80000000, bannerText: "1 Aircraft in Maintenance | ¥80M Active Contracts | 0 Alerts" },
    'Air Do': { fleetCount: 12, activeWorkPackages: 0, contractValue: 0, bannerText: "0 Aircraft in Maintenance | ¥0 Active Contracts | 0 Alerts" },
    'STARLUX': { fleetCount: 18, activeWorkPackages: 1, contractValue: 150000000, bannerText: "1 Aircraft in Maintenance | ¥150M Active Contracts | 0 Alerts" },
    'HK Express': { fleetCount: 25, activeWorkPackages: 2, contractValue: 280000000, bannerText: "2 Aircraft in Maintenance | ¥280M Active Contracts | 1 Alert" }
  },
  activeWorkPackages: [
    {
      id: "ANA-WP-804",
      title: "Heavy Maintenance Visit",
      aircraft: {
        id: "JA804A",
        registration: "JA804A",
        type: "Boeing 787-9",
        operator: "ANA"
      },
      status: "In Work" as WPStatus,
      progress: 82,
      startDate: "2024-10-15",
      plannedEndDate: "2024-11-20",
      location: "Naha Base",
      type: "C-Check",
      tasks: { total: 1240, completed: 1016, open: 224, nr: 45 },
      workscope: [
        { barcode: "T40S001ED05", name: "Engine Oil Filter Inspection", status: "COMPLETE", priority: "MEDIUM", start: "2024-10-16", end: "2024-10-16" },
        { barcode: "T40S001ED1A", name: "Landing Gear Functional Check", status: "IN WORK", priority: "HIGH", start: "2024-10-18", end: "2024-10-20" },
      ],
      faults: [],
      materials: [],
      partRemovals: [],
      partInstallations: [],
      laborSummary: [],
      tools: []
    },
    {
      id: "PCH-WP-320",
      title: "Heavy Structural Check",
      aircraft: {
        id: "JA804P",
        registration: "JA804P",
        type: "Airbus A320neo",
        operator: "Peach"
      },
      status: "In Work" as WPStatus,
      progress: 45,
      startDate: "2024-10-25",
      plannedEndDate: "2024-11-25",
      location: "Osaka Base",
      type: "D-Check",
      tasks: { total: 2100, completed: 945, open: 1155, nr: 12 },
    },
    {
      id: "SKY-WP-737",
      title: "Light Maintenance Visit",
      aircraft: {
        id: "JA01S",
        registration: "JA01S",
        type: "Boeing 737-800",
        operator: "Skymark"
      },
      status: "In Work" as WPStatus,
      progress: 95,
      startDate: "2024-11-01",
      plannedEndDate: "2024-11-05",
      location: "Haneda Base",
      type: "A-Check",
      tasks: { total: 180, completed: 171, open: 9, nr: 2 },
    },
    {
      id: "JLC-WP-767",
      title: "Cargo Conversion & Check",
      aircraft: {
        id: "JA861J",
        registration: "JA861J",
        type: "Boeing 767-300F",
        operator: "JAL Cargo"
      },
      status: "In Work" as WPStatus,
      progress: 67,
      startDate: "2024-09-15",
      plannedEndDate: "2024-11-10",
      location: "Naha Base",
      type: "Cargo C-Check",
      tasks: { total: 3400, completed: 2278, open: 1122, nr: 65 },
    }
  ] as WorkPackage[],
  contracts: [
    {
      id: "ANA-Q1-2026",
      name: "ANA-Q1-2026 Contract",
      customer: "ANA",
      value: 450000000,
      currency: "JPY",
      utilization: 68,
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
              consumed: 136
            }
          ]
        }
      ]
    },
    {
      id: "PCH-D-AGR",
      name: "Peach D-Check Agreement",
      customer: "Peach",
      value: 180000000,
      currency: "JPY",
      utilization: 42,
      contractLines: [
        {
          id: "CL-STRUCT",
          name: "Structural Checks",
          rules: [
            {
              id: "CR-002",
              name: "Material Coverage",
              type: "Material",
              capType: "Free Price Cap",
              groupingLevel: "Work Package",
              unit: "JPY",
              total: 5000000,
              consumed: 2100000
            }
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
      contractLineId: "CL-AIRFRAME",
      contractRuleId: "CR-001",
      estimatedCost: 3400,
      estimatedLaborImpact: 6, // hours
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
      workPackageId: "PCH-WP-320",
      foundDuring: "TSK-881-04",
      description: "Engine Mount Bolt Replacement",
      contractLineId: "CL-STRUCT",
      contractRuleId: "CR-002",
      estimatedCost: 1200,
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
    {
      id: "AL-01",
      type: "New NR",
      aircraftId: "JA804A",
      workPackageId: "ANA-WP-804",
      message: "ANA JA804A NR Approved",
      severity: "Info",
      timestamp: "1h ago",
      customer: "ANA"
    },
    {
      id: "AL-02",
      type: "Parts Delay",
      aircraftId: "JA804P",
      workPackageId: "PCH-WP-320",
      message: "Peach Parts Delay – 24h",
      severity: "Warning",
      timestamp: "3h ago",
      customer: "Peach"
    },
    {
      id: "AL-03",
      type: "Tool Issue",
      aircraftId: "JA01S",
      workPackageId: "SKY-WP-737",
      message: "Skymark Tool Availability Issue",
      severity: "Critical",
      timestamp: "5h ago",
      customer: "Skymark"
    }
  ] as Alert[],
  activityFeed: [
    { id: "ACTF-1", type: "NR Raised", message: "NR-7725 raised for Overhead bin", timestamp: "1h ago", customer: "ANA" },
    { id: "ACTF-2", type: "NR Approved", message: "Engine Mount Bolt Replacement approved", timestamp: "3h ago", customer: "Peach" },
    { id: "ACTF-4", type: "Cap Updated", message: "Labor cap consumed for CL-AIRFRAME (+6 hrs)", timestamp: "Yesterday", customer: "ANA" }
  ] as ActivityEvent[]
};