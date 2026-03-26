import fs from 'fs';

// 1. Update ActionItems.tsx
let aiCode = fs.readFileSync('client/src/pages/ActionItems.tsx', 'utf8');

if (!aiCode.includes('import { DynamicFilters, FilterField }')) {
  aiCode = aiCode.replace(
    'import { useContext, useState, useMemo } from "react";',
    'import { useContext, useState, useMemo } from "react";\nimport { DynamicFilters, FilterField } from "@/components/DynamicFilters";'
  );
}

const aiFilterFieldsCode = `
  const filterFields: FilterField[] = [
    { key: 'type', label: 'Action Type', defaultVisible: true },
    { key: 'priority', label: 'Priority', defaultVisible: true },
    { key: 'aircraftId', label: 'Aircraft', defaultVisible: false },
    { key: 'dueDate', label: 'Sch. Departure', defaultVisible: false }
  ];
`;

if (!aiCode.includes('const filterFields: FilterField[] = [')) {
  aiCode = aiCode.replace('const [sortField', aiFilterFieldsCode + '\n  const [sortField');
}

aiCode = aiCode.replace(
  /<Card className="mb-6 border-border\/50 bg-muted\/10">[\s\S]*?<\/Card>/,
  `<DynamicFilters fields={filterFields} filters={filters} setFilters={setFilters} />`
);

// Update Action Center "Review" vs "Mark as Done"
aiCode = aiCode.replace(
  /\{item\.type\.includes\('NR'\) \? \([\s\S]*?\) : item\.type\.includes\('Invoice'\) \? \([\s\S]*?\) : \([\s\S]*?\)\}/,
  `{item.type.includes('NR') ? (
                          <Link href={\`/non-routines/\${item.relatedItemId}\`}>
                            <Button size="sm" variant="outline">Review NR</Button>
                          </Link>
                        ) : (
                          <div className="flex justify-end gap-2"><Button size="sm" onClick={() => setDoneItems(prev => [...prev, item.id])}>Mark as Done</Button></div>
                        )}`
);

fs.writeFileSync('client/src/pages/ActionItems.tsx', aiCode);


// 2. Update CustomerMaterialResponsibility.tsx
let cmCode = fs.readFileSync('client/src/pages/CustomerMaterialResponsibility.tsx', 'utf8');

if (!cmCode.includes('import { DynamicFilters, FilterField }')) {
  cmCode = cmCode.replace(
    'import { useContext, useState, useMemo } from "react";',
    'import { useContext, useState, useMemo } from "react";\nimport { DynamicFilters, FilterField } from "@/components/DynamicFilters";'
  );
}

const cmFilterFieldsCode = `
  const filterFields: FilterField[] = [
    { key: 'aircraftId', label: 'Aircraft', defaultVisible: true },
    { key: 'workPackageId', label: 'Work Package', defaultVisible: true },
    { key: 'part', label: 'Part Name', defaultVisible: false },
    { key: 'partNumber', label: 'Part Number', defaultVisible: false },
    { key: 'qty', label: 'Qty', defaultVisible: false },
    { key: 'fulfillmentMethod', label: 'Fulfillment Method', defaultVisible: false },
    { key: 'eta', label: 'ETA', defaultVisible: false },
    { key: 'status', label: 'Status', defaultVisible: false }
  ];
`;

if (!cmCode.includes('const filterFields: FilterField[] = [')) {
  cmCode = cmCode.replace('const [sortField', cmFilterFieldsCode + '\n  const [sortField');
}

cmCode = cmCode.replace(
  /<Card className="mb-6 border-border\/50 bg-muted\/10">[\s\S]*?<\/Card>/,
  `<DynamicFilters fields={filterFields} filters={filters} setFilters={setFilters} />`
);

fs.writeFileSync('client/src/pages/CustomerMaterialResponsibility.tsx', cmCode);


// 3. Update Inventory.tsx
let invCode = fs.readFileSync('client/src/pages/Inventory.tsx', 'utf8');

if (!invCode.includes('import { DynamicFilters, FilterField }')) {
  invCode = invCode.replace(
    'import { useContext, useState, useMemo } from "react";',
    'import { useContext, useState, useMemo } from "react";\nimport { DynamicFilters, FilterField } from "@/components/DynamicFilters";'
  );
}

const invFilterFieldsCode = `
  const filterFields: FilterField[] = [
    { key: 'warehouse', label: 'Warehouse', defaultVisible: true },
    { key: 'partNumber', label: 'Part Number', defaultVisible: true },
    { key: 'part', label: 'Part Name', defaultVisible: false },
    { key: 'stockLevel', label: 'Stock Level', defaultVisible: false },
    { key: 'threshold', label: 'Threshold', defaultVisible: false },
    { key: 'expiryDate', label: 'Expiry / Due Date', defaultVisible: false }
  ];
`;

if (!invCode.includes('const filterFields: FilterField[] = [')) {
  invCode = invCode.replace('const [sortField', invFilterFieldsCode + '\n  const [sortField');
}

invCode = invCode.replace(
  /<Card className="mb-6 border-border\/50 bg-muted\/10">[\s\S]*?<\/Card>/,
  `<DynamicFilters fields={filterFields} filters={filters} setFilters={setFilters} />`
);

fs.writeFileSync('client/src/pages/Inventory.tsx', invCode);


// 4. Update WorkPackages.tsx
let wpCode = fs.readFileSync('client/src/pages/WorkPackages.tsx', 'utf8');

if (!wpCode.includes('import { DynamicFilters, FilterField }')) {
  wpCode = wpCode.replace(
    'import { useContext } from "react";',
    'import { useContext, useState, useMemo } from "react";\nimport { DynamicFilters, FilterField } from "@/components/DynamicFilters";'
  );
}

const wpFilterLogic = `
  const [filters, setFilters] = useState({
    id: "",
    aircraft: "",
    location: "",
    status: ""
  });

  const filterFields: FilterField[] = [
    { key: 'id', label: 'WP ID', defaultVisible: true },
    { key: 'aircraft', label: 'Aircraft', defaultVisible: true },
    { key: 'location', label: 'Location', defaultVisible: false },
    { key: 'status', label: 'Status', defaultVisible: false }
  ];

  const processedWPs = useMemo(() => {
    let result = [...wpsToDisplay];
    
    const hasFilters = Object.values(filters).some(val => val !== "");
    if (hasFilters) {
      result = result.filter(wp => 
        (filters.id === "" || wp.id.toLowerCase().includes(filters.id.toLowerCase())) &&
        (filters.aircraft === "" || wp.aircraft.id.toLowerCase().includes(filters.aircraft.toLowerCase())) &&
        (filters.location === "" || wp.location.toLowerCase().includes(filters.location.toLowerCase())) &&
        (filters.status === "" || wp.status.toLowerCase().includes(filters.status.toLowerCase()))
      );
    }
    
    return result;
  }, [wpsToDisplay, filters]);
`;

if (!wpCode.includes('const [filters, setFilters] = useState({')) {
  wpCode = wpCode.replace(
    '  return (',
    wpFilterLogic + '\n  return ('
  );
}

wpCode = wpCode.replace(
  /\{wpsToDisplay\.length > 0 \? \([\s\S]*?wpsToDisplay\.map\(\(wp\) => \([\s\S]*?<WorkPackageRow key=\{wp\.id\} wp=\{wp\} \/>[\s\S]*?\)\)[\s\S]*?\) : \([\s\S]*?<div className="p-8 text-center text-muted-foreground">Work Package not found<\/div>[\s\S]*?\)\}/,
  `{!id && <DynamicFilters fields={filterFields} filters={filters} setFilters={setFilters} />}
        {processedWPs.length > 0 ? (
          processedWPs.map((wp) => (
            <WorkPackageRow key={wp.id} wp={wp} />
          ))
        ) : (
          <div className="p-8 text-center text-muted-foreground">No Work Packages found matching criteria</div>
        )}`
);

fs.writeFileSync('client/src/pages/WorkPackages.tsx', wpCode);

