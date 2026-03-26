import fs from 'fs';

// 1. Update NonRoutines.tsx
let nrCode = fs.readFileSync('client/src/pages/NonRoutines.tsx', 'utf8');

// Update states
nrCode = nrCode.replace(
  'const [hideApproved, setHideApproved] = useState(true);',
  'const [hideApproved, setHideApproved] = useState(true);\n  const [showAll, setShowAll] = useState(false);'
);

// Update processedNrs logic
nrCode = nrCode.replace(
  `    // Hide approved
    if (hideApproved) {
      if (ctx?.userRole === 'MRO Admin') {
        result = result.filter(nr => nr.mroApprovalStatus !== 'Approved');
      } else {
        result = result.filter(nr => nr.customerApprovalStatus !== 'Approved');
      }
    }`,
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
    }`
);

// Update sorting logic
nrCode = nrCode.replace(
  `    // Sort
    result.sort((a, b) => {
      let valA: any = a[sortField as keyof typeof a] || '';
      let valB: any = b[sortField as keyof typeof b] || '';`,
  `    // Sort
    result.sort((a, b) => {
      const aNotReq = a.mroApprovalStatus === 'Not Required' || a.customerApprovalStatus === 'Not Required';
      const bNotReq = b.mroApprovalStatus === 'Not Required' || b.customerApprovalStatus === 'Not Required';
      
      if (aNotReq && !bNotReq) return 1;
      if (!aNotReq && bNotReq) return -1;

      let valA: any = a[sortField as keyof typeof a] || '';
      let valB: any = b[sortField as keyof typeof b] || '';`
);

// Update Toggles UI
nrCode = nrCode.replace(
  `<Switch 
                id="hide-approved" 
                checked={hideApproved}
                onCheckedChange={setHideApproved}
              />
              <Label htmlFor="hide-approved" className="cursor-pointer">Hide Approved NRs</Label>`,
  `<Switch 
                id="show-all" 
                checked={showAll}
                onCheckedChange={setShowAll}
              />
              <Label htmlFor="show-all" className="cursor-pointer">Show All NRs</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch 
                id="hide-approved" 
                checked={hideApproved}
                onCheckedChange={setHideApproved}
              />
              <Label htmlFor="hide-approved" className="cursor-pointer">Hide Approved NRs</Label>`
);

// Add Filters Card
nrCode = nrCode.replace(
  '<Card className="card-technical">\n          <div className="overflow-x-auto max-h-[650px] overflow-y-auto">',
  `<Card className="mb-6 border-border/50 bg-muted/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-4 text-sm font-semibold">
              <Filter className="w-4 h-4" /> Filters
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1.5"><Label className="text-xs text-muted-foreground uppercase font-semibold">NR ID</Label><Input placeholder="Filter NR ID..." value={filters.id} onChange={e => setFilters({...filters, id: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><Label className="text-xs text-muted-foreground uppercase font-semibold">Aircraft</Label><Input placeholder="Filter Aircraft..." value={filters.aircraftId} onChange={e => setFilters({...filters, aircraftId: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><Label className="text-xs text-muted-foreground uppercase font-semibold">Work Package</Label><Input placeholder="Filter WP..." value={filters.workPackageId} onChange={e => setFilters({...filters, workPackageId: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><Label className="text-xs text-muted-foreground uppercase font-semibold">Found During</Label><Input placeholder="Filter Found During..." value={filters.foundDuring} onChange={e => setFilters({...filters, foundDuring: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><Label className="text-xs text-muted-foreground uppercase font-semibold">Description</Label><Input placeholder="Filter Description..." value={filters.description} onChange={e => setFilters({...filters, description: e.target.value})} className="h-8 text-xs" /></div>
              {ctx?.userRole === 'MRO Admin' && (
                 <div className="space-y-1.5"><Label className="text-xs text-muted-foreground uppercase font-semibold">MRO Status</Label><Input placeholder="Filter MRO Status..." value={filters.mroApprovalStatus} onChange={e => setFilters({...filters, mroApprovalStatus: e.target.value})} className="h-8 text-xs" /></div>
              )}
              <div className="space-y-1.5"><Label className="text-xs text-muted-foreground uppercase font-semibold">Customer Status</Label><Input placeholder="Filter Customer Status..." value={filters.customerApprovalStatus} onChange={e => setFilters({...filters, customerApprovalStatus: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><Label className="text-xs text-muted-foreground uppercase font-semibold">Execution</Label><Input placeholder="Filter Execution..." value={filters.executionStatus} onChange={e => setFilters({...filters, executionStatus: e.target.value})} className="h-8 text-xs" /></div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-technical">
          <div className="overflow-x-auto max-h-[650px] overflow-y-auto">`
);

// Remove inputs from headers and rename headers
nrCode = nrCode.replace(
  /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.id} onChange=\{e => setFilters\(\{\.\.\.filters, id: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
  `<div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('id')}>NR ID <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
);
nrCode = nrCode.replace(
  /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.aircraftId} onChange=\{e => setFilters\(\{\.\.\.filters, aircraftId: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
  `<div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('aircraftId')}>Aircraft <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
);
nrCode = nrCode.replace(
  /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.workPackageId} onChange=\{e => setFilters\(\{\.\.\.filters, workPackageId: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
  `<div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('workPackageId')}>Work Package <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
);
nrCode = nrCode.replace(
  /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.foundDuring} onChange=\{e => setFilters\(\{\.\.\.filters, foundDuring: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
  `<div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('foundDuring')}>Found During <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
);
nrCode = nrCode.replace(
  /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.description} onChange=\{e => setFilters\(\{\.\.\.filters, description: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
  `<div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('description')}>Description <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
);
nrCode = nrCode.replace(
  /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.mroApprovalStatus} onChange=\{e => setFilters\(\{\.\.\.filters, mroApprovalStatus: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
  `<div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('mroApprovalStatus')}>MRO APPROVAL STATUS <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
);
nrCode = nrCode.replace(
  /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.customerApprovalStatus} onChange=\{e => setFilters\(\{\.\.\.filters, customerApprovalStatus: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
  `<div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('customerApprovalStatus')}>CUSTOMER APPROVAL STATUS <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
);
nrCode = nrCode.replace(
  /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.executionStatus} onChange=\{e => setFilters\(\{\.\.\.filters, executionStatus: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
  `<div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('executionStatus')}>Execution <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
);

fs.writeFileSync('client/src/pages/NonRoutines.tsx', nrCode);


// 2. Update ActionItems.tsx
let aiCode = fs.readFileSync('client/src/pages/ActionItems.tsx', 'utf8');

if (!aiCode.includes('doneItems')) {
  aiCode = aiCode.replace(
    'const [filters, setFilters] = useState',
    `const [doneItems, setDoneItems] = useState<string[]>([]);\n  const [filters, setFilters] = useState`
  );

  aiCode = aiCode.replace(
    'const baseItems = (MOCK_DATA.actionItems || []).filter(item => {',
    `const baseItems = (MOCK_DATA.actionItems || []).filter(item => {
    if (doneItems.includes(item.id)) return false;
    
    if (item.type.includes('NR Approval') && item.relatedItemId) {
      const nr = MOCK_DATA.nonRoutines.find(n => n.id === item.relatedItemId);
      if (nr) {
        if (ctx?.userRole === 'MRO Admin' && nr.mroApprovalStatus === 'Approved') return false;
        if (ctx?.userRole === 'Customer' && nr.customerApprovalStatus === 'Approved') return false;
      }
    }`
  );

  aiCode = aiCode.replace(
    '<Button size="sm" variant="outline">Review</Button>',
    `<div className="flex justify-end gap-2"><Button size="sm" variant="outline">Review</Button><Button size="sm" onClick={() => setDoneItems(prev => [...prev, item.id])}>Mark as Done</Button></div>`
  );

  // Add Filters Card
  aiCode = aiCode.replace(
    '<Card className="card-technical">\n          <div className="overflow-x-auto max-h-[650px] overflow-y-auto">',
    `<Card className="mb-6 border-border/50 bg-muted/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-4 text-sm font-semibold">
              <Search className="w-4 h-4" /> Filters
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Action Type</label><Input placeholder="Filter Type..." value={filters.type} onChange={e => setFilters({...filters, type: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Priority</label><Input placeholder="Filter Priority..." value={filters.priority} onChange={e => setFilters({...filters, priority: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Aircraft</label><Input placeholder="Filter Aircraft..." value={filters.aircraftId} onChange={e => setFilters({...filters, aircraftId: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Sch. Departure</label><Input placeholder="Filter Date..." value={filters.dueDate} onChange={e => setFilters({...filters, dueDate: e.target.value})} className="h-8 text-xs" /></div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-technical">
          <div className="overflow-x-auto max-h-[650px] overflow-y-auto">`
  );

  // Remove inputs from headers
  aiCode = aiCode.replace(
    /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.type} onChange=\{e => setFilters\(\{\.\.\.filters, type: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
    `<div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('type')}>Action Type <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
  );
  aiCode = aiCode.replace(
    /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.priority} onChange=\{e => setFilters\(\{\.\.\.filters, priority: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
    `<div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('priority')}>Priority <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
  );
  aiCode = aiCode.replace(
    /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.aircraftId} onChange=\{e => setFilters\(\{\.\.\.filters, aircraftId: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
    `<div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('aircraftId')}>Aircraft <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
  );
  aiCode = aiCode.replace(
    /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.dueDate} onChange=\{e => setFilters\(\{\.\.\.filters, dueDate: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
    `<div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('dueDate')}>Sch. Departure <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
  );
  
  fs.writeFileSync('client/src/pages/ActionItems.tsx', aiCode);
}


// 3. Update CustomerMaterialResponsibility.tsx
let cmCode = fs.readFileSync('client/src/pages/CustomerMaterialResponsibility.tsx', 'utf8');

if (!cmCode.includes('<Card className="mb-6 border-border/50 bg-muted/10">')) {
  cmCode = cmCode.replace(
    '<Card className="card-technical overflow-hidden border-t-4 border-t-primary">\n          <div className="overflow-x-auto max-h-[650px] overflow-y-auto">',
    `<Card className="mb-6 border-border/50 bg-muted/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-4 text-sm font-semibold">
              <Search className="w-4 h-4" /> Filters
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Aircraft</label><Input placeholder="Filter..." value={filters.aircraftId} onChange={e => setFilters({...filters, aircraftId: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Work Package</label><Input placeholder="Filter..." value={filters.workPackageId} onChange={e => setFilters({...filters, workPackageId: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Part Name</label><Input placeholder="Filter..." value={filters.part} onChange={e => setFilters({...filters, part: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Part Number</label><Input placeholder="Filter..." value={filters.partNumber} onChange={e => setFilters({...filters, partNumber: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Qty</label><Input placeholder="Filter..." value={filters.qty} onChange={e => setFilters({...filters, qty: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Fulfillment Method</label><Input placeholder="Filter..." value={filters.fulfillmentMethod} onChange={e => setFilters({...filters, fulfillmentMethod: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">ETA</label><Input placeholder="Filter..." value={filters.eta} onChange={e => setFilters({...filters, eta: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Status</label><Input placeholder="Filter..." value={filters.status} onChange={e => setFilters({...filters, status: e.target.value})} className="h-8 text-xs" /></div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-technical overflow-hidden border-t-4 border-t-primary">
          <div className="overflow-x-auto max-h-[650px] overflow-y-auto">`
  );

  // Clean headers
  cmCode = cmCode.replace(
    /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.aircraftId} onChange=\{e => setFilters\(\{\.\.\.filters, aircraftId: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
    `<div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('aircraftId')}>Aircraft <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
  );
  cmCode = cmCode.replace(
    /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.workPackageId} onChange=\{e => setFilters\(\{\.\.\.filters, workPackageId: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
    `<div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('workPackageId')}>Work Package <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
  );
  cmCode = cmCode.replace(
    /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.part} onChange=\{e => setFilters\(\{\.\.\.filters, part: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
    `<div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('part')}>Part Name <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
  );
  cmCode = cmCode.replace(
    /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.partNumber} onChange=\{e => setFilters\(\{\.\.\.filters, partNumber: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
    `<div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('partNumber')}>Part Number <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
  );
  cmCode = cmCode.replace(
    /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.qty} onChange=\{e => setFilters\(\{\.\.\.filters, qty: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
    `<div className="flex items-center justify-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('qty')}>Qty <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
  );
  cmCode = cmCode.replace(
    /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.fulfillmentMethod} onChange=\{e => setFilters\(\{\.\.\.filters, fulfillmentMethod: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
    `<div className="flex items-center justify-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('fulfillmentMethod')}>Fulfillment Method <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
  );
  cmCode = cmCode.replace(
    /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.eta} onChange=\{e => setFilters\(\{\.\.\.filters, eta: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
    `<div className="flex items-center justify-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('eta')}>ETA <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
  );
  cmCode = cmCode.replace(
    /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.status} onChange=\{e => setFilters\(\{\.\.\.filters, status: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
    `<div className="flex items-center justify-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('status')}>Status <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
  );
  fs.writeFileSync('client/src/pages/CustomerMaterialResponsibility.tsx', cmCode);
}


// 4. Update Inventory.tsx
let invCode = fs.readFileSync('client/src/pages/Inventory.tsx', 'utf8');

if (!invCode.includes('<Card className="mb-6 border-border/50 bg-muted/10">')) {
  invCode = invCode.replace(
    '<Card className="card-technical overflow-hidden border-t-4 border-t-primary">\n          <div className="overflow-x-auto max-h-[650px] overflow-y-auto">',
    `<Card className="mb-6 border-border/50 bg-muted/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-4 text-sm font-semibold">
              <Search className="w-4 h-4" /> Filters
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Warehouse</label><Input placeholder="Filter..." value={filters.warehouse} onChange={e => setFilters({...filters, warehouse: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Part Number</label><Input placeholder="Filter..." value={filters.partNumber} onChange={e => setFilters({...filters, partNumber: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Part Name</label><Input placeholder="Filter..." value={filters.part} onChange={e => setFilters({...filters, part: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Stock Level</label><Input placeholder="Filter..." value={filters.stockLevel} onChange={e => setFilters({...filters, stockLevel: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Threshold</label><Input placeholder="Filter..." value={filters.threshold} onChange={e => setFilters({...filters, threshold: e.target.value})} className="h-8 text-xs" /></div>
              <div className="space-y-1.5"><label className="text-xs text-muted-foreground uppercase font-semibold">Expiry / Due Date</label><Input placeholder="Filter..." value={filters.expiryDate} onChange={e => setFilters({...filters, expiryDate: e.target.value})} className="h-8 text-xs" /></div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-technical overflow-hidden border-t-4 border-t-primary">
          <div className="overflow-x-auto max-h-[650px] overflow-y-auto">`
  );

  // Clean headers
  invCode = invCode.replace(
    /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.warehouse} onChange=\{e => setFilters\(\{\.\.\.filters, warehouse: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
    `<div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('warehouse')}>Warehouse <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
  );
  invCode = invCode.replace(
    /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.partNumber} onChange=\{e => setFilters\(\{\.\.\.filters, partNumber: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
    `<div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('partNumber')}>Part Number <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
  );
  invCode = invCode.replace(
    /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.part} onChange=\{e => setFilters\(\{\.\.\.filters, part: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
    `<div className="flex items-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('part')}>Part Name <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
  );
  invCode = invCode.replace(
    /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.stockLevel} onChange=\{e => setFilters\(\{\.\.\.filters, stockLevel: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
    `<div className="flex items-center justify-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('stockLevel')}>Stock Level <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
  );
  invCode = invCode.replace(
    /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.threshold} onChange=\{e => setFilters\(\{\.\.\.filters, threshold: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
    `<div className="flex items-center justify-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('threshold')}>Threshold <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
  );
  invCode = invCode.replace(
    /<div className="flex flex-col gap-2">[\s\S]*?<Input placeholder="Filter\.\.\." value={filters\.expiryDate} onChange=\{e => setFilters\(\{\.\.\.filters, expiryDate: e\.target\.value\}\)\} className="h-7 text-xs font-normal" \/>\s*<\/div>/g,
    `<div className="flex items-center justify-center gap-1 cursor-pointer hover:text-foreground" onClick={() => toggleSort('expiryDate')}>Expiry / Due Date <ArrowUpDown className="w-3 h-3 opacity-50" /></div>`
  );

  fs.writeFileSync('client/src/pages/Inventory.tsx', invCode);
}


// 5. Update NonRoutineDetail.tsx
let nrDetCode = fs.readFileSync('client/src/pages/NonRoutineDetail.tsx', 'utf8');

// Fix state issue
if (nrDetCode.includes('const [nr, setNr] = useState(originalNr);')) {
  nrDetCode = nrDetCode.replace(
    'const originalNr = MOCK_DATA.nonRoutines.find(n => n.id === id);\n  const [nr, setNr] = useState(originalNr);',
    `const [refresh, setRefresh] = useState(0);\n  const nr = MOCK_DATA.nonRoutines.find(n => n.id === id);`
  );

  nrDetCode = nrDetCode.replace(
    'let updatedNr = { ...nr };',
    'if(!nr) return;\n    let updatedNr = { ...nr };'
  );

  nrDetCode = nrDetCode.replace(
    'setNr(updatedNr);',
    'setRefresh(r => r + 1);'
  );
}

// Fix Cap Exceedance Text
nrDetCode = nrDetCode.replace(
  /<div className="flex justify-between font-medium">[\s\S]*?<span className="text-foreground">Quantity Cap Exceedance:<\/span>[\s\S]*?<span className=\{`font-mono text-base \$\{nr\.approvalType === 'Quantity Cap Exceeded' \? 'text-destructive' : 'text-foreground'\}`\}>[\s\S]*?\{nr\.approvalType === 'Quantity Cap Exceeded'[\s\S]*?\? \(appliedRule\.groupingLevel === 'Non-Routine'[\s\S]*?\? `\$\{Math\.max\(0, \(nr\.laborDetails \? nr\.laborDetails\.reduce\(\(sum, l\) => sum \+ l\.hours, 0\) : 0\) - \(appliedLine\.rules\.find\(r => r\.capType === 'Free Quantity Cap' && r\.groupingLevel === 'Non-Routine'\)\?\.total \|\| 0\)\)\} hours`[\s\S]*?\: `\$\{Math\.max\(1, Math\.round\(nr\.estimatedLaborImpact \* 0\.4\)\)\} hours`\)[\s\S]*?: 'None'\}[\s\S]*?<\/span>[\s\S]*?<\/div>[\s\S]*?<div className="flex justify-between font-medium">[\s\S]*?<span className="text-foreground">Price Cap Exceedance:<\/span>[\s\S]*?<span className=\{`font-mono text-base \$\{nr\.approvalType === 'Material Cap Exceedance' \? 'text-destructive' : 'text-foreground'\}`\}>[\s\S]*?\{nr\.approvalType === 'Material Cap Exceedance'[\s\S]*?\? \(appliedRule\.groupingLevel === 'Non-Routine'[\s\S]*?\? `¥\$\{Math\.max\(0, \(nr\.partsDetails \? nr\.partsDetails\.reduce\(\(sum, p\) => sum \+ \(p\.cost \* p\.qty\), 0\) : 0\) - \(appliedLine\.rules\.find\(r => r\.capType === 'Free Price Cap' && r\.groupingLevel === 'Non-Routine'\)\?\.total \|\| 0\)\)\.toLocaleString\(\)\}`[\s\S]*?\: `¥\$\{\(nr\.capExceededAmount \|\| Math\.max\(5000, Math\.round\(nr\.estimatedCost \* 0\.15\)\)\)\.toLocaleString\(\)\}`\)[\s\S]*?: 'None'\}[\s\S]*?<\/span>[\s\S]*?<\/div>/,
  `{(() => {
    const laborTotal = nr.laborDetails ? nr.laborDetails.reduce((sum, l) => sum + l.hours, 0) : 0;
    const partsTotal = nr.partsDetails ? nr.partsDetails.reduce((sum, p) => sum + (p.cost * p.qty), 0) : 0;
    
    let qtyExceedanceText = 'None';
    let priceExceedanceText = 'None';
    let hasQtyExceed = false;
    let hasPriceExceed = false;
    
    if (appliedRule && appliedRule.groupingLevel === 'Non-Routine') {
      const qtyCap = appliedLine?.rules.find(r => r.capType === 'Free Quantity Cap' && r.groupingLevel === 'Non-Routine')?.total || 0;
      const priceCap = appliedLine?.rules.find(r => r.capType === 'Free Price Cap' && r.groupingLevel === 'Non-Routine')?.total || 0;
      
      if (qtyCap > 0 && laborTotal > qtyCap) {
        hasQtyExceed = true;
        qtyExceedanceText = \`\${laborTotal - qtyCap} hours\`;
      }
      if (priceCap > 0 && partsTotal > priceCap) {
        hasPriceExceed = true;
        priceExceedanceText = \`¥\${(partsTotal - priceCap).toLocaleString()}\`;
      }
    } else if (appliedRule && appliedRule.groupingLevel === 'Work Package') {
      if (nr.approvalType === 'Quantity Cap Exceeded') {
        hasQtyExceed = true;
        qtyExceedanceText = \`\${Math.max(1, Math.round(nr.estimatedLaborImpact * 0.4))} hours\`;
      }
      if (nr.approvalType === 'Material Cap Exceedance') {
        hasPriceExceed = true;
        priceExceedanceText = \`¥\${(nr.capExceededAmount || Math.max(5000, Math.round(nr.estimatedCost * 0.15))).toLocaleString()}\`;
      }
    }

    return (
      <>
        <div className="flex justify-between font-medium">
          <span className="text-foreground">Quantity Cap Exceedance:</span> 
          <span className={\`font-mono text-base \${hasQtyExceed ? 'text-destructive' : 'text-foreground'}\`}>
            {qtyExceedanceText}
          </span>
        </div>
        <div className="flex justify-between font-medium">
          <span className="text-foreground">Price Cap Exceedance:</span> 
          <span className={\`font-mono text-base \${hasPriceExceed ? 'text-destructive' : 'text-foreground'}\`}>
            {priceExceedanceText}
          </span>
        </div>
      </>
    );
  })()}`
);

fs.writeFileSync('client/src/pages/NonRoutineDetail.tsx', nrDetCode);
