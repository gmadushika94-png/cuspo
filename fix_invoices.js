import fs from 'fs';

// Update WorkPackages invoice link
let wpCode = fs.readFileSync('client/src/pages/WorkPackages.tsx', 'utf8');
wpCode = wpCode.replace(
  /<Link href=\{`\/invoices`\}>/,
  `<Link href={\`/invoices?wp=\${selectedWP.id}\`}>`
);
fs.writeFileSync('client/src/pages/WorkPackages.tsx', wpCode);

// Add query param filtering to Invoices.tsx
if (fs.existsSync('client/src/pages/Invoices.tsx')) {
  let invCode = fs.readFileSync('client/src/pages/Invoices.tsx', 'utf8');
  
  // Extract useMemo block for processing invoices
  if (invCode.includes('useMemo(() => {') && !invCode.includes("searchParams.get('wp')")) {
    invCode = invCode.replace(
      /const processedInvoices = useMemo\(\(\) => \{[\s\S]*?let result = \[\.\.\.invoices\];/,
      `const processedInvoices = useMemo(() => {
    let result = [...invoices];
    
    const searchParams = new URLSearchParams(window.location.search);
    const wpFilter = searchParams.get('wp');
    if (wpFilter) {
      // Invoices in mock data only have aircraftId right now, but let's assume if there's a wpFilter, 
      // we filter by aircraftId of that WP.
      const wp = MOCK_DATA.activeWorkPackages.find(w => w.id === wpFilter || \`JAL-\${w.id}\` === wpFilter);
      if (wp) {
        result = result.filter(inv => inv.aircraftId === wp.aircraft.id);
      }
    }
`
    );
    fs.writeFileSync('client/src/pages/Invoices.tsx', invCode);
  }
}

