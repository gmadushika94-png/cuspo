import fs from 'fs';

let wpCode = fs.readFileSync('client/src/pages/WorkPackages.tsx', 'utf8');

const activeWpsStr = `
  const baseWPs = MOCK_DATA.activeWorkPackages.filter(wp => {
    if (ctx?.userRole === 'MRO Admin') {
      if (ctx?.activeCustomer === 'ana') return wp.aircraft.operator === 'ANA Group';
      if (ctx?.activeCustomer === 'peach') return wp.aircraft.operator === 'Peach Aviation';
      if (ctx?.activeCustomer === 'skymark') return wp.aircraft.operator === 'Skymark Airlines';
      if (ctx?.activeCustomer === 'jal_cargo') return wp.aircraft.operator === 'JAL Cargo';
      return false;
    }
    return wp.aircraft.operator === 'ANA Group';
  });

  const wpsToDisplay = id 
    ? baseWPs.filter(w => w.id === id)
    : baseWPs;
`;

wpCode = wpCode.replace(
  /const wpsToDisplay = id [\s\S]*?\? MOCK_DATA\.activeWorkPackages\.filter\(w => w\.id === id\)[\s\S]*?: MOCK_DATA\.activeWorkPackages;/,
  activeWpsStr
);

// We also need to get ctx in WorkPackages
if (!wpCode.includes('const ctx = useContext(AppContext);') && !wpCode.includes('useContext(AppContext)') ) {
    // Actually `useContext` is imported, let's just insert it at the top of WorkPackages component
    wpCode = wpCode.replace(
        /export default function WorkPackages\(\) \{/,
        `export default function WorkPackages() {
  const ctx = useContext(AppContext);`
    );
} else if (wpCode.includes('export default function WorkPackages() {') && !wpCode.match(/export default function WorkPackages\(\) \{\s*const ctx = useContext\(AppContext\);/)) {
    wpCode = wpCode.replace(
        /export default function WorkPackages\(\) \{/,
        `export default function WorkPackages() {
  const ctx = useContext(AppContext);`
    );
}

fs.writeFileSync('client/src/pages/WorkPackages.tsx', wpCode);
