import { LucideIcon, Plane, Wrench, AlertTriangle, CheckCircle2, Clock, FileText, Users, Settings, Package, BarChart3, LayoutDashboard, ClipboardList } from "lucide-react";

export type WPStatus = 'Committed' | 'In Work' | 'Completed' | 'Closed' | 'ON TRACK' | 'IN WORK' | 'DELAYED' | 'CRITICAL' | 'AOG' | 'PENDING' | 'PAID';

export interface Aircraft {
  id: string;
  registration: string;
  msn: string;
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
    qty?: number;
    cost?: number;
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
  type: 'NR Approval' | 'Provide part ETA passed' | 'Restock part' | 'Invoice Pending Approval' | 'Overdue Invoice Payment';
  aircraftId: string;
  workPackageId: string;
  dueDate: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'Completed';
  relatedItemId?: string;
}

export interface Alert {
  id: string;
  type: 'New NR' | 'Schedule Delay' | 'Cap Limit' | 'ETA Passed' | 'Inventory Alert' | 'Low Stock' | 'Schedule Change';
  aircraftId: string;
  workPackageId: string;
  message: string;
  severity: 'Critical' | 'Warning' | 'Info';
  timestamp: string;
  createdDate: string;
}

export interface ActivityEvent {
  id: string;
  message: string;
  type: 'NR Raised' | 'NR Approved' | 'Cap Updated';
  timestamp: string;
}

export interface CustomerMaterial {
  aircraftId: string;
  workPackageId: string;
  part: string;
  partNumber: string;
  qty: number;
  requiredDate: string;
  status: 'Awaiting' | 'Received';
  fulfillmentMethod?: 'On Aircraft' | 'Drop Ship' | 'Send from Customer';
  eta?: string;
}

export interface OperationalNote {
  id: string;
  scope: 'General' | 'Aircraft' | 'Work Package';
  aircraftId?: string;
  workPackageId?: string;
  note: string;
  author: string;
  timestamp: string;
}

const AIRCRAFT_IDENTITIES: Record<string, { tail: string; msn: string }> = {
  'GA-804': { tail: 'JA801A', msn: '34821' },
  'GA-805': { tail: 'JA802A', msn: '34822' },
  'GA-806': { tail: 'JA803A', msn: '34823' },
  'GA-807': { tail: 'JA804A', msn: '37904' },
  'GA-808': { tail: 'JA805A', msn: '37905' },
  'GA-809': { tail: 'JA806A', msn: '37906' },
  'GA-810': { tail: 'JA807A', msn: '37907' },
  'NA-304': { tail: 'JA320N', msn: '10214' },
  'NA-305': { tail: 'JA321N', msn: '10215' },
  'NA-306': { tail: 'JA322N', msn: '10216' },
  'NA-307': { tail: 'JA323N', msn: '10304' },
  'NA-308': { tail: 'JA324N', msn: '10305' },
  'HA-701': { tail: 'JA701H', msn: '33981' },
  'HA-702': { tail: 'JA702H', msn: '33982' },
  'HA-703': { tail: 'JA703H', msn: '33983' },
  'HA-704': { tail: 'JA704H', msn: '33984' },
  'HA-705': { tail: 'JA705H', msn: '33985' },
  'AC-661': { tail: 'JA661F', msn: '67011' },
  'AC-662': { tail: 'JA662F', msn: '67012' },
  'AC-663': { tail: 'JA663F', msn: '67013' },
  'AC-664': { tail: 'JA664F', msn: '67014' },
  'AC-665': { tail: 'JA665F', msn: '67015' },
};

const AIRCRAFT_LOOKUP = Object.fromEntries(
  Object.entries(AIRCRAFT_IDENTITIES).flatMap(([legacyId, identity]) => [
    [legacyId, identity],
    [identity.tail, identity],
  ])
) as Record<string, { tail: string; msn: string }>;

const resolveAircraftIdentity = (aircraftId: string) => AIRCRAFT_LOOKUP[aircraftId] || { tail: aircraftId, msn: 'TBD' };

export const getAircraftDisplay = (aircraftId: string) => {
  const identity = resolveAircraftIdentity(aircraftId);
  return {
    tailNumber: identity.tail,
    msn: identity.msn,
    fullLabel: `${identity.tail} • MSN ${identity.msn}`,
    searchableText: `${identity.tail} ${identity.msn}`,
  };
};

export const formatOperationalTimestamp = (timestamp: string) => {
  const date = new Date(timestamp);
  return `${date.toISOString().replace('T', ' ').slice(0, 16)} UTC`;
};

const DISPLAY_NAME_LOOKUP: Record<string, string> = {
  'admin@aerobasemro.com': 'Alain Prost',
  'customer@airline.com': 'Ayrton Senna',
  'ops.control@aerobasemro.com': 'Alain Prost',
  'planning@aerobasemro.com': 'Niki Lauda',
  'production.lead@aerobasemro.com': 'Nigel Mansell',
  'base.maintenance@aerobasemro.com': 'Riccardo Patrese',
};

export const getDisplayUserName = (username?: string, fallbackRole?: 'MRO Admin' | 'Customer') => {
  if (!username?.trim()) {
    if (fallbackRole === 'MRO Admin') return 'Alain Prost';
    if (fallbackRole === 'Customer') return 'Ayrton Senna';
    return '';
  }

  if (DISPLAY_NAME_LOOKUP[username]) {
    return DISPLAY_NAME_LOOKUP[username];
  }

  if (!username.includes('@')) {
    return username;
  }

  return username
    .split('@')[0]
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

export const DEFAULT_SHARED_ALERT_IDS = ['ALR-001', 'ALR-002', 'ALR-004'];

const NON_ROUTINES_PER_WORK_PACKAGE = 128;
const MAX_PENDING_APPROVAL_NON_ROUTINES = 20;
const MAX_CUSTOMER_PENDING_NON_ROUTINES = 10;
const MAX_MRO_PENDING_NON_ROUTINES = 10;

export const ALL_CUSTOMERS = [
  {
    id: 'ana', name: 'Global Airways',
    stats: { wp: 8, aog: 1, invoices: '¥156M', contract: '¥450M', ac: 7 },
    fleet: [
      { reg: resolveAircraftIdentity('GA-804').tail, type: 'B787-9', check: 'C-Check', status: 'ON TRACK', progress: 82, loc: 'Facility Alpha', wpId: 'WP-045', daysRemaining: 12 },
      { reg: resolveAircraftIdentity('GA-805').tail, type: 'B787-9', check: 'Heavy Maintenance', status: 'DELAYED', progress: 45, loc: 'Facility Beta', wpId: 'WP-053', delayDays: 5, delayCause: 'Parts shortage' },
      { reg: resolveAircraftIdentity('GA-806').tail, type: 'B787-9', check: 'A-Check', status: 'ON TRACK', progress: 90, loc: 'Facility Alpha', wpId: 'WP-054', daysRemaining: 3 },
      { reg: resolveAircraftIdentity('GA-807').tail, type: 'B787-9', check: 'Cabin Upgrade', status: 'ON TRACK', progress: 20, loc: 'Facility Gamma', wpId: 'WP-055', daysRemaining: 25 },
      { reg: resolveAircraftIdentity('GA-808').tail, type: 'B787-8', check: 'C-Check', status: 'ON TRACK', progress: 55, loc: 'Facility Delta', wpId: 'WP-056', daysRemaining: 18 },
      { reg: resolveAircraftIdentity('GA-809').tail, type: 'B787-8', check: 'D-Check', status: 'DELAYED', progress: 30, loc: 'Facility Alpha', wpId: 'WP-057', delayDays: 2, delayCause: 'Engineering review' },
      { reg: resolveAircraftIdentity('GA-810').tail, type: 'B787-8', check: 'A-Check', status: 'ON TRACK', progress: 75, loc: 'Facility Beta', wpId: 'WP-058', daysRemaining: 5 },
    ]
  },
  {
    id: 'peach', name: 'Nova Airlines',
    stats: { wp: 3, aog: 0, invoices: '¥89M', contract: '¥180M', ac: 3 },
    fleet: [
      { reg: resolveAircraftIdentity('NA-304').tail, type: 'A320neo', check: 'D-Check', status: 'DELAYED', progress: 45, loc: 'Facility Gamma', wpId: 'WP-046', delayDays: 6, delayCause: 'Engineering review' },
      { reg: resolveAircraftIdentity('NA-305').tail, type: 'A320neo', check: 'C-Check', status: 'ON TRACK', progress: 10, loc: 'Facility Gamma', wpId: 'WP-050', daysRemaining: 20 },
      { reg: resolveAircraftIdentity('NA-306').tail, type: 'A320neo', check: 'A-Check', status: 'ON TRACK', progress: 88, loc: 'Facility Alpha', wpId: 'WP-059', daysRemaining: 4 },
    ]
  },
  {
    id: 'skymark', name: 'Horizon Air',
    stats: { wp: 2, aog: 0, invoices: '¥45M', contract: '¥120M', ac: 2 },
    fleet: [
      { reg: resolveAircraftIdentity('HA-701').tail, type: 'B737-800', check: 'A-Check', status: 'ON TRACK', progress: 95, loc: 'Facility Beta', wpId: 'WP-047', daysRemaining: 2 },
      { reg: resolveAircraftIdentity('HA-702').tail, type: 'B737-800', check: 'C-Check', status: 'ON TRACK', progress: 50, loc: 'Facility Alpha', wpId: 'WP-051', daysRemaining: 15 },
    ]
  },
  {
    id: 'global_cargo', name: 'AeroBase Cargo',
    stats: { wp: 2, aog: 1, invoices: '¥10M', contract: '¥250M', ac: 2 },
    fleet: [
      { reg: resolveAircraftIdentity('AC-661').tail, type: 'B767-300F', check: 'Cargo C-Check', status: 'DELAYED', progress: 67, loc: 'Facility Delta', wpId: 'WP-052', delayDays: 2, delayCause: 'Cargo door repair' },
      { reg: resolveAircraftIdentity('AC-662').tail, type: 'B767-300F', check: 'A-Check', status: 'ON TRACK', progress: 15, loc: 'Facility Beta', wpId: 'WP-060', daysRemaining: 8 },
    ]
  }
];

const generateWP = (id: string, operator: string, legacyAircraftId: string, type: string, status: WPStatus, title: string, progress: number, daysRemaining: number, delayDays: number = 0, delayCause: string = '') => {
  const endDateDay = Math.min(28, Math.max(1, 10 + daysRemaining));
  const identity = resolveAircraftIdentity(legacyAircraftId);

  return {
    id,
    title,
    aircraft: { id: identity.tail, registration: identity.tail, msn: identity.msn, type, operator },
    status,
    progress,
    startDate: '2024-02-10T00:00:00Z',
    plannedEndDate: `2024-03-${String(endDateDay).padStart(2, '0')}T23:59:59Z`,
    location: ['Facility Alpha', 'Facility Beta', 'Facility Gamma', 'Facility Delta'][Math.floor(Math.random() * 4)],
    type: title,
    aog: status === 'DELAYED',
    delayDays: status === 'DELAYED' ? delayDays : undefined,
    delayCause: status === 'DELAYED' ? delayCause : undefined,
    daysRemaining,
    contractReference: `${operator === 'Global Airways' ? 'ANA-Q1-2026' : operator === 'Nova Airlines' ? 'Peach-DCheck' : operator === 'Horizon Air' ? 'Skymark-AChk' : 'GlobalCargo-Q1-2026'} (${title})`,
    tasks: { total: 1000 + Math.floor(progress * 10), completed: Math.floor(progress * 10), open: 1000, nr: NON_ROUTINES_PER_WORK_PACKAGE },
    nrStats: { total: NON_ROUTINES_PER_WORK_PACKAGE, completed: Math.floor(NON_ROUTINES_PER_WORK_PACKAGE * (progress / 100)) }
  };
};

const generatedWPs = [
  generateWP('WP-045', 'Global Airways', 'GA-804', 'B787-9', 'ON TRACK', 'C-Check', 82, 12),
  generateWP('WP-048', 'Global Airways', 'GA-804', 'B787-9', 'ON TRACK', 'Cabin Upgrade', 30, 25),
  generateWP('WP-053', 'Global Airways', 'GA-805', 'B787-9', 'DELAYED', 'Heavy Maintenance', 45, 5, 5, 'Parts shortage'),
  generateWP('WP-054', 'Global Airways', 'GA-806', 'B787-9', 'ON TRACK', 'A-Check', 90, 3),
  generateWP('WP-055', 'Global Airways', 'GA-807', 'B787-9', 'ON TRACK', 'C-Check', 20, 18),
  generateWP('WP-056', 'Global Airways', 'GA-808', 'B787-8', 'ON TRACK', 'A-Check', 55, 10),
  generateWP('WP-046', 'Nova Airlines', 'NA-304', 'A320neo', 'DELAYED', 'D-Check', 45, -2, 6, 'Engineering review'),
  generateWP('WP-046B', 'Nova Airlines', 'NA-304', 'A320neo', 'ON TRACK', 'Cabin Mod', 15, 30),
  generateWP('WP-050', 'Nova Airlines', 'NA-305', 'A320neo', 'ON TRACK', 'C-Check', 10, 20),
  generateWP('WP-059', 'Nova Airlines', 'NA-306', 'A320neo', 'ON TRACK', 'A-Check', 88, 4),
  generateWP('WP-061', 'Nova Airlines', 'NA-307', 'A320neo', 'ON TRACK', 'C-Check', 40, 14),
  generateWP('WP-062', 'Nova Airlines', 'NA-308', 'A320neo', 'DELAYED', 'Heavy Maintenance', 30, 10, 3, 'Resource constraints'),
  generateWP('WP-047', 'Horizon Air', 'HA-701', 'B737-800', 'ON TRACK', 'A-Check', 95, 2),
  generateWP('WP-047B', 'Horizon Air', 'HA-701', 'B737-800', 'ON TRACK', 'Avionics Upgrade', 80, 5),
  generateWP('WP-051', 'Horizon Air', 'HA-702', 'B737-800', 'ON TRACK', 'C-Check', 50, 15),
  generateWP('WP-063', 'Horizon Air', 'HA-703', 'B737-800', 'ON TRACK', 'A-Check', 25, 22),
  generateWP('WP-064', 'Horizon Air', 'HA-704', 'B737-800', 'DELAYED', 'D-Check', 40, 0, 4, 'Awaiting customer decision'),
  generateWP('WP-065', 'Horizon Air', 'HA-705', 'B737-800', 'ON TRACK', 'C-Check', 70, 8),
  generateWP('WP-052', 'AeroBase Cargo', 'AC-661', 'B767-300F', 'DELAYED', 'Cargo C-Check', 67, 5, 2, 'Cargo door repair'),
  generateWP('WP-052B', 'AeroBase Cargo', 'AC-661', 'B767-300F', 'ON TRACK', 'Landing Gear', 50, 15),
  generateWP('WP-060', 'AeroBase Cargo', 'AC-662', 'B767-300F', 'ON TRACK', 'A-Check', 15, 8),
  generateWP('WP-066', 'AeroBase Cargo', 'AC-663', 'B767-300F', 'ON TRACK', 'C-Check', 35, 20),
  generateWP('WP-067', 'AeroBase Cargo', 'AC-664', 'B767-300F', 'ON TRACK', 'A-Check', 85, 4),
  generateWP('WP-068', 'AeroBase Cargo', 'AC-665', 'B767-300F', 'DELAYED', 'Heavy Maintenance', 20, 12, 7, 'Parts shortage'),
] as WorkPackage[];

export const INITIAL_OPERATIONAL_NOTES: OperationalNote[] = [
  {
    id: 'NOTE-GEN-001',
    scope: 'General',
    note: 'Next Monday the base will run on reduced staffing during the national holiday, so handovers must be closed out by end of second shift.',
    author: 'ops.control@aerobasemro.com',
    timestamp: '2026-03-28T09:00:00Z',
  },
  {
    id: 'NOTE-GEN-002',
    scope: 'General',
    note: 'Inbound borescope specialists are confirmed for second shift tomorrow and will support the remaining engine inspection backlog.',
    author: 'planning@aerobasemro.com',
    timestamp: '2026-03-29T14:20:00Z',
  },
  {
    id: 'NOTE-WP-001',
    scope: 'Work Package',
    aircraftId: generatedWPs.find(wp => wp.id === 'WP-045')?.aircraft.id || resolveAircraftIdentity('GA-804').tail,
    workPackageId: 'WP-045',
    note: 'Aircraft may be delivered 1 day early if cabin close-out stays on plan.',
    author: 'production.lead@aerobasemro.com',
    timestamp: '2026-03-30T06:45:00Z',
  },
  {
    id: 'NOTE-WP-002',
    scope: 'Work Package',
    aircraftId: generatedWPs.find(wp => wp.id === 'WP-052')?.aircraft.id || resolveAircraftIdentity('AC-661').tail,
    workPackageId: 'WP-052',
    note: 'Cargo door functional check is planned immediately after structure sign-off.',
    author: 'base.maintenance@aerobasemro.com',
    timestamp: '2026-03-30T11:10:00Z',
  },
];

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

let pendingApprovalCounter = 0;
let customerPendingCounter = 0;
let mroPendingCounter = 0;

const generatedNonRoutines = generatedWPs.flatMap((wp, i) => {
  const baseDescriptions = [
    { desc: 'Skin Corrosion', contractLineId: 'CL-AIRFRAME', contractRuleId: 'CR-001', type: 'Quantity Cap Exceeded', laborImpact: 2, quantityCapExceedance: 2, priceCapExceedance: 0, mroStatus: 'Approved', custStatus: 'Approved', exec: 'In Work' },
    { desc: 'Wiring Damage', contractLineId: 'CL-AIRFRAME', contractRuleId: 'CR-002', type: 'Material Cap Exceedance', laborImpact: 3, quantityCapExceedance: 0, priceCapExceedance: 12000, mroStatus: 'Pending Approval', custStatus: 'Pending Approval', exec: 'Open' },
    { desc: 'Hydraulic Leak', contractLineId: 'Line 3', contractRuleId: 'CR-003', type: 'Quantity Cap Exceeded', laborImpact: 5, quantityCapExceedance: 3, priceCapExceedance: 0, mroStatus: 'Rejected', custStatus: 'Rejected', exec: 'Closed' },
    { desc: 'Engine Fan Blade Wear', contractLineId: 'Line 3', contractRuleId: 'CR-004', type: 'Material Cap Exceedance', laborImpact: 4, quantityCapExceedance: 0, priceCapExceedance: 0, mroStatus: 'Approved', custStatus: 'Approved', exec: 'In Work' },
    { desc: 'Landing Gear Wear', contractLineId: 'CL-AIRFRAME', contractRuleId: 'CR-001', type: 'Quantity Cap Exceeded', laborImpact: 8, quantityCapExceedance: 4, priceCapExceedance: 0, mroStatus: 'Approved', custStatus: 'Pending Approval', exec: 'Open' },
    { desc: 'Avionics Fault', contractLineId: 'CL-AIRFRAME', contractRuleId: 'CR-002', type: 'Material Cap Exceedance', laborImpact: 4, quantityCapExceedance: 0, priceCapExceedance: 18000, mroStatus: 'Pending Approval', custStatus: 'Pending Approval', exec: 'Open' },
    { desc: 'Fuel System Check', contractLineId: 'Line 3', contractRuleId: 'CR-003', type: 'Quantity Cap Exceeded', laborImpact: 3, quantityCapExceedance: 0, priceCapExceedance: 0, mroStatus: 'Approved', custStatus: 'Approved', exec: 'In Work' },
    { desc: 'Cargo Door Alignment', contractLineId: 'Line 3', contractRuleId: 'CR-004', type: 'Material Cap Exceedance', laborImpact: 6, quantityCapExceedance: 0, priceCapExceedance: 24000, mroStatus: 'Pending Approval', custStatus: 'Pending Approval', exec: 'In Work' }
  ];

  return Array.from({ length: NON_ROUTINES_PER_WORK_PACKAGE }, (_, nrIndex) => {
    const template = baseDescriptions[(i * 5 + nrIndex) % baseDescriptions.length];
    const statuses = getInitialApprovalStatuses(
      template.quantityCapExceedance,
      template.priceCapExceedance,
      template.mroStatus as NonRoutine['mroApprovalStatus'],
      template.custStatus as NonRoutine['customerApprovalStatus']
    );
    const taskNumber = String((nrIndex % 24) + 1).padStart(2, '0');
    const sectionBlock = `${i + 1}${String.fromCharCode(65 + (nrIndex % 26))}${Math.floor(nrIndex / 26) + 1}`;
    const raisedDay = String((nrIndex % 28) + 1).padStart(2, '0');
    const capExceededAmount = template.priceCapExceedance === 0 ? 0 : template.priceCapExceedance + (nrIndex % 4) * 1000;
    const globalNrIndex = i * NON_ROUTINES_PER_WORK_PACKAGE + nrIndex;
    const activeExecutionStatus = template.exec === 'Closed'
      ? (globalNrIndex % 2 === 0 ? 'Open' : 'In Work')
      : template.exec;
    let executionStatus = globalNrIndex < 20 ? activeExecutionStatus : 'Closed';
    let approvalStatuses = statuses;

    if (statuses.approvalStatus === 'Pending Approval') {
      const requiresCustomerDecision = statuses.mroApprovalStatus === 'Approved' && statuses.customerApprovalStatus === 'Pending Approval';
      const requiresMroDecision = statuses.mroApprovalStatus === 'Pending Approval';

      const canKeepCustomerPending = requiresCustomerDecision
        && customerPendingCounter < MAX_CUSTOMER_PENDING_NON_ROUTINES
        && pendingApprovalCounter < MAX_PENDING_APPROVAL_NON_ROUTINES;
      const canKeepMroPending = requiresMroDecision
        && mroPendingCounter < MAX_MRO_PENDING_NON_ROUTINES
        && pendingApprovalCounter < MAX_PENDING_APPROVAL_NON_ROUTINES;

      if (canKeepCustomerPending) {
        customerPendingCounter += 1;
        pendingApprovalCounter += 1;
        executionStatus = activeExecutionStatus;
      } else if (canKeepMroPending) {
        mroPendingCounter += 1;
        pendingApprovalCounter += 1;
        executionStatus = activeExecutionStatus;
      } else {
        approvalStatuses = {
          mroApprovalStatus: 'Approved',
          customerApprovalStatus: 'Approved',
          approvalStatus: 'Approved',
        };
      }
    }

    return {
      id: `NR-${wp.id}-${nrIndex + 1}`,
      workPackageId: wp.id,
      foundDuring: `TSK-${taskNumber}`,
      description: `${template.desc} at Section ${sectionBlock}`,
      contractLineId: template.contractLineId,
      contractRuleId: template.contractRuleId,
      estimatedCost: 50000 + ((nrIndex % 8) + 1) * 25000,
      scheduleImpactDays: nrIndex % 7 === 0 ? 1 : 0,
      scheduledEndDate: `2026-03-${raisedDay}`,
      executionStatus,
      approvalStatus: approvalStatuses.approvalStatus,
      mroApprovalStatus: approvalStatuses.mroApprovalStatus,
      customerApprovalStatus: approvalStatuses.customerApprovalStatus,
      approvalType: template.type as NonRoutine['approvalType'],
      raisedDate: `2026-03-${raisedDay}`,
      aircraftId: wp.aircraft.id,
      estimatedLaborImpact: template.laborImpact + (nrIndex % 3),
      quantityCapExceedance: template.quantityCapExceedance,
      priceCapExceedance: capExceededAmount,
      capExceededAmount,
      partsDetails: [
        {
          name: nrIndex % 2 === 0 ? 'Aluminium Repair Kit' : 'Wiring Harness Segment',
          number: nrIndex % 2 === 0 ? `ARK-${i + 1}${nrIndex + 1}` : `WHS-${i + 1}${nrIndex + 1}`,
          qty: (nrIndex % 3) + 1,
          cost: 18000 + (nrIndex % 5) * 6000
        }
      ],
      laborDetails: [
        { skill: 'Mechanic', hours: template.laborImpact + (nrIndex % 2), rate: 8500 },
        { skill: nrIndex % 2 === 0 ? 'Structures' : 'Avionics', hours: 1 + (nrIndex % 3), rate: nrIndex % 2 === 0 ? 9800 : 11000 }
      ],
      customerPartsDetails: [
        {
          name: nrIndex % 2 === 0 ? 'Bonded Sealant Pack' : 'Connector Pin Set',
          number: nrIndex % 2 === 0 ? `BSP-${i + 1}${nrIndex + 1}` : `CPS-${i + 1}${nrIndex + 1}`
        }
      ]
    };
  });
}) as NonRoutine[];

export const MOCK_DATA = {
  healthSnapshot: {
    wpsInMaintenance: generatedWPs.length,
    wpsDelayed: generatedWPs.filter(wp => wp.status === 'DELAYED').length,
    openNRs: generatedNonRoutines.filter(nr => nr.executionStatus !== 'Closed').length,
    pendingApprovals: generatedNonRoutines.filter(nr => nr.approvalStatus === 'Pending Approval').length
  },
  activeWorkPackages: generatedWPs,
  contracts: [
    {
      id: 'ANA-Q1-2026', name: 'ANA Heavy Maintenance Q1', customer: 'Global Airways',
      contractLines: [
        {
          id: 'CL-AIRFRAME', name: 'Airframe Structural Work',
          rules: [
            { id: 'CR-001', name: 'Labor Cap', type: 'Resource', capType: 'Free Quantity Cap', groupingLevel: 'Work Package', unit: 'hours', total: 4500, consumed: 3060 },
            { id: 'CR-002', name: 'Material Cap', type: 'Material', capType: 'Free Price Cap', groupingLevel: 'Work Package', unit: 'JPY', total: 30000000, consumed: 20400000 }
          ]
        },
        {
          id: 'Line 3', name: 'Mixed Coverage',
          rules: [
            { id: 'CR-003', name: 'Labor', type: 'Resource', capType: 'Free Quantity Cap', groupingLevel: 'Non-Routine', unit: 'hours', total: 4, consumed: 0 },
            { id: 'CR-004', name: 'Materials', type: 'Material', capType: 'Free Price Cap', groupingLevel: 'Non-Routine', unit: 'JPY', total: 10000, consumed: 0 }
          ]
        }
      ]
    },
    {
      id: 'Peach-DCheck', name: 'Peach D-Check Program', customer: 'Nova Airlines',
      contractLines: [
        {
          id: 'CL-AIRFRAME', name: 'Airframe Structural Work',
          rules: [
            { id: 'CR-001', name: 'Labor Cap', type: 'Resource', capType: 'Free Quantity Cap', groupingLevel: 'Work Package', unit: 'hours', total: 1800, consumed: 756 },
            { id: 'CR-002', name: 'Material Cap', type: 'Material', capType: 'Free Price Cap', groupingLevel: 'Work Package', unit: 'JPY', total: 12000000, consumed: 5040000 }
          ]
        }
      ]
    },
    {
      id: 'Skymark-AChk', name: 'Skymark A-Check Program', customer: 'Horizon Air',
      contractLines: [
        {
          id: 'CL-AIRFRAME', name: 'Airframe Structural Work',
          rules: [
            { id: 'CR-001', name: 'Labor Cap', type: 'Resource', capType: 'Free Quantity Cap', groupingLevel: 'Work Package', unit: 'hours', total: 950, consumed: 522 },
            { id: 'CR-002', name: 'Material Cap', type: 'Material', capType: 'Free Price Cap', groupingLevel: 'Work Package', unit: 'JPY', total: 6000000, consumed: 3300000 }
          ]
        }
      ]
    }
  ] as Contract[],
  nonRoutines: generatedNonRoutines,
  actionItems: generatedWPs.flatMap((wp, idx) => {
    const items: ActionItem[] = [
      { id: `ACT-${wp.id}-1`, type: 'NR Approval', aircraftId: wp.aircraft.id, workPackageId: wp.id, dueDate: '2026-03-10', priority: 'High', status: 'Pending', relatedItemId: `NR-${wp.id}-2` },
      { id: `ACT-${wp.id}-2`, type: 'NR Approval', aircraftId: wp.aircraft.id, workPackageId: wp.id, dueDate: '2026-03-11', priority: 'Medium', status: 'Pending', relatedItemId: `NR-${wp.id}-1` }
    ];

    if (idx === 0) {
      items.push({ id: `ACT-${wp.id}-3`, type: 'Provide part ETA passed', aircraftId: wp.aircraft.id, workPackageId: wp.id, dueDate: '2026-03-09', priority: 'Critical', status: 'Pending', relatedItemId: 'Hydraulic Pump Assembly' });
    }
    if (idx === 1) {
      items.push({ id: `ACT-${wp.id}-4`, type: 'Restock part', aircraftId: wp.aircraft.id, workPackageId: wp.id, dueDate: '2026-03-12', priority: 'Medium', status: 'Pending', relatedItemId: 'Brake Wear Indicator low stock' });
      items.push({ id: `ACT-${wp.id}-5`, type: 'Restock part', aircraftId: wp.aircraft.id, workPackageId: wp.id, dueDate: '2026-03-15', priority: 'Medium', status: 'Pending', relatedItemId: 'Wiring Harness expired' });
    }

    return items;
  }) as ActionItem[],
  customerMaterials: generatedWPs.flatMap((wp, idx) => {
    const PART_NAMES = [
      { name: 'Hydraulic Pump Assembly', prefix: 'HP-447' },
      { name: 'Main Landing Gear Strut', prefix: 'MLG-110' },
      { name: 'Avionics Display Unit', prefix: 'ADU-550' },
      { name: 'APU Generator', prefix: 'APU-992' },
      { name: 'Cabin Pressure Controller', prefix: 'CPC-112' },
      { name: 'Engine Fuel Control', prefix: 'EFC-880' },
      { name: 'Leading Edge Flap Actuator', prefix: 'LEF-334' },
      { name: 'Brake Assembly', prefix: 'BRK-771' },
      { name: 'Cargo Door Actuator', prefix: 'CDA-505' },
      { name: 'Weather Radar Antenna', prefix: 'WRA-202' },
      { name: 'Flight Data Recorder', prefix: 'FDR-440' },
      { name: 'Thrust Reverser Cowl', prefix: 'TRC-890' }
    ];

    const part1 = PART_NAMES[(idx * 2) % PART_NAMES.length];
    const part2 = PART_NAMES[(idx * 2 + 1) % PART_NAMES.length];
    const isEven = idx % 2 === 0;
    const isThird = idx % 3 === 0;

    const getETA = (status: CustomerMaterial['status'], offset: number) => {
      const baseDate = new Date('2026-04-08T00:00:00Z');
      if (status === 'Received') {
        baseDate.setUTCDate(baseDate.getUTCDate() - (2 + (offset % 5)));
      } else {
        baseDate.setUTCDate(baseDate.getUTCDate() + (1 + (offset % 6)));
      }
      return baseDate.toISOString().split('T')[0];
    };

    const getRequiredDate = (eta: string, offset: number, status: CustomerMaterial['status']) => {
      const requiredDate = new Date(`${eta}T00:00:00Z`);
      if (status === 'Awaiting') {
        requiredDate.setUTCDate(requiredDate.getUTCDate() + (2 + (offset % 3)));
      } else {
        requiredDate.setUTCDate(requiredDate.getUTCDate() + (1 + (offset % 2)));
      }
      return requiredDate.toISOString().split('T')[0];
    };

    const status1: CustomerMaterial['status'] = isThird ? 'Received' : 'Awaiting';
    const status2: CustomerMaterial['status'] = isEven ? 'Received' : 'Awaiting';
    const eta1 = getETA(status1, idx);
    const eta2 = getETA(status2, idx + 1);

    return [
      {
        aircraftId: wp.aircraft.id,
        workPackageId: wp.id,
        part: part1.name,
        partNumber: `${part1.prefix}-${idx + 1}A`,
        qty: isEven ? 1 : 2,
        requiredDate: getRequiredDate(eta1, idx, status1),
        status: status1,
        fulfillmentMethod: isEven ? 'Drop Ship' : 'On Aircraft',
        eta: eta1,
      },
      {
        aircraftId: wp.aircraft.id,
        workPackageId: wp.id,
        part: part2.name,
        partNumber: `${part2.prefix}-${idx + 1}B`,
        qty: isEven ? 4 : 1,
        requiredDate: getRequiredDate(eta2, idx + 1, status2),
        status: status2,
        fulfillmentMethod: isThird ? 'Send from Customer' : 'Drop Ship',
        eta: eta2,
      }
    ];
  }) as CustomerMaterial[],
  removedParts: generatedWPs.flatMap(wp => [
    { aircraftId: wp.aircraft.id, workPackageId: wp.id, part: 'Brake Assembly', serialNumber: 'SN-55210', removalDate: '2026-03-09' },
    { aircraftId: wp.aircraft.id, workPackageId: wp.id, part: 'Wiring Harness', serialNumber: 'SN-11223', removalDate: '2026-03-11' }
  ]),
  alerts: [
    { id: 'ALR-001', type: 'Schedule Delay', aircraftId: resolveAircraftIdentity('AC-661').tail, workPackageId: 'WP-052', message: 'Aircraft cargo door repair causing 2 day schedule delay.', severity: 'Critical', timestamp: '2026-03-09T08:00:00Z', createdDate: '2026-03-09' },
    { id: 'ALR-002', type: 'Cap Limit', aircraftId: resolveAircraftIdentity('GA-804').tail, workPackageId: 'WP-045', message: 'Material cap utilization has reached 85% for Airframe Structural Work.', severity: 'Warning', timestamp: '2026-03-08T14:30:00Z', createdDate: '2026-03-08' },
    { id: 'ALR-003', type: 'New NR', aircraftId: resolveAircraftIdentity('NA-304').tail, workPackageId: 'WP-046', message: 'High cost NR-7726 generated for Landing Gear Wear.', severity: 'Warning', timestamp: '2026-03-09T09:15:00Z', createdDate: '2026-03-09' },
    { id: 'ALR-004', type: 'ETA Passed', aircraftId: resolveAircraftIdentity('GA-804').tail, workPackageId: 'WP-045', message: 'Customer material ETA passed for Hydraulic Pump (HP-44721).', severity: 'Critical', timestamp: '2026-03-10T10:00:00Z', createdDate: '2026-03-10' },
    { id: 'ALR-005', type: 'Inventory Alert', aircraftId: resolveAircraftIdentity('GA-805').tail, workPackageId: 'WP-053', message: 'Inventory part expired/due for Brake Wear Indicator (BWI-8821).', severity: 'Warning', timestamp: '2026-03-11T09:00:00Z', createdDate: '2026-03-11' },
    { id: 'ALR-006', type: 'Low Stock', aircraftId: resolveAircraftIdentity('NA-304').tail, workPackageId: 'WP-046', message: 'Inventory part low stock: Avionics Display (AD-554) in Kansai.', severity: 'Warning', timestamp: '2026-03-11T11:00:00Z', createdDate: '2026-03-11' },
    { id: 'ALR-007', type: 'Schedule Change', aircraftId: resolveAircraftIdentity('AC-661').tail, workPackageId: 'WP-052', message: 'Work Package WP-052 scheduled end date changed from 2026-03-15 to 2026-03-18.', severity: 'Critical', timestamp: '2026-03-12T08:30:00Z', createdDate: '2026-03-12' },
    { id: 'ALR-008', type: 'Schedule Change', aircraftId: resolveAircraftIdentity('GA-805').tail, workPackageId: 'WP-053', message: 'Work Package WP-053 scheduled end date changed following structures re-sequencing.', severity: 'Warning', timestamp: '2026-03-27T08:30:00Z', createdDate: '2026-03-27' }
  ] as Alert[],
  activityFeed: [] as ActivityEvent[],
  invoices: [
    { id: 'INV-1099', aircraftId: resolveAircraftIdentity('GA-804').tail, title: 'Monthly Maintenance', amount: 42000000, status: 'Pending Approval', isOverdue: true, dueDate: '2026-03-10', laborAmount: 30000000, materialAmount: 10000000, nrAmount: 2000000 },
    { id: 'INV-ANA-045', aircraftId: resolveAircraftIdentity('GA-804').tail, title: 'C-Check', amount: 80000000, status: 'Challenged', dueDate: '2026-03-30', laborAmount: 50000000, materialAmount: 25000000, nrAmount: 5000000, customerNote: 'Pricing issue on line 4', uploadedFile: 'challenge.pdf' },
    { id: 'INV-ANA-049', aircraftId: resolveAircraftIdentity('GA-805').tail, title: 'A-Check', amount: 40000000, status: 'Approved', dueDate: '2026-03-05', laborAmount: 25000000, materialAmount: 10000000, nrAmount: 5000000 },
    { id: 'INV-PCH-046', aircraftId: resolveAircraftIdentity('NA-304').tail, title: 'D-Check', amount: 150000000, status: 'Challenged', dueDate: '2026-03-25', laborAmount: 90000000, materialAmount: 50000000, nrAmount: 10000000, customerNote: 'Discrepancy in labor hours for task TSK-02. Please review.', uploadedFile: 'challenge-details.xlsx' },
    { id: 'INV-PCH-050', aircraftId: resolveAircraftIdentity('NA-305').tail, title: 'C-Check', amount: 60000000, status: 'Pending Approval', isOverdue: true, dueDate: '2026-03-15', laborAmount: 40000000, materialAmount: 15000000, nrAmount: 5000000 },
    { id: 'INV-SKY-047', aircraftId: resolveAircraftIdentity('HA-701').tail, title: 'A-Check', amount: 35000000, status: 'Pending Approval', dueDate: '2026-04-01', laborAmount: 20000000, materialAmount: 10000000, nrAmount: 5000000 },
    { id: 'INV-SKY-051', aircraftId: resolveAircraftIdentity('HA-702').tail, title: 'C-Check', amount: 75000000, status: 'Approved', dueDate: '2026-03-01', laborAmount: 45000000, materialAmount: 25000000, nrAmount: 5000000 }
  ] as Invoice[],
  customerInventory: [
    { customer: 'Global Airways', warehouse: 'Facility Alpha', part: 'Hydraulic Pump', partNumber: 'HP-44721', stockLevel: 2, threshold: 3, expiryDate: '2026-05-15', reservedAircraft: resolveAircraftIdentity('GA-804').tail },
    { customer: 'Global Airways', warehouse: 'Facility Beta', part: 'Wiring Harness', partNumber: 'WH-221', stockLevel: 5, threshold: 5, expiryDate: '2026-04-15', reservedAircraft: resolveAircraftIdentity('GA-805').tail },
    { customer: 'Nova Airlines', warehouse: 'Facility Gamma', part: 'Cabin Filter', partNumber: 'CAF-2201', stockLevel: 10, threshold: 15, expiryDate: '2026-04-01', reservedAircraft: resolveAircraftIdentity('NA-304').tail },
    { customer: 'Nova Airlines', warehouse: 'Facility Alpha', part: 'Avionics Display', partNumber: 'AD-554', stockLevel: 1, threshold: 2, expiryDate: '2027-08-10', reservedAircraft: resolveAircraftIdentity('NA-305').tail },
    { customer: 'Global Airways', warehouse: 'Facility Beta', part: 'Brake Wear Indicator', partNumber: 'BWI-8821', stockLevel: 2, threshold: 4, expiryDate: '2026-03-30', reservedAircraft: resolveAircraftIdentity('GA-804').tail },
    { customer: 'Horizon Air', warehouse: 'Facility Delta', part: 'Cargo Door Seal', partNumber: 'CDS-992', stockLevel: 3, threshold: 2, expiryDate: '2029-01-15', reservedAircraft: resolveAircraftIdentity('HA-702').tail }
  ]
};