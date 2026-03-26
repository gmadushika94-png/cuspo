import fs from 'fs';

// Fix ActionItems.tsx filtering to use all active aircrafts for the selected customer
let aiCode = fs.readFileSync('client/src/pages/ActionItems.tsx', 'utf8');

const aiFilterStr = `
    if (ctx?.userRole === 'MRO Admin') {
      const activeWPs = MOCK_DATA.activeWorkPackages.filter(wp => {
        if (ctx?.activeCustomer === 'ana') return wp.aircraft.operator === 'ANA Group';
        if (ctx?.activeCustomer === 'peach') return wp.aircraft.operator === 'Peach Aviation';
        if (ctx?.activeCustomer === 'skymark') return wp.aircraft.operator === 'Skymark Airlines';
        if (ctx?.activeCustomer === 'jal_cargo') return wp.aircraft.operator === 'JAL Cargo';
        return false;
      });
      const validAircraftIds = activeWPs.map(wp => wp.aircraft.id);
      return validAircraftIds.includes(item.aircraftId);
    }
    
    // Customer role: ANA Group default
    const activeWPs = MOCK_DATA.activeWorkPackages.filter(wp => wp.aircraft.operator === 'ANA Group');
    const validAircraftIds = activeWPs.map(wp => wp.aircraft.id);
    return validAircraftIds.includes(item.aircraftId);
`;

aiCode = aiCode.replace(
  /if \(ctx\?\.userRole === 'MRO Admin'\) \{[\s\S]*?return true; \/\/ Default for Customer role[\s\S]*?\}/,
  aiFilterStr
);

fs.writeFileSync('client/src/pages/ActionItems.tsx', aiCode);

// CustomerMaterials filtering
if (fs.existsSync('client/src/pages/CustomerMaterialResponsibility.tsx')) {
  let cmCode = fs.readFileSync('client/src/pages/CustomerMaterialResponsibility.tsx', 'utf8');
  // Need to make sure wp filter works
  cmCode = cmCode.replace(
    /let result = \[\.\.\.materials\];/,
    `let result = [...materials];
    
    const searchParams = new URLSearchParams(window.location.search);
    const wpFilter = searchParams.get('wp');
    if (wpFilter) {
      result = result.filter(m => m.workPackageId === wpFilter || m.workPackageId === \`JAL-\${wpFilter}\`);
    }`
  );
  fs.writeFileSync('client/src/pages/CustomerMaterialResponsibility.tsx', cmCode);
}

// Strip Report UI update in WorkPackages.tsx
let wpCode = fs.readFileSync('client/src/pages/WorkPackages.tsx', 'utf8');
wpCode = wpCode.replace(
  /<Button variant="outline" size="sm" className="gap-2">[\s\S]*?<Download className="w-4 h-4" \/>[\s\S]*?Strip Report \(PDF\/Excel\)[\s\S]*?<\/Button>/,
  `<Button variant="outline" size="sm" className="gap-2" onClick={() => alert('Downloading Strip Report (includes removed parts, installed parts, and relationships)')}>
                      <Download className="w-4 h-4" />
                      Strip Report
                    </Button>`
);

// We should also replace the Removed Parts table if it exists in the details tab with "Strip Report" view if needed, but for now we just change the button. Let's see if there's a Removed Parts table.
// In WP details, there is often a table for parts. 
fs.writeFileSync('client/src/pages/WorkPackages.tsx', wpCode);

