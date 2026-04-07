import { LucideIcon, Plane, Wrench, AlertTriangle, CheckCircle2, Clock, FileText, Users, Settings, Package, BarChart3, LayoutDashboard, ClipboardList } from "lucide-react";

export type WPStatus = 'Committed' | 'In Work' | 'Completed' | 'Closed' | 'ON TRACK' | 'IN WORK' | 'DELAYED' | 'CRITICAL' | 'AOG' | 'PENDING' | 'PAID';

export interface Aircraft {
  id: string; // E.g., 787-9-AeroBase-0231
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
  contractReference?: string;
  tasks: {
    total: number;
    completed: number;
    open: number;
    nr: number; 
  };
  nrStats?: {
    total: number;
    completed: number;
  };
}

export interface Invoice {
  id: string;
  aircraftId: string;
  title: string;
  amount: number;
  status: 'Pending Approval' | 'Approved' | 'Challenged';
  isOverdue?: boolean;
  dueDate: string;
  laborAmount: number;
  materialAmount: number;
  nrAmount: number;
  customerNote?: string;
  uploadedFile?: string;
  mroResponseNote?: string;
  mroUploadedFile?: string;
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
  priceCapExceedance?: number;
  quantityCapExceedance?: number;
  estimatedLaborImpact: number;
  scheduleImpactDays: number;
  scheduledEndDate: string;
  executionStatus: 'Open' | 'In Work' | 'Closed';
  mroApprovalStatus?: 'Pending Approval' | 'Approved' | 'Rejected';
  customerApprovalStatus?: 'Pending Approval' | 'Approved' | 'Rejected';
  approvalStatus: 'Pending Approval' | 'Approved' | 'Rejected';
  approvalType?: 'NR Estimate' | 'Material Cap Exceedance' | 'Quantity Cap Exceeded';
  approvalNote?: string;
  mroApprovalNote?: string;
  customerApprovalNote?: string;
  mroApprovedRejectedBy?: string;
  mroApprovedRejectedDate?: string;
  customerApprovedRejectedBy?: string;
  customerApprovedRejectedDate?: string;
  partsDetails?: Array<{
    name: string;
    number: string;
    qty: number;
    cost: number;
  }>;
  customerPartsDetails?: Array<{
    name: string;
    number: string;
    qty: number;
    cost: number;
  }>;
  laborDetails?: Array<{
    skill: string;
    hours: number;
    rate: number;
  }>;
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
    id: 'ana', name: 'Global Airways',
    stats: { wp: 8, aog: 1, invoices: '¥156M', contract: '¥450M', ac: 7 },
    fleet: [
      {reg: 'GA-804', type: 'B787-9', check: 'C-Check', status: 'ON TRACK', progress: 82, loc: 'Facility Alpha', wpId: 'WP-045', daysRemaining: 12},
      {reg: 'GA-805', type: 'B787-9', check: 'Heavy Maintenance', status: 'DELAYED', progress: 45, loc: 'Facility Beta', wpId: 'WP-053', delayDays: 5, delayCause: 'Parts shortage'},
      {reg: 'GA-806', type: 'B787-9', check: 'A-Check', status: 'ON TRACK', progress: 90, loc: 'Facility Alpha', wpId: 'WP-054', daysRemaining: 3},
      {reg: 'GA-807', type: 'B787-9', check: 'Cabin Upgrade', status: 'ON TRACK', progress: 20, loc: 'Facility Gamma', wpId: 'WP-055', daysRemaining: 25},
      {reg: 'GA-808', type: 'B787-8', check: 'C-Check', status: 'ON TRACK', progress: 55, loc: 'Facility Delta', wpId: 'WP-056', daysRemaining: 18},
      {reg: 'GA-809', type: 'B787-8', check: 'D-Check', status: 'DELAYED', progress: 30, loc: 'Facility Alpha', wpId: 'WP-057', delayDays: 2, delayCause: 'Engineering review'},
      {reg: 'GA-810', type: 'B787-8', check: 'A-Check', status: 'ON TRACK', progress: 75, loc: 'Facility Beta', wpId: 'WP-058', daysRemaining: 5}
    ]
  },
  {
    id: 'peach', name: 'Nova Airlines',
    stats: { wp: 3, aog: 0, invoices: '¥89M', contract: '¥180M', ac: 3 },
    fleet: [
      {reg: 'NA-304', type: 'A320neo', check: 'D-Check', status: 'DELAYED', progress: 45, loc: 'Facility Gamma', wpId: 'WP-046', delayDays: 6, delayCause: 'Engineering review'},
      {reg: 'NA-305', type: 'A320neo', check: 'C-Check', status: 'ON TRACK', progress: 10, loc: 'Facility Gamma', wpId: 'WP-050', daysRemaining: 20},
      {reg: 'NA-306', type: 'A320neo', check: 'A-Check', status: 'ON TRACK', progress: 88, loc: 'Facility Alpha', wpId: 'WP-059', daysRemaining: 4}
    ]
  },
  {
    id: 'skymark', name: 'Horizon Air',
    stats: { wp: 2, aog: 0, invoices: '¥45M', contract: '¥120M', ac: 2 },
    fleet: [
      {reg: 'HA-701', type: 'B737-800', check: 'A-Check', status: 'ON TRACK', progress: 95, loc: 'Facility Beta', wpId: 'WP-047', daysRemaining: 2},
      {reg: 'HA-702', type: 'B737-800', check: 'C-Check', status: 'ON TRACK', progress: 50, loc: 'Facility Alpha', wpId: 'WP-051', daysRemaining: 15}
    ]
  },
  {
    id: 'global_cargo', name: 'AeroBase Cargo',
    stats: { wp: 2, aog: 1, invoices: '¥10M', contract: '¥250M', ac: 2 },
    fleet: [
      {reg: 'AC-661', type: 'B767-300F', check: 'Cargo C-Check', status: 'DELAYED', progress: 67, loc: 'Facility Delta', wpId: 'WP-052', delayDays: 2, delayCause: 'Cargo door repair'},
      {reg: 'AC-662', type: 'B767-300F', check: 'A-Check', status: 'ON TRACK', progress: 15, loc: 'Facility Beta', wpId: 'WP-060', daysRemaining: 8}
    ]
  }
];

const generateWP = (id: string, operator: string, reg: string, type: string, status: any, title: string, progress: number, daysRemaining: number, delayDays: number = 0, delayCause: string = '') => {
  const endDateDay = Math.min(28, Math.max(1, 10 + daysRemaining));
  return {
    id, title, aircraft: { id: reg, registration: reg, type, operator },
    status, progress, startDate: "2024-02-10T00:00:00Z", plannedEndDate: `2024-03-${String(endDateDay).padStart(2, '0')}T23:59:59Z`, location: ["Facility Alpha", "Facility Beta", "Facility Gamma", "Facility Delta"][Math.floor(Math.random() * 4)],
    type: title, aog: status === 'DELAYED', delayDays: status === 'DELAYED' ? delayDays : undefined, delayCause: status === 'DELAYED' ? delayCause : undefined, daysRemaining,
    contractReference: `${operator === 'Global Airways' ? 'ANA-Q1-2026' : operator === 'Nova Airlines' ? 'Peach-DCheck' : operator === 'Horizon Air' ? 'Skymark-AChk' : 'GlobalCargo-Q1-2026'} (${title})`,
    tasks: { total: 1000 + Math.floor(progress * 10), completed: Math.floor(progress * 10), open: 1000, nr: 20 + (progress % 10) },
    nrStats: { total: 20 + (progress % 10), completed: Math.floor((20 + (progress % 10)) * (progress/100)) }
  };
};

const generatedWPs = [
  // Global Airways (5 aircraft)
  generateWP('WP-045', 'Global Airways', 'GA-804', 'B787-9', 'ON TRACK', 'C-Check', 82, 12),
  generateWP('WP-048', 'Global Airways', 'GA-804', 'B787-9', 'ON TRACK', 'Cabin Upgrade', 30, 25),
  generateWP('WP-053', 'Global Airways', 'GA-805', 'B787-9', 'DELAYED', 'Heavy Maintenance', 45, 5, 5, 'Parts shortage'),
  generateWP('WP-054', 'Global Airways', 'GA-806', 'B787-9', 'ON TRACK', 'A-Check', 90, 3),
  generateWP('WP-055', 'Global Airways', 'GA-807', 'B787-9', 'ON TRACK', 'C-Check', 20, 18),
  generateWP('WP-056', 'Global Airways', 'GA-808', 'B787-8', 'ON TRACK', 'A-Check', 55, 10),
  
  // Nova Airlines (5 aircraft)
  generateWP('WP-046', 'Nova Airlines', 'NA-304', 'A320neo', 'DELAYED', 'D-Check', 45, -2, 6, 'Engineering review'),
  generateWP('WP-046B', 'Nova Airlines', 'NA-304', 'A320neo', 'ON TRACK', 'Cabin Mod', 15, 30),
  generateWP('WP-050', 'Nova Airlines', 'NA-305', 'A320neo', 'ON TRACK', 'C-Check', 10, 20),
  generateWP('WP-059', 'Nova Airlines', 'NA-306', 'A320neo', 'ON TRACK', 'A-Check', 88, 4),
  generateWP('WP-061', 'Nova Airlines', 'NA-307', 'A320neo', 'ON TRACK', 'C-Check', 40, 14),
  generateWP('WP-062', 'Nova Airlines', 'NA-308', 'A320neo', 'DELAYED', 'Heavy Maintenance', 30, 10, 3, 'Resource constraints'),

  // Horizon Air (5 aircraft)
  generateWP('WP-047', 'Horizon Air', 'HA-701', 'B737-800', 'ON TRACK', 'A-Check', 95, 2),
  generateWP('WP-047B', 'Horizon Air', 'HA-701', 'B737-800', 'ON TRACK', 'Avionics Upgrade', 80, 5),
  generateWP('WP-051', 'Horizon Air', 'HA-702', 'B737-800', 'ON TRACK', 'C-Check', 50, 15),
  generateWP('WP-063', 'Horizon Air', 'HA-703', 'B737-800', 'ON TRACK', 'A-Check', 25, 22),
  generateWP('WP-064', 'Horizon Air', 'HA-704', 'B737-800', 'DELAYED', 'D-Check', 40, 0, 4, 'Awaiting customer decision'),
  generateWP('WP-065', 'Horizon Air', 'HA-705', 'B737-800', 'ON TRACK', 'C-Check', 70, 8),

  // AeroBase Cargo (5 aircraft)
  generateWP('WP-052', 'AeroBase Cargo', 'AC-661', 'B767-300F', 'DELAYED', 'Cargo C-Check', 67, 5, 2, 'Cargo door repair'),
  generateWP('WP-052B', 'AeroBase Cargo', 'AC-661', 'B767-300F', 'ON TRACK', 'Landing Gear', 50, 15),
  generateWP('WP-060', 'AeroBase Cargo', 'AC-662', 'B767-300F', 'ON TRACK', 'A-Check', 15, 8),
  generateWP('WP-066', 'AeroBase Cargo', 'AC-663', 'B767-300F', 'ON TRACK', 'C-Check', 35, 20),
  generateWP('WP-067', 'AeroBase Cargo', 'AC-664', 'B767-300F', 'ON TRACK', 'A-Check', 85, 4),
  generateWP('WP-068', 'AeroBase Cargo', 'AC-665', 'B767-300F', 'DELAYED', 'Heavy Maintenance', 20, 12, 7, 'Parts shortage'),
] as WorkPackage[];

const getOverallApprovalStatus = (mroStatus: NonRoutine['mroApprovalStatus'], customerStatus: NonRoutine['customerApprovalStatus']): NonRoutine['approvalStatus'] => {
  if (mroStatus === 'Rejected' || customerStatus === 'Rejected') return 'Rejected';
  if (mroStatus === 'Approved' && customerStatus === 'Approved') return 'Approved';
  return 'Pending Approval';
};

const getInitialApprovalStatuses = (
  quantityCapExceedance: number,
  priceCapExceedance: number,
  mroStatus: NonRoutine['mroApprovalStatus'],
  customerStatus: NonRoutine['customerApprovalStatus']
) => {
  if (quantityCapExceedance === 0 && priceCapExceedance === 0) {
    return {
      mroApprovalStatus: 'Approved' as const,
      customerApprovalStatus: 'Approved' as const,
      approvalStatus: 'Approved' as const,
    };
  }

  return {
    mroApprovalStatus: mroStatus,
    customerApprovalStatus: customerStatus,
    approvalStatus: getOverallApprovalStatus(mroStatus, customerStatus),
  };
};

// Mock Data Store - AeroBase Specific (IFS Style)
export const MOCK_DATA = {
  healthSnapshot: {
    wpsInMaintenance: generatedWPs.length,
    wpsDelayed: generatedWPs.filter(wp => wp.status === "DELAYED").length,
    openNRs: generatedWPs.length * 2,
    pendingApprovals: generatedWPs.length
  },
  activeWorkPackages: generatedWPs,
  contracts: [
    {
      id: "ANA-Q1-2026", name: "ANA Heavy Maintenance Q1", customer: "Global Airways",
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
            { id: "CR-003", name: "Labor", type: "Resource", capType: "Free Quantity Cap", groupingLevel: "Non-Routine", unit: "hours", total: 4, consumed: 0 },
            { id: "CR-004", name: "Materials", type: "Material", capType: "Free Price Cap", groupingLevel: "Non-Routine", unit: "JPY", total: 10000, consumed: 0 }
          ]
        }
      ]
    },
    {
      id: "Peach-DCheck", name: "Peach D-Check Program", customer: "Nova Airlines",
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
      id: "Skymark-AChk", name: "Skymark A-Check Program", customer: "Horizon Air",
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
  nonRoutines: generatedWPs.flatMap((wp, i) => {
    const baseDescriptions = [
      { desc: "Skin Corrosion", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-001", type: "Quantity Cap Exceeded", laborImpact: 2, quantityCapExceedance: 2, priceCapExceedance: 0, mroStatus: "Approved", custStatus: "Approved", exec: "In Work" },
      { desc: "Wiring Damage", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-002", type: "Material Cap Exceedance", laborImpact: 3, quantityCapExceedance: 0, priceCapExceedance: 12000, mroStatus: "Pending Approval", custStatus: "Pending Approval", exec: "Open" },
      { desc: "Hydraulic Leak", contractLineId: "Line 3", contractRuleId: "CR-003", type: "Quantity Cap Exceeded", laborImpact: 5, quantityCapExceedance: 3, priceCapExceedance: 0, mroStatus: "Rejected", custStatus: "Rejected", exec: "Closed" },
      { desc: "Engine Fan Blade Wear", contractLineId: "Line 3", contractRuleId: "CR-004", type: "Material Cap Exceedance", laborImpact: 4, quantityCapExceedance: 0, priceCapExceedance: 0, mroStatus: "Approved", custStatus: "Approved", exec: "Closed" },
      { desc: "Landing Gear Wear", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-001", type: "Quantity Cap Exceeded", laborImpact: 8, quantityCapExceedance: 4, priceCapExceedance: 0, mroStatus: "Approved", custStatus: "Pending Approval", exec: "Open" },
      { desc: "Avionics Fault", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-002", type: "Material Cap Exceedance", laborImpact: 4, quantityCapExceedance: 0, priceCapExceedance: 18000, mroStatus: "Pending Approval", custStatus: "Pending Approval", exec: "Open" },
      { desc: "Fuel System Check", contractLineId: "Line 3", contractRuleId: "CR-003", type: "Quantity Cap Exceeded", laborImpact: 3, quantityCapExceedance: 0, priceCapExceedance: 0, mroStatus: "Approved", custStatus: "Approved", exec: "Closed" },
      { desc: "Cargo Door Alignment", contractLineId: "Line 3", contractRuleId: "CR-004", type: "Material Cap Exceedance", laborImpact: 6, quantityCapExceedance: 0, priceCapExceedance: 24000, mroStatus: "Pending Approval", custStatus: "Pending Approval", exec: "In Work" }
    ];
    
    const desc1 = baseDescriptions[(i * 2) % baseDescriptions.length];
    const desc2 = baseDescriptions[(i * 2 + 1) % baseDescriptions.length];
    const desc1Statuses = getInitialApprovalStatuses(desc1.quantityCapExceedance, desc1.priceCapExceedance, desc1.mroStatus as NonRoutine['mroApprovalStatus'], desc1.custStatus as NonRoutine['customerApprovalStatus']);
    const desc2Statuses = getInitialApprovalStatuses(desc2.quantityCapExceedance, desc2.priceCapExceedance, desc2.mroStatus as NonRoutine['mroApprovalStatus'], desc2.custStatus as NonRoutine['customerApprovalStatus']);

    return [
    { 
      id: `NR-${wp.id}-1`, workPackageId: wp.id, foundDuring: "TSK-01", description: `${desc1.desc} at Section ${i + 1}A`, contractLineId: desc1.contractLineId, contractRuleId: desc1.contractRuleId, estimatedCost: 150000, scheduleImpactDays: 0, scheduledEndDate: "2026-03-30", executionStatus: desc1.exec, approvalStatus: desc1Statuses.approvalStatus, mroApprovalStatus: desc1Statuses.mroApprovalStatus, customerApprovalStatus: desc1Statuses.customerApprovalStatus, approvalType: desc1.type, raisedDate: "2026-03-01", aircraftId: wp.aircraft.id, estimatedLaborImpact: desc1.laborImpact, quantityCapExceedance: desc1.quantityCapExceedance, priceCapExceedance: desc1.priceCapExceedance, capExceededAmount: desc1.priceCapExceedance,
      partsDetails: [
        { name: "Aluminium Sheet 2mm", number: "AL-2MM-SHT", qty: 2, cost: 45000 }
      ],
      laborDetails: [
        { skill: "Mechanic", hours: 4, rate: 8500 },
        { skill: "Avionics", hours: 1, rate: 11000 }
      ],
      customerPartsDetails: [
        { name: "Specialized Primer", number: "PRM-SP-01" }
      ]
    },
    { 
      id: `NR-${wp.id}-2`, workPackageId: wp.id, foundDuring: "TSK-02", description: `${desc2.desc} at Section ${i + 1}B`, contractLineId: desc2.contractLineId, contractRuleId: desc2.contractRuleId, estimatedCost: 50000, scheduleImpactDays: 0, scheduledEndDate: "2026-03-30", executionStatus: desc2.exec, approvalStatus: desc2Statuses.approvalStatus, mroApprovalStatus: desc2Statuses.mroApprovalStatus, customerApprovalStatus: desc2Statuses.customerApprovalStatus, approvalType: desc2.type, raisedDate: "2026-03-05", aircraftId: wp.aircraft.id, estimatedLaborImpact: desc2.laborImpact, quantityCapExceedance: desc2.quantityCapExceedance, priceCapExceedance: desc2.priceCapExceedance, capExceededAmount: desc2.priceCapExceedance,
      partsDetails: [
        { name: "Wiring Harness Segment", number: "WH-SEG-44", qty: 1, cost: 25000 }
      ],
      laborDetails: [
        { skill: "Mechanic", hours: 2, rate: 8500 },
        { skill: "Avionics", hours: 3, rate: 9500 }
      ],
      customerPartsDetails: [
        { name: "Connector Pin Set", number: "CONN-PIN-20" }
      ]
    }
  ]
  }) as NonRoutine[],
  actionItems: generatedWPs.flatMap((wp, idx) => {
    const items: any[] = [
      { id: `ACT-${wp.id}-1`, type: "NR Approval", aircraftId: wp.aircraft.id, workPackageId: wp.id, dueDate: "2026-03-10", priority: "High", status: "Pending", relatedItemId: `NR-${wp.id}-2` },
      { id: `ACT-${wp.id}-2`, type: "NR Approval", aircraftId: wp.aircraft.id, workPackageId: wp.id, dueDate: "2026-03-11", priority: "Medium", status: "Pending", relatedItemId: `NR-${wp.id}-1` }
    ];
    
    // Add specific material/inventory action items to the first few WPs to make them visible
    if (idx === 0) {
      items.push({ id: `ACT-${wp.id}-3`, type: "Provide part ETA passed", aircraftId: wp.aircraft.id, workPackageId: wp.id, dueDate: "2026-03-09", priority: "Critical", status: "Pending", relatedItemId: "Hydraulic Pump Assembly" });
    }
    if (idx === 1) {
      items.push({ id: `ACT-${wp.id}-4`, type: "Restock part", aircraftId: wp.aircraft.id, workPackageId: wp.id, dueDate: "2026-03-12", priority: "Medium", status: "Pending", relatedItemId: "Brake Wear Indicator low stock" });
      items.push({ id: `ACT-${wp.id}-5`, type: "Restock part", aircraftId: wp.aircraft.id, workPackageId: wp.id, dueDate: "2026-03-15", priority: "Medium", status: "Pending", relatedItemId: "Wiring Harness expired" });
    }
    
    return items;
  }) as any[],
  customerMaterials: generatedWPs.flatMap((wp, idx) => {
    // Generate unique parts across records to satisfy requirement
    const PART_NAMES = [
      { name: "Hydraulic Pump Assembly", prefix: "HP-447" },
      { name: "Main Landing Gear Strut", prefix: "MLG-110" },
      { name: "Avionics Display Unit", prefix: "ADU-550" },
      { name: "APU Generator", prefix: "APU-992" },
      { name: "Cabin Pressure Controller", prefix: "CPC-112" },
      { name: "Engine Fuel Control", prefix: "EFC-880" },
      { name: "Leading Edge Flap Actuator", prefix: "LEF-334" },
      { name: "Brake Assembly", prefix: "BRK-771" },
      { name: "Cargo Door Actuator", prefix: "CDA-505" },
      { name: "Weather Radar Antenna", prefix: "WRA-202" },
      { name: "Flight Data Recorder", prefix: "FDR-440" },
      { name: "Thrust Reverser Cowl", prefix: "TRC-890" }
    ];
    
    const part1 = PART_NAMES[(idx * 2) % PART_NAMES.length];
    const part2 = PART_NAMES[(idx * 2 + 1) % PART_NAMES.length];
    
    const isEven = idx % 2 === 0;
    const isThird = idx % 3 === 0;
    
    // ETA must be present in all. If Received, ETA must be in the past.
    const getETA = (status: string, offset: number) => {
      const baseDate = new Date('2026-03-30'); // Current mock date
      if (status === 'Received') {
        baseDate.setDate(baseDate.getDate() - (5 + offset));
      } else {
        baseDate.setDate(baseDate.getDate() + (3 + offset));
      }
      return baseDate.toISOString().split('T')[0];
    };

    const status1 = isThird ? "Received" : "Awaiting";
    const status2 = isEven ? "Received" : "Awaiting";
    
    return [
      { 
        aircraftId: wp.aircraft.id, 
        workPackageId: wp.id, 
        part: part1.name, 
        partNumber: `${part1.prefix}-${idx + 1}A`, 
        qty: isEven ? 1 : 2, 
        status: status1,
        fulfillmentMethod: isEven ? "Drop Ship" : "On Aircraft",
        eta: getETA(status1, idx)
      },
      { 
        aircraftId: wp.aircraft.id, 
        workPackageId: wp.id, 
        part: part2.name, 
        partNumber: `${part2.prefix}-${idx + 1}B`, 
        qty: isEven ? 4 : 1, 
        status: status2,
        fulfillmentMethod: isThird ? "Send from Customer" : "Drop Ship",
        eta: getETA(status2, idx + 1)
      }
    ];
  }),
  removedParts: generatedWPs.flatMap(wp => [
    { aircraftId: wp.aircraft.id, workPackageId: wp.id, part: "Brake Assembly", serialNumber: "SN-55210", removalDate: "2026-03-09" },
    { aircraftId: wp.aircraft.id, workPackageId: wp.id, part: "Wiring Harness", serialNumber: "SN-11223", removalDate: "2026-03-11" }
  ]),
    alerts: [
    { id: "ALR-001", type: "Schedule Delay", aircraftId: "AC-661", workPackageId: "WP-052", message: "Aircraft cargo door repair causing 2 day schedule delay.", severity: "Critical", timestamp: "2026-03-09T08:00:00Z" },
    { id: "ALR-002", type: "Cap Limit", aircraftId: "GA-804", workPackageId: "WP-045", message: "Material cap utilization has reached 85% for Airframe Structural Work.", severity: "Warning", timestamp: "2026-03-08T14:30:00Z" },
    { id: "ALR-003", type: "New NR", aircraftId: "NA-304", workPackageId: "WP-046", message: "High cost NR-7726 generated for Landing Gear Wear.", severity: "Warning", timestamp: "2026-03-09T09:15:00Z" },
    { id: "ALR-004", type: "ETA Passed", aircraftId: "GA-804", workPackageId: "WP-045", message: "Customer material ETA passed for Hydraulic Pump (HP-44721).", severity: "Critical", timestamp: "2026-03-10T10:00:00Z" },
    { id: "ALR-005", type: "Inventory Alert", aircraftId: "GA-805", workPackageId: "WP-049", message: "Inventory part expired/due for Brake Wear Indicator (BWI-8821).", severity: "Warning", timestamp: "2026-03-11T09:00:00Z" },
    { id: "ALR-006", type: "Low Stock", aircraftId: "NA-304", workPackageId: "WP-046", message: "Inventory part low stock: Avionics Display (AD-554) in Kansai.", severity: "Warning", timestamp: "2026-03-11T11:00:00Z" },
    { id: "ALR-007", type: "Schedule Change", aircraftId: "AC-661", workPackageId: "WP-052", message: "Work Package WP-052 scheduled end date changed from 2026-03-15 to 2026-03-18.", severity: "Critical", timestamp: "2026-03-12T08:30:00Z" },
    { id: "ALR-008", type: "Schedule Change", aircraftId: "GA-805", workPackageId: "AeroBase-1005", message: "Work Package (ID:AeroBase-1005) Scheduled End Date changed.", severity: "Warning", timestamp: "2026-03-27T08:30:00Z" }
  ] as Alert[],
  activityFeed: [] as ActivityEvent[],
  invoices: [
    { id: "INV-1099", aircraftId: "GA-804", title: "Monthly Maintenance", amount: 42000000, status: "Pending Approval", isOverdue: true, dueDate: "2026-03-10", laborAmount: 30000000, materialAmount: 10000000, nrAmount: 2000000 },
    { id: "INV-ANA-045", aircraftId: "GA-804", title: "C-Check", amount: 80000000, status: "Challenged", dueDate: "2026-03-30", laborAmount: 50000000, materialAmount: 25000000, nrAmount: 5000000, customerNote: "Pricing issue on line 4", uploadedFile: "challenge.pdf" },
    { id: "INV-ANA-049", aircraftId: "GA-805", title: "A-Check", amount: 40000000, status: "Approved", dueDate: "2026-03-05", laborAmount: 25000000, materialAmount: 10000000, nrAmount: 5000000 },
    { id: "INV-PCH-046", aircraftId: "NA-304", title: "D-Check", amount: 150000000, status: "Challenged", dueDate: "2026-03-25", laborAmount: 90000000, materialAmount: 50000000, nrAmount: 10000000, customerNote: "Discrepancy in labor hours for task TSK-02. Please review.", uploadedFile: "challenge-details.xlsx" },
    { id: "INV-PCH-050", aircraftId: "NA-305", title: "C-Check", amount: 60000000, status: "Pending Approval", isOverdue: true, dueDate: "2026-03-15", laborAmount: 40000000, materialAmount: 15000000, nrAmount: 5000000 },
    { id: "INV-SKY-047", aircraftId: "HA-701", title: "A-Check", amount: 35000000, status: "Pending Approval", dueDate: "2026-04-01", laborAmount: 20000000, materialAmount: 10000000, nrAmount: 5000000 },
    { id: "INV-SKY-051", aircraftId: "HA-702", title: "C-Check", amount: 75000000, status: "Approved", dueDate: "2026-03-01", laborAmount: 45000000, materialAmount: 25000000, nrAmount: 5000000 }
  ] as Invoice[],
  customerInventory: [
    { customer: "Global Airways", warehouse: "Facility Alpha", part: "Hydraulic Pump", partNumber: "HP-44721", stockLevel: 2, threshold: 3, expiryDate: "2026-05-15", reservedAircraft: "GA-804" },
    { customer: "Global Airways", warehouse: "Facility Beta", part: "Wiring Harness", partNumber: "WH-221", stockLevel: 5, threshold: 5, expiryDate: "2026-04-15", reservedAircraft: "GA-805" },
    { customer: "Nova Airlines", warehouse: "Facility Gamma", part: "Cabin Filter", partNumber: "CAF-2201", stockLevel: 10, threshold: 15, expiryDate: "2026-04-01", reservedAircraft: "NA-304" },
    { customer: "Nova Airlines", warehouse: "Facility Alpha", part: "Avionics Display", partNumber: "AD-554", stockLevel: 1, threshold: 2, expiryDate: "2027-08-10", reservedAircraft: "NA-305" },
    { customer: "Global Airways", warehouse: "Facility Beta", part: "Brake Wear Indicator", partNumber: "BWI-8821", stockLevel: 2, threshold: 4, expiryDate: "2026-03-30", reservedAircraft: "GA-804" },
    { customer: "Horizon Air", warehouse: "Facility Delta", part: "Cargo Door Seal", partNumber: "CDS-992", stockLevel: 3, threshold: 2, expiryDate: "2029-01-15", reservedAircraft: "HA-702" }
  ]
};
