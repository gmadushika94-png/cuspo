const fs = require('fs');

const code = fs.readFileSync('client/src/lib/mockData.ts', 'utf8');

const replacement = `const generateWP = (id: string, operator: string, reg: string, type: string, status: any, title: string, progress: number, daysRemaining: number, delayDays: number = 0, delayCause: string = '') => ({
  id, title, aircraft: { id: reg, registration: reg, type, operator },
  status, progress, startDate: "2024-02-10", plannedEndDate: "Mar " + (10 + daysRemaining), location: ["Naha", "Haneda", "Narita", "Osaka"][Math.floor(Math.random() * 4)],
  type: title, aog: status === 'DELAYED', delayDays: status === 'DELAYED' ? delayDays : undefined, delayCause: status === 'DELAYED' ? delayCause : undefined, daysRemaining,
  tasks: { total: 1000 + Math.floor(progress * 10), completed: Math.floor(progress * 10), open: 1000, nr: 5 },
  nrStats: { total: 20 + (progress % 10), completed: Math.floor((20 + (progress % 10)) * (progress/100)) }
});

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
            { id: "CR-002", name: "Material Cap", type: "Material", capType: "Free Price Cap", groupingLevel: "Work Package", unit: "JPY", total: 30000000, consumed: 20400000 }
          ]
        },
        {
          id: "Line 3", name: "Mixed Coverage",
          rules: [
            { id: "CR-003", name: "Labor", type: "Resource", capType: "Free Quantity Cap", groupingLevel: "Work Package", unit: "JPY", total: 50000000, consumed: 0 },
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
            { id: "CR-002", name: "Material Cap", type: "Material", capType: "Free Price Cap", groupingLevel: "Work Package", unit: "JPY", total: 12000000, consumed: 5040000 }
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
            { id: "CR-002", name: "Material Cap", type: "Material", capType: "Free Price Cap", groupingLevel: "Work Package", unit: "JPY", total: 6000000, consumed: 3300000 }
          ]
        }
      ]
    }
  ] as Contract[],
  nonRoutines: generatedWPs.flatMap(wp => [
    { id: \`NR-\${wp.id}-1\`, workPackageId: wp.id, foundDuring: "TSK-01", description: "Skin Corrosion", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-001", estimatedCost: 150000, scheduleImpactDays: 0, scheduledEndDate: "2024-10-30", executionStatus: "In Work", approvalStatus: "Approved", approvalType: "Quantity Cap Exceeded", raisedDate: "2024-10-28", aircraftId: wp.aircraft.id, estimatedLaborImpact: 2 },
    { id: \`NR-\${wp.id}-2\`, workPackageId: wp.id, foundDuring: "TSK-02", description: "Wiring Damage", contractLineId: "CL-AIRFRAME", contractRuleId: "CR-002", estimatedCost: 50000, scheduleImpactDays: 0, scheduledEndDate: "2024-10-30", executionStatus: "Open", approvalStatus: "Pending", approvalType: "Material Cap Exceedance", raisedDate: "2024-10-29", aircraftId: wp.aircraft.id, estimatedLaborImpact: 3 }
  ]) as NonRoutine[],
  actionItems: generatedWPs.flatMap(wp => [
    { id: \`ACT-\${wp.id}-1\`, type: "NR Approval", aircraftId: wp.aircraft.id, workPackageId: wp.id, dueDate: "2026-03-10", priority: "High", status: "Pending", relatedItemId: \`NR-\${wp.id}-2\` },
    { id: \`ACT-\${wp.id}-2\`, type: "NR Approval", aircraftId: wp.aircraft.id, workPackageId: wp.id, dueDate: "2026-03-11", priority: "Medium", status: "Pending", relatedItemId: \`NR-\${wp.id}-1\` }
  ]) as any[],
  customerMaterials: generatedWPs.flatMap(wp => [
    { aircraftId: wp.aircraft.id, workPackageId: wp.id, part: "Hydraulic Pump", partNumber: "HP-447", qty: 1, status: "Pending" },
    { aircraftId: wp.aircraft.id, workPackageId: wp.id, part: "Cabin Air Filter", partNumber: "CAF-220", qty: 4, status: "Received" }
  ]),
  removedParts: generatedWPs.flatMap(wp => [
    { aircraftId: wp.aircraft.id, workPackageId: wp.id, part: "Brake Assembly", serialNumber: "SN-55210", removalDate: "2026-03-09" },
    { aircraftId: wp.aircraft.id, workPackageId: wp.id, part: "Wiring Harness", serialNumber: "SN-11223", removalDate: "2026-03-11" }
  ]),
`;

const lines = code.split('\n');
const mockDataIndex = lines.findIndex(line => line.includes('// Mock Data Store - JAL Specific (IFS Style)'));

let invoicesIndex = -1;
for (let i = mockDataIndex; i < lines.length; i++) {
  if (lines[i].includes('alerts: [')) {
    invoicesIndex = i;
    break;
  }
}

const newCode = lines.slice(0, mockDataIndex).join('\n') + '\n' + replacement + '  ' + lines.slice(invoicesIndex).join('\n');
fs.writeFileSync('client/src/lib/mockData.ts', newCode);
