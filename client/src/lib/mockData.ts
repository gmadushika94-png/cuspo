import { LucideIcon, Plane, Wrench, AlertTriangle, CheckCircle2, Clock, FileText, Users, Settings, Package, BarChart3, LayoutDashboard } from "lucide-react";

export type Status = 'On Track' | 'Delayed' | 'Critical' | 'Completed' | 'Pending Approval' | 'In Progress';

export interface Aircraft {
  id: string;
  registration: string;
  type: string;
  operator: string;
  msn: string;
}

export interface WorkPackage {
  id: string;
  title: string;
  aircraft: Aircraft;
  status: Status;
  progress: number;
  startDate: string;
  endDate: string;
  location: string;
  type: string; // Changed from strict union to string to avoid simple typing errors with mock data for now
  tasks: {
    total: number;
    completed: number;
    open: number;
    nr: number; // Non-routines
  };
}

export interface ActionItem {
  id: string;
  type: 'Approval' | 'Clarification' | 'Deferral';
  title: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'Approved' | 'Rejected';
  dueDate: string;
  workPackageId: string;
  costImpact?: number;
}

export interface Alert {
  id: string;
  type: 'Schedule' | 'Cost' | 'Material' | 'Contract';
  message: string;
  severity: 'Critical' | 'Warning' | 'Info';
  timestamp: string;
}

// Mock Data Store
export const MOCK_DATA = {
  activeWorkPackages: [
    {
      id: "WP-2024-001",
      title: "Heavy Maintenance Visit (C-Check)",
      aircraft: {
        id: "AC-001",
        registration: "N8842Q",
        type: "Boeing 737-800",
        operator: "SkyLine Airways",
        msn: "32901"
      },
      status: "In Progress" as Status,
      progress: 42,
      startDate: "2024-10-15",
      endDate: "2024-11-20",
      location: "Hangar 3 - MAMI",
      type: "C-Check",
      tasks: {
        total: 1240,
        completed: 520,
        open: 720,
        nr: 45
      }
    },
    {
      id: "WP-2024-005",
      title: "Landing Gear Replacement",
      aircraft: {
        id: "AC-002",
        registration: "N9921X",
        type: "Airbus A320",
        operator: "SkyLine Airways",
        msn: "04421"
      },
      status: "On Track" as Status,
      progress: 15,
      startDate: "2024-10-25",
      endDate: "2024-11-05",
      location: "Hangar 1 - JFK",
      type: "Gear Change",
      tasks: {
        total: 180,
        completed: 27,
        open: 153,
        nr: 2
      }
    },
    {
      id: "WP-2024-012",
      title: "Satcom Installation Mod",
      aircraft: {
        id: "AC-003",
        registration: "N7712Z",
        type: "Boeing 787-9",
        operator: "SkyLine Airways",
        msn: "66002"
      },
      status: "Delayed" as Status,
      progress: 85,
      startDate: "2024-09-01",
      endDate: "2024-10-30",
      location: "Hangar 5 - LAX",
      type: "Modifications",
      tasks: {
        total: 320,
        completed: 272,
        open: 48,
        nr: 12
      }
    }
  ] as WorkPackage[],
  actionItems: [
    {
      id: "ACT-001",
      type: "Approval",
      title: "NR-7721: Skin Corrosion Findings",
      description: "Excessive corrosion found on L/H wing root. Requires doubler repair exceeding standard allowance.",
      priority: "High",
      status: "Pending",
      dueDate: "2024-10-29",
      workPackageId: "WP-2024-001",
      costImpact: 12500
    },
    {
      id: "ACT-002",
      type: "Clarification",
      title: "Clarify Wiring Diagram Discrepancy",
      description: "Discrepancy between AMM and physical wiring on IFE system row 12.",
      priority: "Medium",
      status: "Pending",
      dueDate: "2024-10-30",
      workPackageId: "WP-2024-012"
    },
    {
      id: "ACT-003",
      type: "Approval",
      title: "Engine Mount Bolt Replacement",
      description: "Bolts found with minor pitting. Recommended replacement.",
      priority: "Low",
      status: "Approved",
      dueDate: "2024-10-27",
      workPackageId: "WP-2024-005",
      costImpact: 850
    }
  ] as ActionItem[],
  alerts: [
    {
      id: "AL-01",
      type: "Schedule",
      message: "WP-2024-012 is trending 3 days behind schedule due to material shortage.",
      severity: "Warning",
      timestamp: "2h ago"
    },
    {
      id: "AL-02",
      type: "Cost",
      message: "C-Check Contract Cap reached 85% utilization.",
      severity: "Info",
      timestamp: "5h ago"
    },
    {
      id: "AL-03",
      type: "Material",
      message: "Critical: Main Landing Gear Seal Kit (PN: 772-112-99) on backorder.",
      severity: "Critical",
      timestamp: "1d ago"
    }
  ] as Alert[]
};
