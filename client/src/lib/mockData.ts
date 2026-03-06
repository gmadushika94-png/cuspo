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
  customer?: string;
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

export const AIRLINE_LOGOS = {
  "ANA": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/ANA_logo.svg/200px-ANA_logo.svg.png",
  "JAL": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/JAL_logo.svg/200px-JAL_logo.svg.png",
  "JAL Cargo": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/JAL_logo.svg/200px-JAL_logo.svg.png",
  "Peach": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Peach_Aviation_Logo.svg/200px-Peach_Aviation_Logo.svg.png",
  "Skymark": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Skymark_Airlines_logo.svg/200px-Skymark_Airlines_logo.svg.png",
  "ZIPAIR": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/ZIPAIR_Tokyo_logo.svg/200px-ZIPAIR_Tokyo_logo.svg.png",
  "Air Do": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Air_Do_logo.svg/200px-Air_Do_logo.svg.png",
  "STARLUX": "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/STARLUX_Airlines_logo.svg/200px-STARLUX_Airlines_logo.svg.png",
  "HK Express": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/HK_Express_logo.svg/200px-HK_Express_logo.svg.png"
};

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
      customer: "ANA",
      aircraft: {
        id: "787-9-JA804A",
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
        { barcode: "T40S001ED1B", name: "Hydraulic Pump Replacement", status: "ACTIVE", priority: "HIGH", start: "2024-10-21", end: "2024-10-22" },
        { barcode: "T40S001ED1C", name: "Cabin Oxygen System Inspection", status: "COMPLETE", priority: "LOW", start: "2024-10-17", end: "2024-10-18" },
        { barcode: "T40S001ED1D", name: "Aileron Rigging Check", status: "ACTIVE", priority: "MEDIUM", start: "2024-10-22", end: "2024-10-23" },
        { barcode: "T40S001ED1E", name: "Cargo Door Seal Replacement", status: "IN WORK", priority: "LOW", start: "2024-10-19", end: "2024-10-20" },
        { barcode: "T40S001ED1F", name: "Avionics Cooling Fan Ops Check", status: "ACTIVE", priority: "MEDIUM", start: "2024-10-24", end: "2024-10-24" },
        { barcode: "T40S001ED1H", name: "Wing Leading Edge NDT", status: "COMPLETE", priority: "HIGH", start: "2024-10-16", end: "2024-10-17" }
      ],
      faults: [
        { barcode: "T40S001ED1G", name: "Hydraulic Pressure Fluctuation", system: "29-10", foundDuring: "T40S001ED1B", foundOn: "2024-10-21", status: "OPEN" },
        { barcode: "T40S001ED1J", name: "Fuel Pump Intermittent Failure", system: "28-20", foundDuring: "JAL-WP-045", foundOn: "2024-10-16", status: "IN WORK" },
        { barcode: "T40S001ED1K", name: "Cabin Light Circuit Fault", system: "33-20", foundDuring: "JAL-WP-045", foundOn: "2024-10-17", status: "CLOSED" },
        { barcode: "T40S001ED1L", name: "APU Generator Low Output", system: "49-20", foundDuring: "T40S001ED1A", foundOn: "2024-10-19", status: "OPEN" },
        { barcode: "T40S001ED1M", name: "Brake Temp Sensor Error", system: "32-40", foundDuring: "T40S001ED1A", foundOn: "2024-10-19", status: "OPEN" },
        { barcode: "T40S001ED1N", name: "Oxygen Mask Drop Test Fail", system: "35-20", foundDuring: "T40S001ED1C", foundOn: "2024-10-18", status: "CLOSED" },
        { barcode: "T40S001ED1P", name: "Galley Water Heater Inop", system: "25-30", foundDuring: "JAL-WP-045", foundOn: "2024-10-15", status: "IN WORK" },
        { barcode: "T40S001ED1Q", name: "Nose Radome Delamination", system: "53-10", foundDuring: "JAL-WP-045", foundOn: "2024-10-15", status: "OPEN" }
      ],
      materials: [
        { barcode: "T40S001ED1B", taskName: "Hydraulic Pump Replacement", qty: 1, part: "Hydraulic Filter", serial: "SN-998231", batch: "", reqDate: "2024-10-20" },
        { barcode: "T40S001ED05", taskName: "Engine Oil Filter Inspection", qty: 2, part: "Engine Oil Filter", serial: "", batch: "B-4491-X", reqDate: "2024-10-15" },
        { barcode: "T40S001ED1C", taskName: "Cabin Oxygen System Inspection", qty: 4, part: "Oxygen Cylinder Valve", serial: "OX-7712, OX-7713", batch: "", reqDate: "2024-10-16" },
        { barcode: "T40S001ED1A", taskName: "Landing Gear Functional Check", qty: 8, part: "Brake Wear Indicator", serial: "", batch: "BWI-009-A", reqDate: "2024-10-17" },
        { barcode: "T40S001ED1E", taskName: "Cargo Door Seal Replacement", qty: 1, part: "Door Seal 4M", serial: "", batch: "DS-991", reqDate: "2024-10-18" },
        { barcode: "T40S001ED1F", taskName: "Avionics Cooling Fan Ops Check", qty: 1, part: "Cooling Fan Assy", serial: "FAN-202-B", batch: "", reqDate: "2024-10-23" },
        { barcode: "T40S001ED1H", taskName: "Wing Leading Edge NDT", qty: 5, part: "NDT Coupling Fluid", serial: "", batch: "NDT-L-45", reqDate: "2024-10-15" },
        { barcode: "T40S001ED1D", taskName: "Aileron Rigging Check", qty: 1, part: "Rigging Pin Set", serial: "RP-001-A", batch: "", reqDate: "2024-10-21" }
      ],
      partRemovals: [
        { barcode: "T40S001ED1B", taskName: "Hydraulic Pump Replacement", status: "PENDING", group: "HYD", partName: "Hydraulic Pump Main", partNo: "HP-787-M1", serial: "HP-0091-R", batch: "" },
        { barcode: "T40S001ED05", taskName: "Engine Oil Filter Inspection", status: "COMPLETE", group: "ENG", partName: "Engine Oil Filter", partNo: "EOF-33-21", serial: "", batch: "B-4410-X" },
        { barcode: "T40S001ED1A", taskName: "Landing Gear Functional Check", status: "PENDING", group: "LG", partName: "Brake Assembly", partNo: "BRK-787-R1", serial: "BRK-990-2", batch: "" },
        { barcode: "T40S001ED1F", taskName: "Avionics Cooling Fan Ops Check", status: "IN WORK", group: "ELEC", partName: "Cooling Fan Assy", partNo: "CF-200-A", serial: "FAN-101-A", batch: "" },
        { barcode: "T40S001ED1E", taskName: "Cargo Door Seal Replacement", status: "PENDING", group: "STRUC", partName: "Door Seal Old", partNo: "DS-787-4M", serial: "", batch: "DS-OLD-1" },
        { barcode: "T40S001ED1C", taskName: "Cabin Oxygen System Inspection", status: "COMPLETE", group: "CAB", partName: "Oxygen Cylinder", partNo: "O2-CYL-55", serial: "OX-4412", batch: "" },
        { barcode: "T40S001ED1G", taskName: "Hydraulic Pressure Fluctuation", status: "PENDING", group: "HYD", partName: "Pressure Sensor", partNo: "PS-HYD-01", serial: "SEN-992", batch: "" },
        { barcode: "T40S001ED1K", taskName: "Cabin Light Circuit Fault", status: "COMPLETE", group: "ELEC", partName: "Lighting Ballast", partNo: "L-BAL-00", serial: "BAL-004", batch: "" }
      ],
      partInstallations: [
        { barcode: "T40S001ED1B", taskName: "Hydraulic Pump Replacement", status: "PENDING", sched: "REQ", group: "HYD", partName: "Hydraulic Pump Main", partNo: "HP-787-M1", serial: "HP-1002-N", batch: "" },
        { barcode: "T40S001ED05", taskName: "Engine Oil Filter Inspection", status: "COMPLETE", sched: "NOREQ", group: "ENG", partName: "Engine Oil Filter", partNo: "EOF-33-21", serial: "", batch: "B-4491-X" },
        { barcode: "T40S001ED1A", taskName: "Landing Gear Functional Check", status: "PENDING", sched: "REQ", group: "LG", partName: "Brake Assembly", partNo: "BRK-787-R1", serial: "BRK-995-1", batch: "" },
        { barcode: "T40S001ED1F", taskName: "Avionics Cooling Fan Ops Check", status: "PENDING", sched: "REQ", group: "ELEC", partName: "Cooling Fan Assy", partNo: "CF-200-A", serial: "FAN-202-B", batch: "" },
        { barcode: "T40S001ED1E", taskName: "Cargo Door Seal Replacement", status: "IN WORK", sched: "REQ", group: "STRUC", partName: "Door Seal 4M", partNo: "DS-787-4M", serial: "", batch: "DS-991" },
        { barcode: "T40S001ED1C", taskName: "Cabin Oxygen System Inspection", status: "COMPLETE", sched: "REQ", group: "CAB", partName: "Oxygen Cylinder", partNo: "O2-CYL-55", serial: "OX-7712", batch: "" },
        { barcode: "T40S001ED1G", taskName: "Hydraulic Pressure Fluctuation", status: "PENDING", sched: "REQ", group: "HYD", partName: "Pressure Sensor", partNo: "PS-HYD-01", serial: "SEN-1004", batch: "" },
        { barcode: "T40S001ED1K", taskName: "Cabin Light Circuit Fault", status: "COMPLETE", sched: "NOREQ", group: "ELEC", partName: "Lighting Ballast", partNo: "L-BAL-00", serial: "BAL-008", batch: "" }
      ],
      laborSummary: [
        { skill: "MECH", sched: 850, actual: 640 },
        { skill: "Avionics", sched: 120, actual: 95 },
        { skill: "NDT", sched: 45, actual: 45 },
        { skill: "Sheet Metal", sched: 180, actual: 150 },
        { skill: "Cabin / Interiors", sched: 45, actual: 37 }
      ],
      tools: [
        { taskId: "T40S001ED1B", taskName: "Hydraulic Pump Replacement", group: "GSE", desc: "Ground Support Equipment", tool: "Hydraulic Mule", partNo: "HM-5000", alloc: 4, act: 3.5, checkout: "Checked in", user: "K. Tanaka" },
        { taskId: "T40S001ED05", taskName: "Engine Oil Filter Inspection", group: "Torque Tools", desc: "Calibrated Torque Wrenches", tool: "Torque Wrench 3/8", partNo: "TW-38-C", alloc: 1, act: 0.5, checkout: "Checked in", user: "H. Sato" },
        { taskId: "T40S001ED1H", taskName: "Wing Leading Edge NDT", group: "NDT Equipment", desc: "Non-Destructive Testing", tool: "Ultrasonic Flaw Detector", partNo: "US-990", alloc: 6, act: 6, checkout: "Checked in", user: "Y. Watanabe" },
        { taskId: "T40S001ED1F", taskName: "Avionics Cooling Fan Ops Check", group: "Avionics Test Equipment", desc: "Electrical Testing", tool: "Multimeter Fluke 87V", partNo: "FL-87V", alloc: 2, act: 0, checkout: "CHECKED OUT", user: "S. Ito" },
        { taskId: "T40S001ED1A", taskName: "Landing Gear Functional Check", group: "GSE", desc: "Ground Support Equipment", tool: "Aircraft Jacks 50T", partNo: "AJ-50T", alloc: 12, act: 8, checkout: "CHECKED OUT", user: "K. Tanaka" },
        { taskId: "T40S001ED1D", taskName: "Aileron Rigging Check", group: "Specialized Tools", desc: "Flight Control Rigging", tool: "Aileron Rigging Kit", partNo: "RK-787-A", alloc: 4, act: 0, checkout: "CHECKED OUT", user: "H. Sato" },
        { taskId: "T40S001ED1E", taskName: "Cargo Door Seal Replacement", group: "General Tools", desc: "Hand Tools", tool: "Sealant Gun", partNo: "SG-01", alloc: 2, act: 1.5, checkout: "Checked in", user: "M. Suzuki" },
        { taskId: "T40S001ED1C", taskName: "Cabin Oxygen System Inspection", group: "Specialized Tools", desc: "O2 Service", tool: "Oxygen Servicing Cart", partNo: "O2-CART-1", alloc: 3, act: 3, checkout: "Checked in", user: "T. Takahashi" }
      ]
    },
    {
      id: "JAL-WP-046",
      title: "Heavy Maintenance",
      customer: "Peach",
      aircraft: {
        id: "A320-JA804P",
        registration: "JA804P",
        type: "Airbus A320neo",
        operator: "Peach Aviation"
      },
      status: "In Work" as WPStatus,
      progress: 45,
      startDate: "2024-10-25",
      plannedEndDate: "2024-11-05",
      location: "Osaka Base",
      type: "D-Check",
      tasks: { total: 180, completed: 81, open: 99, nr: 2 }
    },
    {
      id: "JAL-WP-047",
      title: "Line Maintenance",
      customer: "Skymark",
      aircraft: {
        id: "737-JA01S",
        registration: "JA01S",
        type: "Boeing 737-800",
        operator: "Skymark Airlines"
      },
      status: "Committed" as WPStatus,
      progress: 95,
      startDate: "2024-09-01",
      plannedEndDate: "2024-10-30",
      location: "Haneda",
      type: "A-Check",
      tasks: { total: 320, completed: 304, open: 16, nr: 12 }
    },
    {
      id: "JAL-WP-048",
      title: "Freighter Conversion Check",
      customer: "JAL Cargo",
      aircraft: {
        id: "767-JA861J",
        registration: "JA861J",
        type: "Boeing 767-300F",
        operator: "JAL Cargo"
      },
      status: "In Work" as WPStatus,
      progress: 67,
      startDate: "2024-08-15",
      plannedEndDate: "2024-11-15",
      location: "Naha Base",
      type: "Cargo C-Check",
      tasks: { total: 450, completed: 301, open: 149, nr: 5 }
    }
  ] as WorkPackage[],
  contracts: [
    {
      id: "JAL-HMC-2026-ANA",
      name: "ANA Heavy Maintenance Contract 2026-2028",
      customer: "ANA",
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
    },
    {
      id: "JAL-HMC-2026-PEACH",
      name: "Peach Aviation Support Contract",
      customer: "Peach",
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
              total: 150,
              consumed: 80
            }
          ]
        }
      ]
    },
    {
      id: "JAL-HMC-2026-SKY",
      name: "Skymark Line Maintenance Agreement",
      customer: "Skymark",
      contractLines: [
        {
          id: "CL-LINE",
          name: "Line Maintenance",
          rules: [
            {
              id: "CR-004",
              name: "Routine Checks",
              type: "Resource",
              capType: "Free Quantity Cap",
              groupingLevel: "Task",
              unit: "hours",
              total: 500,
              consumed: 450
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
      aircraftId: "787-9-JA804A"
    },
    {
      id: "NR-7722",
      workPackageId: "JAL-WP-046",
      foundDuring: "TSK-881-04",
      description: "Engine Mount Bolt Replacement",
      contractLineId: "CL-AIRFRAME",
      contractRuleId: "CR-001",
      estimatedCost: 1200,
      estimatedLaborImpact: 2,
      scheduleImpactDays: 0,
      scheduledEndDate: "2024-10-29",
      executionStatus: "In Work",
      approvalStatus: "Approved",
      raisedDate: "2024-10-26",
      aircraftId: "A320-JA804P"
    },
    {
      id: "NR-7725",
      workPackageId: "JAL-WP-047",
      foundDuring: "JAL-WP-047",
      description: "Overhead bin latch mechanism broken",
      contractLineId: "CL-LINE",
      contractRuleId: "CR-004",
      estimatedCost: 450,
      estimatedLaborImpact: 1.5,
      scheduleImpactDays: 0,
      scheduledEndDate: "2024-10-31",
      executionStatus: "Open",
      approvalStatus: "Pending",
      raisedDate: "2024-10-28",
      aircraftId: "737-JA01S"
    }
  ] as NonRoutine[],
  actionItems: [
    {
      id: "ACT-001",
      type: "NR Approval",
      aircraftId: "787-9-JA804A",
      workPackageId: "JAL-WP-045",
      dueDate: "2024-10-29",
      priority: "High",
      status: "Pending",
      relatedItemId: "NR-7721"
    },
    {
      id: "ACT-004",
      type: "NR Approval",
      aircraftId: "737-JA01S",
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
      aircraftId: "A320-JA804P",
      workPackageId: "JAL-WP-046",
      message: "NR-7722 Approved by customer",
      severity: "Info",
      timestamp: "1h ago"
    },
    {
      id: "AL-02",
      type: "Schedule Delay",
      aircraftId: "737-JA01S",
      workPackageId: "JAL-WP-047",
      message: "Satcom parts delayed, impacting planned end date",
      severity: "Warning",
      timestamp: "3h ago"
    },
    {
      id: "AL-03",
      type: "Cap Limit",
      aircraftId: "787-9-JA804A",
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