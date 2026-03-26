import fs from 'fs';

// 1. Fix ActionItems.tsx (deduplication & generic logic)
let aiCode = fs.readFileSync('client/src/pages/ActionItems.tsx', 'utf8');

// The deduplication map
const aiDedupeStr = `
  const baseItems = (MOCK_DATA.actionItems || []).reduce((acc, item) => {
    // Only keep unique items by relatedItemId or id
    const key = item.relatedItemId || item.id;
    if (!acc.has(key)) {
      acc.set(key, item);
    }
    return acc;
  }, new Map()).values();

  const filteredItems = Array.from(baseItems).filter((item: any) => {
    if (doneItems.includes(item.id)) return false;
    
    if (item.type.includes('NR Approval') && item.relatedItemId) {
      const nr = MOCK_DATA.nonRoutines.find(n => n.id === item.relatedItemId);
      if (nr) {
        if (ctx?.userRole === 'MRO Admin' && nr.mroApprovalStatus === 'Approved') return false;
        if (ctx?.userRole === 'Customer' && nr.customerApprovalStatus === 'Approved') return false;
      }
    }
    
    // For Dashboard/WorkPackage linking: URL params support
    const searchParams = new URLSearchParams(window.location.search);
    const wpFilter = searchParams.get('wp');
    if (wpFilter) {
      if (item.workPackageId !== wpFilter && item.workPackageId !== \`JAL-\${wpFilter}\`) return false;
    }

    if (ctx?.userRole === 'MRO Admin') {
      if (ctx?.activeCustomer === 'ana') return item.aircraftId.includes('804A') || item.aircraftId.includes('52AN');
      if (ctx?.activeCustomer === 'peach') return item.aircraftId.includes('804P') || item.aircraftId.includes('805P');
      if (ctx?.activeCustomer === 'skymark') return item.aircraftId.includes('01S') || item.aircraftId.includes('02S');
      if (ctx?.activeCustomer === 'jal_cargo') return item.aircraftId.includes('861J');
      return true; // if no specific match, show them or filter out?
    }
    return true; // Default for Customer role - allow all that MOCK_DATA gives them (since we only show their aircraft)
  });
`;

aiCode = aiCode.replace(
  /const baseItems = \(MOCK_DATA\.actionItems \|\| \[\]\)\.filter\(item => \{[\s\S]*?\}\);/,
  aiDedupeStr
);

aiCode = aiCode.replace(
  /let result = \[\.\.\.baseItems\];/,
  `let result = [...filteredItems];`
);

fs.writeFileSync('client/src/pages/ActionItems.tsx', aiCode);

// 2. Fix NonRoutines sort logic for top pending, then approved, then not required
let nrCode = fs.readFileSync('client/src/pages/NonRoutines.tsx', 'utf8');

// Update sort logic
const nrSortStr = `
    // Sort
    result.sort((a, b) => {
      if (!showPendingOnly && sortField === 'id') {
        // Default sort behavior when not filtering by pending:
        // Pending > Approved > Not Required
        const getStatusWeight = (status: string) => {
          if (status === 'Pending') return 3;
          if (status === 'Approved') return 2;
          if (status === 'Not Required') return 1;
          return 0;
        };
        
        const statusA = ctx?.userRole === 'MRO Admin' ? a.mroApprovalStatus : a.customerApprovalStatus;
        const statusB = ctx?.userRole === 'MRO Admin' ? b.mroApprovalStatus : b.customerApprovalStatus;
        
        const weightA = getStatusWeight(statusA as string);
        const weightB = getStatusWeight(statusB as string);
        
        if (weightA !== weightB) {
          return weightB - weightA; // Higher weight (Pending) comes first
        }
      }

      let valA: any = a[sortField as keyof typeof a] || '';
      let valB: any = b[sortField as keyof typeof b] || '';
`;

nrCode = nrCode.replace(
  /\/\/ Sort\s*result\.sort\(\(a, b\) => \{\s*let valA: any = a\[sortField as keyof typeof a\] \|\| '';\s*let valB: any = b\[sortField as keyof typeof b\] \|\| '';/m,
  nrSortStr
);

// MRO approval status bug
nrCode = nrCode.replace(
  /baseNrs = baseNrs\.filter\(nr => nr\.mroApprovalStatus === 'Approved'\);/g,
  `// Customer sees Approved, but we also want a few Pending just for display as requested
      // Keep MRO Approved ones + first 3 Pending ones
      let pendingCount = 0;
      baseNrs = baseNrs.filter(nr => {
        if (nr.mroApprovalStatus === 'Approved') return true;
        if (nr.mroApprovalStatus === 'Pending' && pendingCount < 3) {
          pendingCount++;
          return true;
        }
        return false;
      });`
);

fs.writeFileSync('client/src/pages/NonRoutines.tsx', nrCode);


