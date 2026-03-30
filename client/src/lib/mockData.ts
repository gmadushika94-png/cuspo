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
  mroApprovalStatus?: 'Pending' | 'Approved' | 'Rejected' | 'Not Required';
  customerApprovalStatus?: 'Pending' | 'Approved' | 'Rejected' | 'Not Required';
  approvalStatus: 'Pending' | 'Approved' | 'Rejected' | 'Not Required';
  approvalType?: 'NR Estimate' | 'Material Cap Exceedance' | 'Quantity Cap Exceeded';
  approvalNote?: string;
  mroApprovalNote?: string;
  customerApprovalNote?: string;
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

const generateWP = (id: string, operator: string, reg: string, type: string, status: any, title: string, progress: number, daysRemaining: number, delayDays: number = 0, delayCause: string = '') => {
  const endDateDay = Math.min(28, Math.max(1, 10 + daysRemaining));
  return {
    id, title, aircraft: { id: reg, registration: reg, type, operator },
    status, progress, startDate: "2024-02-10T00:00:00Z", plannedEndDate: `2024-03-${String(endDateDay).padStart(2, '0')}T23:59:59Z`, location: ["Naha", "Haneda", "Narita", "Osaka"][Math.floor(Math.random() * 4)],
    type: title, aog: status === 'DELAYED', delayDays: status === 'DELAYED' ? delayDays : undefined, delayCause: status === 'DELAYED' ? delayCause : undefined, daysRemaining,
    contractReference: `${operator === 'ANA Group' ? 'ANA-Q1-2026' : operator === 'Peach Aviation' ? 'Peach-DCheck' : operator === 'Skymark Airlines' ? 'Skymark-AChk' : 'GlobalCargo-Q1-2026'} (${title})`,
    tasks: { total: 1000 + Math.floor(progress * 10), completed: Math.floor(progress * 10), open: 1000, nr: 20 + (progress % 10) },
    nrStats: { total: 20 + (progress % 10), completed: Math.floor((20 + (progress % 10)) * (progress/100)) }
  };
};

const generatedWPs = [
  // ANA Group (5 aircraft)
  generateWP('WP-045', 'ANA Group', 'JA804A', 'B787-9', 'ON TRACK', 'C-Check', 82, 12),
  generateWP('WP-048', 'ANA Group', 'JA804A', 'B787-9', 'ON TRACK', 'Cabin Upgrade', 30, 25),
  generateWP('WP-053', 'ANA Group', 'JA805A', 'B787-9', 'DELAYED', 'Heavy Maintenance', 45, 5, 5, 'Parts shortage'),
  generateWP('WP-054', 'ANA Group', 'JA806A', 'B787-9', 'ON TRACK', 'A-Check', 90, 3),
  generateWP('WP-055', 'ANA Group', 'JA807A', 'B787-9', 'ON TRACK', 'C-Check', 20, 18),
  generateWP('WP-056', 'ANA Group', 'JA808A', 'B787-8', 'ON TRACK', 'A-Check', 55, 10),
  
  // Peach Aviation (5 aircraft)
  generateWP('WP-046', 'Peach Aviation', 'JA804P', 'A320neo', 'DELAYED', 'D-Check', 45, -2, 6, 'Engineering review'),
  generateWP('WP-046B', 'Peach Aviation', 'JA804P', 'A320neo', 'ON TRACK', 'Cabin Mod', 15, 30),
  generateWP('WP-050', 'Peach Aviation', 'JA805P', 'A320neo', 'ON TRACK', 'C-Check', 10, 20),
  generateWP('WP-059', 'Peach Aviation', 'JA806P', 'A320neo', 'ON TRACK', 'A-Check', 88, 4),
  generateWP('WP-061', 'Peach Aviation', 'JA807P', 'A320neo', 'ON TRACK', 'C-Check', 40, 14),
  generateWP('WP-062', 'Peach Aviation', 'JA808P', 'A320neo', 'DELAYED', 'Heavy Maintenance', 30, 10, 3, 'Resource constraints'),

  // Skymark Airlines (5 aircraft)
  generateWP('WP-047', 'Skymark Airlines', 'JA01S', 'B737-800', 'ON TRACK', 'A-Check', 95, 2),
  generateWP('WP-047B', 'Skymark Airlines', 'JA01S', 'B737-800', 'ON TRACK', 'Avionics Upgrade', 80, 5),
  generateWP('WP-051', 'Skymark Airlines', 'JA02S', 'B737-800', 'ON TRACK', 'C-Check', 50, 15),
  generateWP('WP-063', 'Skymark Airlines', 'JA03S', 'B737-800', 'ON TRACK', 'A-Check', 25, 22),
  generateWP('WP-064', 'Skymark Airlines', 'JA04S', 'B737-800', 'DELAYED', 'D-Check', 40, 0, 4, 'Awaiting customer decision'),
  generateWP('WP-065', 'Skymark Airlines', 'JA05S', 'B737-800', 'ON TRACK', 'C-Check', 70, 8),

  // JAL Cargo (5 aircraft)
  generateWP('WP-052', 'JAL Cargo', 'JA861J', 'B767-300F', 'DELAYED', 'Cargo C-Check', 67, 5, 2, 'Cargo door repair'),
  generateWP('WP-052B', 'JAL Cargo', 'JA861J', 'B767-300F', 'ON TRACK', 'Landing Gear', 50, 15),
  generateWP('WP-060', 'JAL Cargo', 'JA862J', 'B767-300F', 'ON TRACK', 'A-Check', 15, 8),
  generateWP('WP-066', 'JAL Cargo', 'JA863J', 'B767-300F', 'ON TRACK', 'C-Check', 35, 20),
  generateWP('WP-067', 'JAL Cargo', 'JA864J', 'B767-300F', 'ON TRACK', 'A-Check', 85, 4),
  generateWP('WP-068', 'JAL Cargo', 'JA865J', 'B767-300F', 'DELAYED', 'Heavy Maintenance', 20, 12, 7, 'Parts shortage'),
] as WorkPackage[];

// Mock Data Store - JAL Specific (IFS Style)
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
      id: "ANA-Q1-2026", name: "ANA Heavy Maintenance Q1", customer: "ANA Group",
      contractLines: [
        {
          id: "CL-AIRFRAME", name: "Airframe Structural Work",
          rules: [
            { id: "CR-001", name: "Labor Cap", type: "Resource", capType: "Free Quantity Cap", groupingLevel: "Work Package", unit: "hours", total: 4500, consumed: 3060 },
            { id: "CR-002", name: "Material Cap", type: "Material", capType: "Free Price Cap", groupingLevel: "Work Package", unit: "JPY", total: 50000000, consumed: 20400000 },
            { id: "CR-005", name: "NR Labor Cap", type: "Resource", capType: "Free Quantity Cap", groupingLevel: "Non-Routine", unit: "hours", total: 15, consumed: 0 },
            { id: "CR-006", name: "NR Material Cap", type: "Material", capType: "Free Price Cap", groupingLevel: "Non-Routine", unit: "JPY", total: 60000, consumed: 0 }
          ]
        },
        {
          id: "Line 3", name: "Mixed Coverage",
          rules: [
            { id: "CR-003", name: "Labor", type: "Resource", capType: "Free Quantity Cap", groupingLevel: "Work Package", unit: "hours", total: 4000, consumed: 0 },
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
            { id: "CR-002", name: "Material Cap", type: "Material", capType: "Free Price Cap", groupingLevel: "Work Package", unit: "JPY", total: 50000000, consumed: 5040000 },
            { id: "CR-005", name: "NR Labor Cap", type: "Resource", capType: "Free Quantity Cap", groupingLevel: "Non-Routine", unit: "hours", total: 15, consumed: 0 },
            { id: "CR-006", name: "NR Material Cap", type: "Material", capType: "Free Price Cap", groupingLevel: "Non-Routine", unit: "JPY", total: 60000, consumed: 0 }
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
            { id: "CR-002", name: "Material Cap", type: "Material", capType: "Free Price Cap", groupingLevel: "Work Package", unit: "JPY", total: 50000000, consumed: 3300000 },
            { id: "CR-005", name: "NR Labor Cap", type: "Resource", capType: "Free Quantity Cap", groupingLevel: "Non-Routine", unit: "hours", total: 15, consumed: 0 },
            { id: "CR-006", name: "NR Material Cap", type: "Material", capType: "Free Price Cap", groupingLevel: "Non-Routine", unit: "JPY", total: 60000, consumed: 0 }
          ]
        }
      ]
    }
  ] as Contract[],
  nonRoutines: generatedWPs.flatMap(wp => {
    const total = wp.nrStats?.total || 2;
    const completed = wp.nrStats?.completed || 0;
    
    return Array.from({ length: total }).map((_, i) => {
    const isCompleted = i < completed;
    const isPending = !isCompleted && i % 3 === 0;
    const isCapExceeded = i % 2 !== 0; // 50% cap exceeded
    
    // For MRO/Customer approval workflow
    let mroStatus = isCompleted ? 'Approved' : (isPending ? 'Pending' : 'Approved');
    // If MRO is approved, Customer gets a chance to see it as pending or approved
    let custStatus = isCompleted ? 'Approved' : (mroStatus === 'Approved' && i % 2 === 0 ? 'Pending' : (mroStatus === 'Approved' ? 'Approved' : 'Pending'));

    if (!isCapExceeded) {
      mroStatus = 'Not Required';
      custStatus = 'Not Required';
    }

    const isSkinCorrosion = i % 2 === 0;
      
      const parts = isSkinCorrosion 
        ? [
            { name: "Aluminium Alloy Sheet", number: "AL-7075-T6", qty: 2, cost: 25000 },
            { name: "Aviation Rivet Pack", number: "RV-100", qty: 5, cost: 3000 }
          ]
        : [
            { name: "Wiring Harness Segment", number: "WH-55A", qty: 1, cost: 45000 },
            { name: "Connector Kit", number: "CK-22", qty: 3, cost: 4000 }
          ];
          
      const customerParts = isSkinCorrosion
        ? [
            { name: "Specialized Sealant", number: "SS-99", qty: 1, cost: 0 }
          ]
        : [
            { name: "Custom Insulation Sleeve", number: "CIS-12", qty: 2, cost: 0 }
          ];

      const labor = isSkinCorrosion
        ? [
            { skill: "Structures", hours: 12, rate: 12000 },
            { skill: "Sheet Metal", hours: 8, rate: 11000 }
          ]
        : [
            { skill: "Avionics", hours: 15, rate: 13500 },
            { skill: "MECH", hours: 4, rate: 12000 }
          ];

      const partCost = parts.reduce((sum, p) => sum + (p.cost * p.qty), 0);
      const laborCost = labor.reduce((sum, l) => sum + (l.hours * l.rate), 0);
      const laborHours = labor.reduce((sum, l) => sum + l.hours, 0);

      // cycle between CR-001 (WP qty), CR-002 (WP price), CR-005 (NR qty), CR-006 (NR price)
      const rules = ["CR-001", "CR-002", "CR-005", "CR-006"];
      const approvalTypes = ["Quantity Cap Exceeded", "Material Cap Exceedance", "Quantity Cap Exceeded", "Material Cap Exceedance"];
      
      return {
        id: `NR-${wp.id}-${i + 1}`,
        workPackageId: wp.id,
        foundDuring: `TSK-${String((i % 9) + 1).padStart(2, '0')}`,
        description: isSkinCorrosion ? "Skin Corrosion" : "Wiring Damage",
        contractLineId: "CL-AIRFRAME",
        contractRuleId: rules[i % 4],
        estimatedCost: partCost + laborCost,
        scheduleImpactDays: 0,
        scheduledEndDate: wp.plannedEndDate,
        executionStatus: isCompleted ? "Closed" : (isPending ? "Open" : "In Work"),
        mroApprovalStatus: mroStatus,
        customerApprovalStatus: custStatus,
        approvalStatus: custStatus, // Overall status reflects customer status as final
        approvalType: approvalTypes[i % 4] as any,
        approvalNote: "Standard review notes applied.",
        mroApprovalNote: "",
        customerApprovalNote: "",
        raisedDate: "2024-10-28",
        aircraftId: wp.aircraft.id,
        estimatedLaborImpact: laborHours,
        partsDetails: parts,
        customerPartsDetails: customerParts,
        laborDetails: labor
      };
    });
  }) as NonRoutine[],
  actionItems: generatedWPs.flatMap((wp, i) => [
    { id: `ACT-${wp.id}-1`, type: "NR Approval", aircraftId: wp.aircraft.id, workPackageId: wp.id, dueDate: "2026-03-10", priority: "High", status: "Pending", relatedItemId: `NR-${wp.id}-2` },
    { id: `ACT-${wp.id}-2`, type: "NR Approval", aircraftId: wp.aircraft.id, workPackageId: wp.id, dueDate: "2026-03-11", priority: "Medium", status: "Pending", relatedItemId: `NR-${wp.id}-1` },
    { id: `ACT-${wp.id}-3`, type: `Restock part (${['CAF-2201', 'HP-44721', 'WH-221', 'AD-554', 'BWI-8821', 'CDS-992'][i % 6]}) in Customer Inventory warehouse`, aircraftId: wp.aircraft.id, workPackageId: wp.id, dueDate: "2026-03-12", priority: "Low", status: "Pending", relatedItemId: null },
    { id: `ACT-${wp.id}-4`, type: `Provide part (${['LGA-902', 'BA-331', 'EC-119', 'APU-88', 'WL-42', 'RR-101'][i % 6]}) to MRO — ETA passed`, aircraftId: wp.aircraft.id, workPackageId: wp.id, dueDate: "2026-03-08", priority: "High", status: "Pending", relatedItemId: null },
    { id: `ACT-${wp.id}-5`, type: "Invoice Pending Approval", aircraftId: wp.aircraft.id, workPackageId: wp.id, dueDate: "2026-03-13", priority: "Medium", status: "Pending", relatedItemId: null },
    { id: `ACT-${wp.id}-6`, type: "Overdue Invoice Payment", aircraftId: wp.aircraft.id, workPackageId: wp.id, dueDate: "2026-03-05", priority: "High", status: "Pending", relatedItemId: null }
  ]) as any[],
  customerMaterials: generatedWPs.flatMap((wp, i) => {
    const partsA = ["Hydraulic Pump", "Landing Gear Actuator", "Brake Assembly", "Avionics Display", "Cabin Air Filter", "Engine Cowling", "APU Component", "Winglet", "Cargo Door Seal", "Radar Radome"];
    const numbersA = ["HP-447", "LGA-902", "BA-331", "AD-554", "CAF-220", "EC-119", "APU-88", "WL-42", "CDS-992", "RR-101"];
    const partsB = ["Window Assembly", "Seat Cushion", "Oxygen Mask", "Galley Equipment", "Lavatory Unit", "Flight Deck Door", "Overhead Bin", "Carpet Roll", "Life Vest", "Fire Extinguisher"];
    const numbersB = ["WA-114", "SC-55", "OM-99", "GE-22", "LU-44", "FDD-11", "OB-77", "CR-33", "LV-22", "FE-11"];
    
    return [
      { aircraftId: wp.aircraft.id, workPackageId: wp.id, part: `${partsA[i % 10]} (Primary)`, partNumber: `${numbersA[i % 10]}-${wp.id.split('-')[1]}`, qty: (i % 3) + 1, fulfillmentMethod: "Drop Ship", eta: "2026-03-15", status: "Awaiting" },
      { aircraftId: wp.aircraft.id, workPackageId: wp.id, part: `${partsB[i % 10]} (Secondary)`, partNumber: `${numbersB[i % 10]}-${wp.id.split('-')[1]}`, qty: (i % 4) + 1, fulfillmentMethod: "Send from Customer", eta: "2026-03-12", status: "Received" }
    ];
  }),
  removedParts: generatedWPs.flatMap(wp => [
    { aircraftId: wp.aircraft.id, workPackageId: wp.id, part: "Brake Assembly", serialNumber: "SN-55210", removalDate: "2026-03-09" },
    { aircraftId: wp.aircraft.id, workPackageId: wp.id, part: "Wiring Harness", serialNumber: "SN-11223", removalDate: "2026-03-11" }
  ]),
  alerts: [
    { id: "ALR-001", type: "Schedule Delay", aircraftId: "JA861J", workPackageId: "WP-052", message: "Aircraft cargo door repair causing 2 day schedule delay.", severity: "Critical", timestamp: "2026-03-09T08:00:00Z" },
    { id: "ALR-002", type: "Cap Limit", aircraftId: "JA804A", workPackageId: "WP-045", message: "Material cap utilization has reached 85% for Airframe Structural Work.", severity: "Warning", timestamp: "2026-03-08T14:30:00Z" },
    { id: "ALR-003", type: "New NR", aircraftId: "JA804P", workPackageId: "WP-046", message: "High cost NR-7726 generated for Landing Gear Wear.", severity: "Warning", timestamp: "2026-03-09T09:15:00Z" },
    { id: "ALR-004", type: "ETA Passed", aircraftId: "JA804A", workPackageId: "WP-045", message: "Customer material ETA passed for Hydraulic Pump (HP-44721).", severity: "Critical", timestamp: "2026-03-10T10:00:00Z" },
    { id: "ALR-005", type: "Inventory Alert", aircraftId: "JA52AN", workPackageId: "WP-049", message: "Inventory part expired/due for Brake Wear Indicator (BWI-8821).", severity: "Warning", timestamp: "2026-03-11T09:00:00Z" },
    { id: "ALR-006", type: "Low Stock", aircraftId: "JA804P", workPackageId: "WP-046", message: "Inventory part low stock: Avionics Display (AD-554) in Kansai.", severity: "Warning", timestamp: "2026-03-11T11:00:00Z" },
    { id: "ALR-007", type: "Schedule Change", aircraftId: "JA861J", workPackageId: "WP-052", message: "Work Package WP-052 scheduled end date changed from 2026-03-15 to 2026-03-18.", severity: "Critical", timestamp: "2026-03-12T08:30:00Z" },
    { id: "ALR-008", type: "Schedule Change", aircraftId: "JA52AN", workPackageId: "JAL-1005", message: "Work Package (ID:JAL-1005) Scheduled End Date changed.", severity: "Warning", timestamp: "2026-03-27T08:30:00Z" }
  ] as Alert[],
  activityFeed: [] as ActivityEvent[],
  invoices: [
    { id: "INV-1099", aircraftId: "JA804A", title: "Monthly Maintenance", amount: 42000000, status: "Pending Approval", isOverdue: true, dueDate: "2026-03-10", laborAmount: 30000000, materialAmount: 10000000, nrAmount: 2000000 },
    { id: "INV-ANA-045", aircraftId: "JA804A", title: "C-Check", amount: 80000000, status: "Pending Approval", dueDate: "2026-03-30", laborAmount: 50000000, materialAmount: 25000000, nrAmount: 5000000 },
    { id: "INV-ANA-049", aircraftId: "JA52AN", title: "A-Check", amount: 40000000, status: "Approved", dueDate: "2026-03-05", laborAmount: 25000000, materialAmount: 10000000, nrAmount: 5000000 },
    { id: "INV-PCH-046", aircraftId: "JA804P", title: "D-Check", amount: 150000000, status: "Challenged", dueDate: "2026-03-25", laborAmount: 90000000, materialAmount: 50000000, nrAmount: 10000000, customerNote: "Discrepancy in labor hours for task TSK-02. Please review.", uploadedFile: "challenge-details.xlsx" },
    { id: "INV-PCH-050", aircraftId: "JA805P", title: "C-Check", amount: 60000000, status: "Pending Approval", isOverdue: true, dueDate: "2026-03-15", laborAmount: 40000000, materialAmount: 15000000, nrAmount: 5000000 },
    { id: "INV-SKY-047", aircraftId: "JA01S", title: "A-Check", amount: 35000000, status: "Pending Approval", dueDate: "2026-04-01", laborAmount: 20000000, materialAmount: 10000000, nrAmount: 5000000 },
    { id: "INV-SKY-051", aircraftId: "JA02S", title: "C-Check", amount: 75000000, status: "Approved", dueDate: "2026-03-01", laborAmount: 45000000, materialAmount: 25000000, nrAmount: 5000000 }
  ] as Invoice[],
  customerInventory: [
    { customer: "ANA Group", warehouse: "Naha", part: "Hydraulic Pump", partNumber: "HP-44721", stockLevel: 2, threshold: 3, expiryDate: "2026-05-15", reservedAircraft: "JA804A" },
    { customer: "ANA Group", warehouse: "Haneda", part: "Wiring Harness", partNumber: "WH-221", stockLevel: 5, threshold: 5, expiryDate: "2028-11-20", reservedAircraft: "JA52AN" },
    { customer: "Peach Aviation", warehouse: "Osaka", part: "Cabin Filter", partNumber: "CAF-2201", stockLevel: 10, threshold: 15, expiryDate: "2026-04-01", reservedAircraft: "JA804P" },
    { customer: "Peach Aviation", warehouse: "Kansai", part: "Avionics Display", partNumber: "AD-554", stockLevel: 1, threshold: 2, expiryDate: "2027-08-10", reservedAircraft: "JA805P" },
    { customer: "Skymark Airlines", warehouse: "Haneda", part: "Brake Wear Indicator", partNumber: "BWI-8821", stockLevel: 6, threshold: 4, expiryDate: "2026-03-30", reservedAircraft: "JA01S" },
    { customer: "Skymark Airlines", warehouse: "Naha", part: "Cargo Door Seal", partNumber: "CDS-992", stockLevel: 3, threshold: 2, expiryDate: "2029-01-15", reservedAircraft: "JA02S" }
  ]
};
