import fs from 'fs';

let nrCode = fs.readFileSync('client/src/pages/NonRoutines.tsx', 'utf8');

// Imports
if (!nrCode.includes('import { DynamicFilters, FilterField }')) {
  nrCode = nrCode.replace(
    'import { useState, useContext, useEffect, useMemo } from "react";',
    'import { useState, useContext, useEffect, useMemo } from "react";\nimport { DynamicFilters, FilterField } from "@/components/DynamicFilters";'
  );
}

// State updates
nrCode = nrCode.replace(
  'const [hideApproved, setHideApproved] = useState(true);\n  const [showAll, setShowAll] = useState(false);',
  'const [showPendingOnly, setShowPendingOnly] = useState(true);'
);
// In case it's slightly different
nrCode = nrCode.replace(
  'const [hideApproved, setHideApproved] = useState(true);',
  'const [showPendingOnly, setShowPendingOnly] = useState(true);'
);

// Logic updates
nrCode = nrCode.replace(
  `    if (!showAll) {
      result = result.filter(nr => nr.mroApprovalStatus !== 'Not Required' && nr.customerApprovalStatus !== 'Not Required');
    }

    // Hide approved
    if (hideApproved) {
      if (ctx?.userRole === 'MRO Admin') {
        result = result.filter(nr => !(nr.mroApprovalStatus === 'Approved' && nr.customerApprovalStatus === 'Approved'));
      } else {
        result = result.filter(nr => nr.customerApprovalStatus !== 'Approved');
      }
    }`,
  `    // Show Pending Approvals Only
    if (showPendingOnly) {
      if (ctx?.userRole === 'MRO Admin') {
        result = result.filter(nr => nr.mroApprovalStatus === 'Pending' || nr.customerApprovalStatus === 'Pending');
      } else {
        result = result.filter(nr => nr.customerApprovalStatus === 'Pending');
      }
    }`
);

// Fallback logic replace (if it was somehow different)
nrCode = nrCode.replace(
  `    // Hide approved
    if (hideApproved) {
      if (ctx?.userRole === 'MRO Admin') {
        result = result.filter(nr => nr.mroApprovalStatus !== 'Approved');
      } else {
        result = result.filter(nr => nr.customerApprovalStatus !== 'Approved');
      }
    }`,
  `    // Show Pending Approvals Only
    if (showPendingOnly) {
      if (ctx?.userRole === 'MRO Admin') {
        result = result.filter(nr => nr.mroApprovalStatus === 'Pending' || nr.customerApprovalStatus === 'Pending');
      } else {
        result = result.filter(nr => nr.customerApprovalStatus === 'Pending');
      }
    }`
);

// Update Sorting (Remove Not Required sort to bottom)
nrCode = nrCode.replace(
  `      const aNotReq = a.mroApprovalStatus === 'Not Required' || a.customerApprovalStatus === 'Not Required';
      const bNotReq = b.mroApprovalStatus === 'Not Required' || b.customerApprovalStatus === 'Not Required';
      
      if (aNotReq && !bNotReq) return 1;
      if (!aNotReq && bNotReq) return -1;`,
  ``
);

// UI Toggle update
nrCode = nrCode.replace(
  /<div className="flex items-center space-x-2">[\s\S]*?<Switch \s*id="show-all"[\s\S]*?\/>[\s\S]*?<Label htmlFor="show-all" className="cursor-pointer">Show All NRs<\/Label>[\s\S]*?<\/div>[\s\S]*?<div className="flex items-center space-x-2">[\s\S]*?<Switch \s*id="hide-approved"[\s\S]*?\/>[\s\S]*?<Label htmlFor="hide-approved" className="cursor-pointer">Hide Approved NRs<\/Label>[\s\S]*?<\/div>/,
  `<div className="flex items-center space-x-2">
              <Switch 
                id="show-pending" 
                checked={showPendingOnly}
                onCheckedChange={setShowPendingOnly}
              />
              <Label htmlFor="show-pending" className="cursor-pointer">Show Pending Approvals Only</Label>
            </div>`
);

nrCode = nrCode.replace(
  /<div className="flex items-center space-x-2">[\s\S]*?<Switch \s*id="hide-approved"[\s\S]*?\/>[\s\S]*?<Label htmlFor="hide-approved" className="cursor-pointer">Hide Approved NRs<\/Label>[\s\S]*?<\/div>/,
  `<div className="flex items-center space-x-2">
              <Switch 
                id="show-pending" 
                checked={showPendingOnly}
                onCheckedChange={setShowPendingOnly}
              />
              <Label htmlFor="show-pending" className="cursor-pointer">Show Pending Approvals Only</Label>
            </div>`
);


// Replace Filter Component
const filterFieldsCode = `
  const filterFields: FilterField[] = [
    { key: 'id', label: 'NR ID', defaultVisible: true },
    { key: 'aircraftId', label: 'Aircraft', defaultVisible: true },
    { key: 'workPackageId', label: 'Work Package', defaultVisible: false },
    { key: 'foundDuring', label: 'Found During', defaultVisible: false },
    { key: 'description', label: 'Description', defaultVisible: false },
    ...(ctx?.userRole === 'MRO Admin' ? [{ key: 'mroApprovalStatus', label: 'MRO Status', defaultVisible: false }] : []),
    { key: 'customerApprovalStatus', label: 'Customer Status', defaultVisible: false },
    { key: 'executionStatus', label: 'Execution', defaultVisible: false },
  ];
`;

nrCode = nrCode.replace('const [sortField', filterFieldsCode + '\n  const [sortField');

nrCode = nrCode.replace(
  /<Card className="mb-6 border-border\/50 bg-muted\/10">[\s\S]*?<\/Card>/,
  `<DynamicFilters fields={filterFields} filters={filters} setFilters={setFilters} />`
);

fs.writeFileSync('client/src/pages/NonRoutines.tsx', nrCode);
