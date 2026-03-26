import fs from 'fs';

// 1. DynamicFilters layout
let dfCode = fs.readFileSync('client/src/components/DynamicFilters.tsx', 'utf8');
dfCode = dfCode.replace(
  '<div className="flex flex-wrap items-end gap-3">',
  '<div className="flex flex-nowrap overflow-x-auto pb-2 items-end gap-3 whitespace-nowrap hide-scrollbar">'
);
dfCode = dfCode.replace(
  'className="space-y-1.5 w-full sm:w-[200px]"',
  'className="space-y-1.5 w-[200px] shrink-0"'
);
dfCode = dfCode.replace(
  '<DropdownMenu>',
  '<div className="shrink-0"><DropdownMenu>'
);
dfCode = dfCode.replace(
  '</DropdownMenu>',
  '</DropdownMenu></div>'
);
fs.writeFileSync('client/src/components/DynamicFilters.tsx', dfCode);


// 2. ActionItems action column
let aiCode = fs.readFileSync('client/src/pages/ActionItems.tsx', 'utf8');
aiCode = aiCode.replace(
  /\{item\.type\.includes\('NR'\) \? \([\s\S]*?<Link href=\{`\/non-routines\/\$\{item\.relatedItemId\}`\}>[\s\S]*?<Button size="sm" variant="outline">Review NR<\/Button>[\s\S]*?<\/Link>[\s\S]*?\) : item\.type\.includes\('Invoice'\) \? \([\s\S]*?<Link href=\{`\/invoices`\}>[\s\S]*?<Button size="sm" variant="outline">Validate<\/Button>[\s\S]*?<\/Link>[\s\S]*?\) : \([\s\S]*?<div className="flex justify-end gap-2"><Button size="sm" onClick=\{\(\) => setDoneItems\(prev => \[\.\.\.prev, item\.id\]\)\}>Mark as Done<\/Button><\/div>[\s\S]*?\)\}/,
  `{item.type.includes('NR') ? (
                          <Link href={\`/non-routines/\${item.relatedItemId}\`}>
                            <Button size="sm" variant="outline">Review</Button>
                          </Link>
                        ) : (
                          <div className="flex justify-end"><Button size="sm" onClick={() => setDoneItems(prev => [...prev, item.id])}>Mark as Done</Button></div>
                        )}`
);
fs.writeFileSync('client/src/pages/ActionItems.tsx', aiCode);

// 3. Add hide-scrollbar to globals.css
let cssCode = fs.readFileSync('client/src/index.css', 'utf8');
if (!cssCode.includes('.hide-scrollbar')) {
  cssCode += `
@layer utilities {
  .hide-scrollbar::-webkit-scrollbar {
    display: none;
  }
  .hide-scrollbar {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
}
`;
  fs.writeFileSync('client/src/index.css', cssCode);
}
