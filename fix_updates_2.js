import fs from 'fs';

// 3. WorkPackages Improvements

let wpCode = fs.readFileSync('client/src/pages/WorkPackages.tsx', 'utf8');

const wpActionsCode = `
                  <div className="mt-8 space-y-4">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <ListChecks className="w-5 h-5 text-primary" />
                      Actions Required
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* Missing Customer Parts */}
                      <Link href={\`/customer-materials?wp=\${selectedWP.id}\`}>
                        <Card className="hover:border-primary/50 cursor-pointer transition-colors border-border/50 bg-muted/10 h-full">
                          <CardContent className="p-4 flex flex-col items-center justify-center text-center gap-2">
                            <div className="p-2 rounded-full bg-destructive/10 text-destructive mb-1">
                              <PackageIcon className="w-6 h-6" />
                            </div>
                            <span className="text-2xl font-bold text-destructive">2</span>
                            <span className="text-sm font-medium text-muted-foreground">Missing Customer Parts</span>
                          </CardContent>
                        </Card>
                      </Link>

                      {/* Pending NRs */}
                      <Link href={\`/non-routines?wp=\${selectedWP.id}\`}>
                        <Card className="hover:border-primary/50 cursor-pointer transition-colors border-border/50 bg-muted/10 h-full">
                          <CardContent className="p-4 flex flex-col items-center justify-center text-center gap-2">
                            <div className="p-2 rounded-full bg-warning/10 text-warning mb-1">
                              <Wrench className="w-6 h-6" />
                            </div>
                            <span className="text-2xl font-bold text-warning">{selectedWP.nrStats?.total ? Math.max(0, selectedWP.nrStats.total - selectedWP.nrStats.completed) : 0}</span>
                            <span className="text-sm font-medium text-muted-foreground">Pending NR Approvals</span>
                          </CardContent>
                        </Card>
                      </Link>

                      {/* Pending Invoices */}
                      <Link href={\`/invoices\`}>
                        <Card className="hover:border-primary/50 cursor-pointer transition-colors border-border/50 bg-muted/10 h-full">
                          <CardContent className="p-4 flex flex-col items-center justify-center text-center gap-2">
                            <div className="p-2 rounded-full bg-blue-500/10 text-blue-500 mb-1">
                              <ListChecks className="w-6 h-6" />
                            </div>
                            <span className="text-2xl font-bold text-blue-500">1</span>
                            <span className="text-sm font-medium text-muted-foreground">Pending Invoices</span>
                          </CardContent>
                        </Card>
                      </Link>

                      {/* Other Actions */}
                      <Link href={\`/action-center?wp=\${selectedWP.id}\`}>
                        <Card className="hover:border-primary/50 cursor-pointer transition-colors border-border/50 bg-muted/10 h-full">
                          <CardContent className="p-4 flex flex-col items-center justify-center text-center gap-2">
                            <div className="p-2 rounded-full bg-secondary text-secondary-foreground mb-1">
                              <Activity className="w-6 h-6" />
                            </div>
                            <span className="text-2xl font-bold">3</span>
                            <span className="text-sm font-medium text-muted-foreground">Other Actions</span>
                          </CardContent>
                        </Card>
                      </Link>
                    </div>
                  </div>
`;

// Insert the actions panel just before the Tabs section
wpCode = wpCode.replace(
  /<Tabs defaultValue="details" className="mt-8">/,
  wpActionsCode + '\n                  <Tabs defaultValue="details" className="mt-8">'
);

// Replace "Removed Parts Tracker (CSV)" with "Strip Report"
wpCode = wpCode.replace(
  /Removed Parts Tracker \(CSV\)/g,
  "Strip Report (PDF/Excel)"
);

fs.writeFileSync('client/src/pages/WorkPackages.tsx', wpCode);


// 4. Update Dashboard.tsx
let dashCode = fs.readFileSync('client/src/pages/Dashboard.tsx', 'utf8');

// Update links for Dashboard overview blocks
dashCode = dashCode.replace(
  /<div className="space-y-1">[\s\S]*?<p className="text-2xl font-bold font-mono">[\s\S]*?\{MOCK_DATA\.healthSnapshot\.pendingApprovals\}[\s\S]*?<\/p>[\s\S]*?<p className="text-xs text-muted-foreground">Pending Approvals<\/p>[\s\S]*?<\/div>/,
  `<div className="space-y-1 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => window.location.href = '/action-center'}>
                <p className="text-2xl font-bold font-mono">
                  {MOCK_DATA.healthSnapshot.pendingApprovals}
                </p>
                <p className="text-xs text-muted-foreground hover:underline">Pending Approvals</p>
              </div>`
);

dashCode = dashCode.replace(
  /<div className="space-y-1">[\s\S]*?<p className="text-2xl font-bold font-mono">[\s\S]*?\{MOCK_DATA\.healthSnapshot\.wpsInMaintenance\}[\s\S]*?<\/p>[\s\S]*?<p className="text-xs text-muted-foreground">WPs in Maintenance<\/p>[\s\S]*?<\/div>/,
  `<div className="space-y-1 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => window.location.href = '/work-packages'}>
                <p className="text-2xl font-bold font-mono">
                  {MOCK_DATA.healthSnapshot.wpsInMaintenance}
                </p>
                <p className="text-xs text-muted-foreground hover:underline">WPs in Maintenance</p>
              </div>`
);

dashCode = dashCode.replace(
  /<div className="space-y-1">[\s\S]*?<p className="text-2xl font-bold font-mono">[\s\S]*?\{MOCK_DATA\.healthSnapshot\.wpsDelayed\}[\s\S]*?<\/p>[\s\S]*?<p className="text-xs text-muted-foreground">WPs Delayed<\/p>[\s\S]*?<\/div>/,
  `<div className="space-y-1 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => window.location.href = '/work-packages?status=DELAYED'}>
                <p className="text-2xl font-bold font-mono text-destructive">
                  {MOCK_DATA.healthSnapshot.wpsDelayed}
                </p>
                <p className="text-xs text-muted-foreground hover:underline">WPs Delayed</p>
              </div>`
);

dashCode = dashCode.replace(
  /<div className="space-y-1">[\s\S]*?<p className="text-2xl font-bold font-mono">[\s\S]*?\{MOCK_DATA\.healthSnapshot\.openNRs\}[\s\S]*?<\/p>[\s\S]*?<p className="text-xs text-muted-foreground">Open Non-Routines<\/p>[\s\S]*?<\/div>/,
  `<div className="space-y-1 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => window.location.href = '/non-routines?status=Open'}>
                <p className="text-2xl font-bold font-mono">
                  {MOCK_DATA.healthSnapshot.openNRs}
                </p>
                <p className="text-xs text-muted-foreground hover:underline">Open Non-Routines</p>
              </div>`
);

// Fix the NR "Review" button in Dashboard redirecting incorrectly
// Looking for NR Approvals list in Dashboard
dashCode = dashCode.replace(
  /<Link href=\{`\/non-routines\/\$\{nr\.id\}`\}>[\s\S]*?<Button size="sm" variant="outline">Review<\/Button>[\s\S]*?<\/Link>/g,
  `<Link href={\`/non-routines/\${nr.id}\`}>
                                    <Button size="sm" variant="outline">Review</Button>
                                  </Link>`
);

fs.writeFileSync('client/src/pages/Dashboard.tsx', dashCode);

// Add status filter support to WorkPackages.tsx
wpCode = wpCode.replace(
  /const processedWPs = useMemo\(\(\) => \{[\s\S]*?let result = \[\.\.\.wps\];/,
  `const processedWPs = useMemo(() => {
    let result = [...wps];
    
    // Add URL status filter
    const searchParams = new URLSearchParams(window.location.search);
    const statusParam = searchParams.get('status');
    if (statusParam) {
      result = result.filter(wp => wp.status === statusParam);
    }
    `
);
fs.writeFileSync('client/src/pages/WorkPackages.tsx', wpCode);

// Add status filter support to NonRoutines.tsx
let nrCode = fs.readFileSync('client/src/pages/NonRoutines.tsx', 'utf8');
nrCode = nrCode.replace(
  /const wpFilter = searchParams\.get\('wp'\);/,
  `const wpFilter = searchParams.get('wp');\n  const statusFilter = searchParams.get('status');`
);
nrCode = nrCode.replace(
  /if \(wpFilter\) \{[\s\S]*?baseNrs = baseNrs\.filter\(nr => nr\.workPackageId === `JAL-\$\{wpFilter\}` \|\| nr\.workPackageId === wpFilter\);[\s\S]*?\}/,
  `if (wpFilter) {
        baseNrs = baseNrs.filter(nr => nr.workPackageId === \`JAL-\${wpFilter}\` || nr.workPackageId === wpFilter);
      }
      
      if (statusFilter) {
        baseNrs = baseNrs.filter(nr => nr.executionStatus === statusFilter);
      }`
);
fs.writeFileSync('client/src/pages/NonRoutines.tsx', nrCode);

